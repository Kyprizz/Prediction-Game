import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import type { GameState, Player, Card, GameMessage, ChatMessage, EmojiReaction } from "@shared/schema";

// Game logic utilities
const suits = ['♣', '♠', '♥', '♦'];
const suitStrength = { '♣': 1, '♠': 2, '♥': 3, '♦': 4 };
const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const rankStrength = { '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,'J':11,'Q':12,'K':13,'A':14 };

function shuffle(arr: any[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function createDeck(): Card[] {
  const deck: Card[] = [];
  for (let suit of suits) {
    for (let rank of ranks) {
      deck.push({ rank: rank.toString(), suit });
    }
  }
  shuffle(deck);
  return deck;
}

function getCardStrength(card: Card): number {
  return rankStrength[card.rank as keyof typeof rankStrength] * 10 + suitStrength[card.suit as keyof typeof suitStrength];
}

function compareCards(a: Card, b: Card): number {
  return getCardStrength(a) - getCardStrength(b);
}

// Game session management
const activeSessions = new Map<string, {
  gameState: GameState;
  clients: Set<WebSocket>;
  lastActivity: number;
  chatHistory: ChatMessage[];
  emojiHistory: EmojiReaction[];
}>();

// Session cleanup - removes inactive sessions after 30 minutes of no connected players
const SESSION_CLEANUP_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds
setInterval(() => {
  const now = Date.now();
  const sessionsToDelete: string[] = [];
  
  activeSessions.forEach((session, sessionId) => {
    // Check if all players are disconnected
    const hasConnectedPlayers = session.gameState.players.some(player => player.connected);
    
    if (!hasConnectedPlayers && (now - session.lastActivity) > SESSION_CLEANUP_INTERVAL) {
      console.log(`Cleaning up inactive session: ${sessionId}`);
      sessionsToDelete.push(sessionId);
    }
  });
  
  // Clean up inactive sessions
  sessionsToDelete.forEach(sessionId => {
    const session = activeSessions.get(sessionId);
    if (session) {
      console.log(`Deleting session ${sessionId} with ${session.chatHistory.length} messages and ${session.emojiHistory.length} emojis`);
    }
    activeSessions.delete(sessionId);
  });
}, 60000); // Check every minute

function createGameState(gameId: string, playerNames: string[]): GameState {
  const players: Player[] = playerNames.map((name, index) => ({
    id: `player_${index}`,
    name,
    hand: [],
    prediction: 0,
    wins: 0,
    points: 0,
    connected: false
  }));

  return {
    id: gameId,
    players,
    currentRound: 0,
    roundOrder: [1,2,3,4,5,6,7,7,6,5,4,3,2,1],
    currentRoundIndex: 0,
    startingPlayerIndex: 0,
    currentPlayerIndex: 0,
    deck: [],
    currentTrick: [],
    gamePhase: 'waiting',
    hostId: undefined
  };
}

function dealCards(gameState: GameState, numCards: number): void {
  gameState.deck = createDeck();
  shuffle(gameState.deck);
  console.log(`Dealing ${numCards} cards to ${gameState.players.length} players`);
  
  gameState.players.forEach(player => {
    player.hand = [];
    player.prediction = -1; // Reset to -1 to indicate no prediction made yet
    player.wins = 0;
  });

  for (let i = 0; i < numCards; i++) {
    for (let player of gameState.players) {
      const card = gameState.deck.pop();
      if (card) {
        player.hand.push(card);
      } else {
        console.log(`ERROR: No card available when dealing to ${player.name}`);
      }
    }
  }
  
  console.log(`Cards dealt successfully. Deck remaining: ${gameState.deck.length}`);
}

function getPlayerOrder(gameState: GameState): Player[] {
  const ordered: Player[] = [];
  for (let i = 0; i < gameState.players.length; i++) {
    ordered.push(gameState.players[(gameState.startingPlayerIndex + i) % gameState.players.length]);
  }
  return ordered;
}

function calculateRoundScores(gameState: GameState): void {
  for (let player of gameState.players) {
    const correct = (player.wins === player.prediction);
    const gained = correct ? 10 : player.wins;
    player.points += gained;
  }
}

function broadcastToSession(sessionId: string, message: GameMessage): void {
  const session = activeSessions.get(sessionId);
  if (!session) return;

  const messageStr = JSON.stringify(message);
  session.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);

  // Create WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // WebSocket connection handling
  wss.on('connection', (ws, request) => {
    console.log('New WebSocket connection');
    
    let sessionId: string | null = null;
    let playerId: string | null = null;

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'test':
            // Handle debug test message
            ws.send(JSON.stringify({
              type: 'test-response',
              message: 'WebSocket is working correctly!',
              timestamp: Date.now()
            }));
            break;
          case 'ping':
            // Handle heartbeat ping
            ws.send(JSON.stringify({
              type: 'pong',
              timestamp: Date.now()
            }));
            break;
          case 'joinGame':
            const gameId = message.gameId || 'default';
            sessionId = gameId;
            playerId = message.playerId;
            const playerName = message.playerName || `Player ${Date.now()}`;
            
            if (!activeSessions.has(gameId)) {
              // Create new game session with empty players
              console.log(`Creating new session ${gameId} with empty chat history`);
              const gameState = createGameState(gameId, []);
              activeSessions.set(gameId, {
                gameState,
                clients: new Set(),
                lastActivity: Date.now(),
                chatHistory: [],
                emojiHistory: []
              });
            } else {
              const existingSession = activeSessions.get(gameId)!;
              console.log(`Using existing session ${gameId} with ${existingSession.chatHistory.length} messages and ${existingSession.emojiHistory.length} emojis`);
            }
            
            if (sessionId) {
              const session = activeSessions.get(sessionId)!;
              session.clients.add(ws);
              session.lastActivity = Date.now();
              
              // Add or reconnect player
              if (playerId) {
                console.log(`Player ${playerId} attempting to join session ${sessionId}`);
                console.log(`Current players in session:`, session.gameState.players.map(p => p.id));
                
                let player = session.gameState.players.find(p => p.id === playerId);
                if (player) {
                  // Reconnect existing player - always allow reconnection regardless of game phase
                  player.connected = true;
                  player.name = playerName; // Update name in case it changed
                  console.log(`Reconnected existing player: ${player.name} (${playerId}) to ${session.gameState.gamePhase} game`);
                  
                  // Send reconnection success message
                  ws.send(JSON.stringify({
                    type: 'reconnected',
                    data: { message: `Successfully reconnected to ongoing game as ${player.name}` },
                    timestamp: Date.now()
                  }));
                  
                  // Send current game state immediately after reconnection
                  ws.send(JSON.stringify({
                    type: 'gameState',
                    data: session.gameState,
                    timestamp: Date.now()
                  }));
                  
                  // Restore chat history for reconnecting player
                  console.log(`Restoring chat history for ${player.name}: ${session.chatHistory.length} messages, ${session.emojiHistory.length} emojis`);
                  if (session.chatHistory.length > 0) {
                    ws.send(JSON.stringify({
                      type: 'chatHistoryBatch',
                      data: session.chatHistory,
                      timestamp: Date.now()
                    }));
                  }
                  
                  // Restore emoji history for reconnecting player  
                  if (session.emojiHistory.length > 0) {
                    ws.send(JSON.stringify({
                      type: 'emojiHistoryBatch',
                      data: session.emojiHistory,
                      timestamp: Date.now()
                    }));
                  }
                } else if (session.gameState.players.length < 7 && session.gameState.gamePhase === 'waiting') {
                  // Add new player with custom name (only if game hasn't started)
                  player = {
                    id: playerId,
                    name: playerName,
                    hand: [],
                    prediction: 0,
                    wins: 0,
                    points: 0,
                    connected: true
                  };
                  session.gameState.players.push(player);
                  
                  // Mark first player as host
                  if (session.gameState.players.length === 1) {
                    session.gameState.hostId = playerId;
                  }
                  
                  console.log(`Added new player: ${player.name} (${playerId})`);
                  console.log(`Total players now: ${session.gameState.players.length}`);
                  
                  // Send existing chat history to new player as batch
                  console.log(`Sending chat history to new player ${player.name}: ${session.chatHistory.length} messages, ${session.emojiHistory.length} emojis`);
                  if (session.chatHistory.length > 0) {
                    ws.send(JSON.stringify({
                      type: 'chatHistoryBatch',
                      data: session.chatHistory,
                      timestamp: Date.now()
                    }));
                  }
                  
                  // Send existing emoji history to new player
                  if (session.emojiHistory.length > 0) {
                    ws.send(JSON.stringify({
                      type: 'emojiHistoryBatch',
                      data: session.emojiHistory,
                      timestamp: Date.now()
                    }));
                  }
                  
                  broadcastToSession(sessionId, {
                    type: 'playerJoined',
                    data: { player: player },
                    timestamp: Date.now()
                  });
                } else if (session.gameState.gamePhase !== 'waiting') {
                  // Reject new players if game has started
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: 'Game has already started. Cannot join mid-game.' },
                    timestamp: Date.now()
                  }));
                  ws.close();
                  return;
                } else {
                  console.log(`Cannot add player - session full`);
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: 'Game session is full (maximum 7 players)' },
                    timestamp: Date.now()
                  }));
                  ws.close();
                  return;
                }
              }
              
              // Send current game state
              ws.send(JSON.stringify({
                type: 'gameState',
                data: session.gameState,
                timestamp: Date.now()
              }));
              
              // Broadcast updated game state to all clients
              broadcastToSession(sessionId, {
                type: 'gameState',
                data: session.gameState,
                timestamp: Date.now()
              });
            }
            break;

          case 'startGame':
            if (sessionId && playerId) {
              const session = activeSessions.get(sessionId);
              if (session) {
                // Only host can start the game
                if (session.gameState.hostId !== playerId) {
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: 'Only the host can start the game' },
                    timestamp: Date.now()
                  }));
                  break;
                }
                
                if (session.gameState.players.length >= 2) {
                  session.gameState.gamePhase = 'dealing';
                  // Set random starting player for first round
                  session.gameState.startingPlayerIndex = Math.floor(Math.random() * session.gameState.players.length);
                  session.gameState.currentPlayerIndex = session.gameState.startingPlayerIndex;
                  
                  startNewRound(session.gameState);
                  broadcastToSession(sessionId, {
                    type: 'gameStarted',
                    data: session.gameState,
                    timestamp: Date.now()
                  });
                } else {
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: 'Need at least 2 players to start the game' },
                    timestamp: Date.now()
                  }));
                }
              }
            }
            break;

          case 'makePrediction':
            if (sessionId && playerId) {
              const session = activeSessions.get(sessionId);
              if (session && session.gameState.gamePhase === 'predicting') {
                const currentPlayerIndex = session.gameState.currentPlayerIndex;
                const currentPlayer = session.gameState.players[currentPlayerIndex];
                
                // Only allow the current player to make a prediction
                if (currentPlayer && currentPlayer.id === playerId) {
                  currentPlayer.prediction = message.prediction;
                  
                  broadcastToSession(sessionId, {
                    type: 'predictionMade',
                    data: { playerId, playerName: currentPlayer.name, prediction: message.prediction },
                    timestamp: Date.now()
                  });
                  
                  // Broadcast updated game state immediately to show prediction
                  broadcastToSession(sessionId, {
                    type: 'gameState',
                    data: session.gameState,
                    timestamp: Date.now()
                  });
                  
                  // Move to next player for prediction
                  session.gameState.currentPlayerIndex = (session.gameState.currentPlayerIndex + 1) % session.gameState.players.length;
                  
                  // Check if all predictions are made
                  const allPredicted = session.gameState.players.every(p => p.prediction >= 0);
                  if (allPredicted) {
                    const currentRoundIndex = session.gameState.currentRoundIndex;
                    const isSpecialRound = currentRoundIndex === 0 || currentRoundIndex === 13;
                    console.log(`Round ${currentRoundIndex + 1}: isSpecialRound = ${isSpecialRound}`);
                    
                    if (isSpecialRound) {
                      // Special rounds: reveal all cards immediately
                      session.gameState.gamePhase = 'scoring';
                      
                      // Determine winner based on card strength
                      let winnerPlayer = session.gameState.players[0];
                      let winningCard = winnerPlayer.hand[0];
                      
                      for (const player of session.gameState.players) {
                        const playerCard = player.hand[0];
                        if (compareCards(playerCard, winningCard) > 0) {
                          winnerPlayer = player;
                          winningCard = playerCard;
                        }
                      }
                      
                      winnerPlayer.wins = 1;
                      
                      // Capture card info before clearing hands
                      const revealedCards = session.gameState.players.map(p => ({ 
                        player: p, 
                        card: p.hand[0] 
                      }));
                      
                      broadcastToSession(sessionId, {
                        type: 'specialRoundWinner',
                        data: { 
                          winner: winnerPlayer, 
                          cards: revealedCards,
                          gameState: session.gameState 
                        },
                        timestamp: Date.now()
                      });
                      
                      // Clear all player hands so endRound validation passes
                      for (const player of session.gameState.players) {
                        player.hand = [];
                      }
                      
                      console.log(`Special round ${currentRoundIndex + 1} complete - hands cleared, calling endRound`);
                      
                      // End special round after 3 seconds
                      setTimeout(() => {
                        endRound(session.gameState);
                      }, 3000);
                    } else {
                      // Normal rounds: start card playing phase
                      session.gameState.gamePhase = 'playing';
                      // Reset current player to starting player for card playing
                      session.gameState.currentPlayerIndex = session.gameState.startingPlayerIndex;
                      
                      broadcastToSession(sessionId, {
                        type: 'allPredictionsMade',
                        data: session.gameState,
                        timestamp: Date.now()
                      });
                    }
                  } else {
                    // Notify whose turn it is to predict next
                    const nextPlayer = session.gameState.players[session.gameState.currentPlayerIndex];
                    
                    // Broadcast updated game state with new current player index
                    broadcastToSession(sessionId, {
                      type: 'gameState',
                      data: session.gameState,
                      timestamp: Date.now()
                    });
                    
                    broadcastToSession(sessionId, {
                      type: 'playerTurnToPredict',
                      data: { 
                        playerId: nextPlayer.id, 
                        playerName: nextPlayer.name,
                        gameState: session.gameState 
                      },
                      timestamp: Date.now()
                    });
                  }
                } else {
                  // Send error to player who tried to predict out of turn
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: "It's not your turn to predict" },
                    timestamp: Date.now()
                  }));
                }
              }
            }
            break;

          case 'playCard':
            if (sessionId && playerId) {
              const session = activeSessions.get(sessionId);
              if (session && session.gameState.gamePhase === 'playing') {
                const currentPlayerIndex = session.gameState.currentPlayerIndex;
                const currentPlayer = session.gameState.players[currentPlayerIndex];
                
                // Only allow the current player to play a card
                if (currentPlayer && currentPlayer.id === playerId) {
                  const cardIndex = message.cardIndex;
                  if (cardIndex >= 0 && cardIndex < currentPlayer.hand.length) {
                    const card = currentPlayer.hand.splice(cardIndex, 1)[0];
                    session.gameState.currentTrick.push({ player: currentPlayer, card });
                    
                    // Move to next player
                    session.gameState.currentPlayerIndex = (session.gameState.currentPlayerIndex + 1) % session.gameState.players.length;
                    
                    broadcastToSession(sessionId, {
                      type: 'cardPlayed',
                      data: { playerId, playerName: currentPlayer.name, card },
                      timestamp: Date.now()
                    });
                    
                    // Broadcast updated game state immediately after card is played
                    console.log(`Card played by ${currentPlayer.name}, remaining cards: ${currentPlayer.hand.length}`);
                    broadcastToSession(sessionId, {
                      type: 'gameState',
                      data: session.gameState,
                      timestamp: Date.now()
                    });
                    
                    // Process trick if all players have played
                    if (session.gameState.currentTrick.length === session.gameState.players.length) {
                      console.log(`All players played in trick. Processing...`);
                      processTrick(session.gameState);
                      
                      // Check if round is complete
                      const allHandsEmpty = session.gameState.players.every(p => p.hand.length === 0);
                      console.log(`After trick in round ${session.gameState.currentRoundIndex + 1}: allHandsEmpty = ${allHandsEmpty}`);
                      console.log(`Players' remaining cards: ${session.gameState.players.map(p => `${p.name}: ${p.hand.length}`).join(', ')}`);
                      
                      if (allHandsEmpty) {
                        console.log(`Round ${session.gameState.currentRoundIndex + 1} complete - calling endRound`);
                        setTimeout(() => endRound(session.gameState), 2000);
                      }
                    }
                  } else {
                    // Send error to player who tried to play out of turn
                    ws.send(JSON.stringify({
                      type: 'error',
                      data: { message: "It's not your turn to play a card" },
                      timestamp: Date.now()
                    }));
                  }
                } else {
                  // Send error for invalid card index
                  ws.send(JSON.stringify({
                    type: 'error',
                    data: { message: "Invalid card selection" },
                    timestamp: Date.now()
                  }));
                }
              }
            }
            break;

          case 'autoPlay':
            if (sessionId) {
              const session = activeSessions.get(sessionId);
              if (session) {
                autoPlayGame(session.gameState, sessionId);
              }
            }
            break;

          case 'emoji':
            if (sessionId && playerId && message.emoji && message.x !== undefined && message.y !== undefined) {
              const session = activeSessions.get(sessionId);
              if (session) {
                const player = session.gameState.players.find(p => p.id === playerId);
                if (player) {
                  const emojiReaction: EmojiReaction = {
                    id: `emoji_${Date.now()}_${Math.random()}`,
                    emoji: message.emoji,
                    playerId: playerId,
                    playerName: player.name,
                    timestamp: Date.now(),
                    x: message.x,
                    y: message.y
                  };
                  
                  // Store emoji reaction in session history
                  session.emojiHistory.push(emojiReaction);
                  console.log(`Stored emoji reaction from ${player.name}. Total emojis in session: ${session.emojiHistory.length}`);
                  
                  // Broadcast emoji reaction to all players
                  broadcastToSession(sessionId, {
                    type: 'emojiReaction',
                    data: emojiReaction,
                    timestamp: Date.now()
                  });
                }
              }
            }
            break;

          case 'chat':
            if (sessionId && playerId && message.message && message.x !== undefined && message.y !== undefined) {
              const session = activeSessions.get(sessionId);
              if (session) {
                const player = session.gameState.players.find(p => p.id === playerId);
                if (player) {
                  const chatMessage: ChatMessage = {
                    id: `chat_${Date.now()}_${Math.random()}`,
                    message: message.message,
                    playerId: playerId,
                    playerName: player.name,
                    timestamp: Date.now(),
                    x: message.x,
                    y: message.y
                  };
                  
                  // Store chat message in session history
                  session.chatHistory.push(chatMessage);
                  console.log(`Stored chat message from ${player.name}. Total messages in session: ${session.chatHistory.length}`);
                  
                  // Broadcast chat message to all players
                  broadcastToSession(sessionId, {
                    type: 'chatMessage',
                    data: chatMessage,
                    timestamp: Date.now()
                  });
                }
              }
            }
            break;

          case 'nextRound':
            if (sessionId) {
              const session = activeSessions.get(sessionId);
              if (session && session.gameState.gamePhase !== 'finished') {
                // Only call endRound - it handles the round progression internally
                endRound(session.gameState);
              }
            }
            break;

          case 'ping':
            // Respond to ping to maintain connection
            ws.send(JSON.stringify({
              type: 'pong',
              timestamp: Date.now()
            }));
            
            // Update session activity
            if (sessionId) {
              const session = activeSessions.get(sessionId);
              if (session) {
                session.lastActivity = Date.now();
              }
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          data: { message: 'Invalid message format' },
          timestamp: Date.now()
        }));
      }
    });

    ws.on('close', (code, reason) => {
      console.log(`WebSocket connection closed: ${code} - ${reason}`);
      if (sessionId) {
        const session = activeSessions.get(sessionId);
        if (session) {
          session.clients.delete(ws);
          
          // Mark player as disconnected
          if (playerId) {
            const player = session.gameState.players.find(p => p.id === playerId);
            if (player) {
              player.connected = false;
              console.log(`Player ${player.name} (${playerId}) disconnected from session ${sessionId}`);
            }
          }
          
          // Update last activity when all players disconnect
          const hasConnectedPlayers = session.gameState.players.some(p => p.connected);
          if (!hasConnectedPlayers) {
            session.lastActivity = Date.now();
            console.log(`All players disconnected from session ${sessionId}. Cleanup timer started.`);
          }
          
          // Broadcast updated game state to remaining clients
          if (session.clients.size > 0) {
            broadcastToSession(sessionId, {
              type: 'gameState',
              data: session.gameState,
              timestamp: Date.now()
            });
          }
        }
      }
    });
  });

  function startNewRound(gameState: GameState): void {
    const roundNum = gameState.roundOrder[gameState.currentRoundIndex];
    console.log(`=== STARTING ROUND ${gameState.currentRoundIndex + 1} ===`);
    console.log(`Round order: [${gameState.roundOrder.join(', ')}]`);
    console.log(`Current round index: ${gameState.currentRoundIndex}, Cards to deal: ${roundNum}`);
    console.log(`Starting player index: ${gameState.startingPlayerIndex}`);
    console.log(`Players before dealing: ${gameState.players.map(p => `${p.name}: ${p.hand.length} cards`).join(', ')}`);
    
    dealCards(gameState, roundNum);
    gameState.gamePhase = 'predicting';
    gameState.currentTrick = [];
    gameState.currentPlayerIndex = gameState.startingPlayerIndex;
    
    console.log(`Players after dealing: ${gameState.players.map(p => `${p.name}: ${p.hand.length} cards`).join(', ')}`);
    console.log(`Game phase set to: ${gameState.gamePhase}`);
    console.log(`=== ROUND ${gameState.currentRoundIndex + 1} SETUP COMPLETE ===`);
    
    // Broadcast updated game state with new cards
    broadcastToSession(gameState.id, {
      type: 'gameState',
      data: gameState,
      timestamp: Date.now()
    });
    
    broadcastToSession(gameState.id, {
      type: 'roundStarted',
      data: { round: gameState.currentRoundIndex + 1, cards: roundNum },
      timestamp: Date.now()
    });
    
    // Send message about whose turn it is to predict first
    const firstPlayer = gameState.players[gameState.currentPlayerIndex];
    broadcastToSession(gameState.id, {
      type: 'playerTurnToPredict',
      data: { 
        playerId: firstPlayer.id, 
        playerName: firstPlayer.name,
        gameState: gameState 
      },
      timestamp: Date.now()
    });
  }

  function processTrick(gameState: GameState): void {
    // Sort by card strength, highest wins
    gameState.currentTrick.sort((a, b) => compareCards(b.card, a.card));
    const winner = gameState.currentTrick[0].player;
    winner.wins++;
    
    console.log(`Trick completed. Players' remaining cards:`, gameState.players.map(p => `${p.name}: ${p.hand.length} cards`));
    
    // Show all cards played in this trick with player names
    broadcastToSession(gameState.id, {
      type: 'cardsRevealed',
      data: { 
        trick: gameState.currentTrick.map(entry => ({
          player: entry.player,
          card: entry.card,
          playerName: entry.player.name
        })),
        winner: winner,
        winnerName: winner.name
      },
      timestamp: Date.now()
    });
    
    // Immediately broadcast updated game state so players see their remaining cards
    broadcastToSession(gameState.id, {
      type: 'gameState',
      data: gameState,
      timestamp: Date.now()
    });
    
    // Wait a moment for players to see the cards, then announce winner
    setTimeout(() => {
      broadcastToSession(gameState.id, {
        type: 'trickWon',
        data: { 
          winner: winner.id, 
          winnerName: winner.name,
          trick: gameState.currentTrick 
        },
        timestamp: Date.now()
      });
      
      gameState.currentTrick = [];
      
      // Check if round is complete
      const allPlayersOutOfCards = gameState.players.every(p => p.hand.length === 0);
      console.log(`Round complete check: ${allPlayersOutOfCards ? 'Yes' : 'No'}`);
      console.log(`Player hand sizes: ${gameState.players.map(p => `${p.name}: ${p.hand.length}`).join(', ')}`);
      
      if (allPlayersOutOfCards) {
        console.log(`All players out of cards - round ${gameState.currentRoundIndex + 1} is complete`);
        setTimeout(() => {
          // Double-check the game state hasn't changed
          if (gameState.gamePhase === 'playing' || gameState.gamePhase === 'scoring') {
            endRound(gameState);
          } else {
            console.log(`Round already ended or transitioning, skipping duplicate endRound call`);
          }
        }, 2000);
      } else {
        // Reset to starting player for next trick (same player starts every trick in a round)
        gameState.currentPlayerIndex = gameState.startingPlayerIndex;
        gameState.gamePhase = 'playing';
        
        console.log(`Next trick starting. Players' hands: ${gameState.players.map(p => `${p.name}: ${p.hand.length} cards`).join(', ')}`);
        console.log(`Starting player for next trick: ${gameState.players[gameState.startingPlayerIndex].name}`);
        
        // Broadcast updated game state again for next trick - critical for card visibility
        broadcastToSession(gameState.id, {
          type: 'gameState',
          data: gameState,
          timestamp: Date.now()
        });
      }
    }, 3000); // 3 second delay to show cards
  }

  function endRound(gameState: GameState): void {
    // Prevent multiple simultaneous calls to endRound
    if (gameState.gamePhase === 'finished' || gameState.gamePhase === 'transitioning') {
      console.log('endRound called but game is already transitioning or finished');
      return;
    }
    
    // Additional validation: ensure all players have empty hands
    const allPlayersOutOfCards = gameState.players.every(p => p.hand.length === 0);
    if (!allPlayersOutOfCards) {
      console.log('ERROR: endRound called but players still have cards!');
      console.log(`Player hand sizes: ${gameState.players.map(p => `${p.name}: ${p.hand.length}`).join(', ')}`);
      return;
    }
    
    gameState.gamePhase = 'transitioning';
    calculateRoundScores(gameState);
    const previousRound = gameState.currentRoundIndex + 1;
    
    console.log(`=== ROUND ${previousRound} ENDED ===`);
    console.log(`Current round index before increment: ${gameState.currentRoundIndex}`);
    console.log(`Round order: [${gameState.roundOrder.join(', ')}]`);
    console.log(`Final scores for round ${previousRound}: ${gameState.players.map(p => `${p.name}: ${p.points}pts (${p.wins}/${p.prediction})`).join(', ')}`);
    
    // Validate the round index increment
    if (gameState.currentRoundIndex >= gameState.roundOrder.length) {
      console.log('ERROR: Round index already at maximum, cannot increment!');
      endGame(gameState);
      return;
    }
    
    // Increment round index AFTER validation
    gameState.currentRoundIndex++;
    gameState.startingPlayerIndex = (gameState.startingPlayerIndex + 1) % gameState.players.length;
    
    console.log(`Current round index after increment: ${gameState.currentRoundIndex}`);
    console.log(`Next round will be ${gameState.currentRoundIndex + 1}/${gameState.roundOrder.length} with ${gameState.roundOrder[gameState.currentRoundIndex] || 0} cards`);
    console.log(`New starting player: ${gameState.players[gameState.startingPlayerIndex].name}`);
    
    broadcastToSession(gameState.id, {
      type: 'roundEnded',
      data: gameState.players.map(p => ({ id: p.id, points: p.points, wins: p.wins, prediction: p.prediction })),
      timestamp: Date.now()
    });
    
    if (gameState.currentRoundIndex >= gameState.roundOrder.length) {
      console.log(`=== GAME COMPLETE AFTER ${gameState.roundOrder.length} ROUNDS ===`);
      endGame(gameState);
    } else {
      console.log(`Preparing for round ${gameState.currentRoundIndex + 1} in 3 seconds...`);
      setTimeout(() => {
        // Final validation before starting new round
        if (gameState.gamePhase === 'transitioning') {
          startNewRound(gameState);
        } else {
          console.log('ERROR: Game phase changed during round transition, skipping new round start');
        }
      }, 3000);
    }
  }

  function endGame(gameState: GameState): void {
    gameState.gamePhase = 'finished';
    const sortedPlayers = [...gameState.players].sort((a, b) => b.points - a.points);
    gameState.winner = sortedPlayers[0];
    
    broadcastToSession(gameState.id, {
      type: 'gameEnded',
      data: { winner: gameState.winner, finalScores: sortedPlayers },
      timestamp: Date.now()
    });
  }

  async function autoPlayGame(gameState: GameState, sessionId: string): Promise<void> {
    while (gameState.gamePhase !== 'finished' && gameState.currentRoundIndex < gameState.roundOrder.length) {
      const roundNum = gameState.roundOrder[gameState.currentRoundIndex];
      
      // Special rounds are 1st and 14th (indices 0 and 13)
      if (gameState.currentRoundIndex === 0 || gameState.currentRoundIndex === 13) {
        await playSpecialRound(gameState, sessionId);
      } else {
        await playNormalRound(gameState, sessionId, roundNum);
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  async function playSpecialRound(gameState: GameState, sessionId: string): Promise<void> {
    // Deal cards for special round (1 card each)
    dealCards(gameState, 1);
    
    gameState.gamePhase = 'predicting';
    const order = getPlayerOrder(gameState);
    
    // Broadcast special round info showing other players' cards to each player
    broadcastToSession(sessionId, {
      type: 'specialRoundStarted',
      data: { 
        roundIndex: gameState.currentRoundIndex,
        playerCards: gameState.players.map(p => ({ playerId: p.id, card: p.hand[0] }))
      },
      timestamp: Date.now()
    });
    
    // Each player makes prediction in turn order, seeing others' cards
    for (let i = 0; i < order.length; i++) {
      const currentPlayer = order[i];
      
      // Show this player what cards others have (but not their own)
      const otherPlayersCards = gameState.players
        .filter(p => p.id !== currentPlayer.id)
        .map(p => ({ playerId: p.id, name: p.name, card: p.hand[0] }));
      
      broadcastToSession(sessionId, {
        type: 'playerTurnToPredictSpecial',
        data: { 
          currentPlayerId: currentPlayer.id,
          otherCards: otherPlayersCards,
          playerName: currentPlayer.name
        },
        timestamp: Date.now()
      });
      
      // AI makes prediction based on seeing other cards (0 or 1 only)
      currentPlayer.prediction = Math.floor(Math.random() * 2);
      
      // Broadcast this player's prediction
      broadcastToSession(sessionId, {
        type: 'predictionMade',
        data: { 
          playerId: currentPlayer.id, 
          prediction: currentPlayer.prediction,
          playerName: currentPlayer.name
        },
        timestamp: Date.now()
      });
      
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
    
    gameState.gamePhase = 'playing';
    
    // Reveal all cards and determine winner
    const reveal = order.map(p => ({player: p, card: p.hand[0]})).filter(r => r.card);
    if (reveal.length === 0) {
      console.error('No cards found for special round');
      return;
    }
    
    // Broadcast card reveal
    broadcastToSession(sessionId, {
      type: 'cardsRevealed',
      data: { 
        cards: reveal.map(r => ({ playerId: r.player.id, card: r.card, playerName: r.player.name }))
      },
      timestamp: Date.now()
    });
    
    reveal.sort((a, b) => compareCards(b.card, a.card));
    const winner = reveal[0].player;
    
    // Score the special round
    for (let player of gameState.players) {
      const predicted = player.prediction;
      const won = player === winner;
      const gain = ((predicted === 1 && won) || (predicted === 0 && !won)) ? 10 : 0;
      player.points += gain;
    }
    
    // Broadcast winner and scoring
    broadcastToSession(sessionId, {
      type: 'specialRoundWinner',
      data: { 
        winner: winner.name,
        winnerId: winner.id,
        winningCard: winner.hand[0],
        scoring: gameState.players.map(p => ({
          id: p.id,
          name: p.name,
          prediction: p.prediction,
          won: p === winner,
          points: p.points
        }))
      },
      timestamp: Date.now()
    });
    
    gameState.currentRoundIndex++;
    gameState.startingPlayerIndex = (gameState.startingPlayerIndex + 1) % gameState.players.length;
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    broadcastToSession(sessionId, {
      type: 'roundEnded',
      data: gameState.players.map(p => ({ id: p.id, points: p.points, wins: p.wins, prediction: p.prediction })),
      timestamp: Date.now()
    });
  }

  async function playNormalRound(gameState: GameState, sessionId: string, roundNum: number): Promise<void> {
    // Deal cards for this round
    dealCards(gameState, roundNum);
    
    gameState.gamePhase = 'predicting';
    
    // AI predictions
    for (let player of gameState.players) {
      player.prediction = Math.floor(Math.random() * (roundNum + 1));
      broadcastToSession(sessionId, {
        type: 'predictionMade',
        data: { playerId: player.id, prediction: player.prediction },
        timestamp: Date.now()
      });
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    gameState.gamePhase = 'playing';
    
    // Play tricks
    for (let trickNum = 0; trickNum < roundNum; trickNum++) {
      const order = getPlayerOrder(gameState);
      gameState.currentTrick = [];
      
      for (let player of order) {
        const card = player.hand.shift();
        if (card) {
          gameState.currentTrick.push({ player, card });
          broadcastToSession(sessionId, {
            type: 'cardPlayed',
            data: { playerId: player.id, card },
            timestamp: Date.now()
          });
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      }
      
      // Determine trick winner
      if (gameState.currentTrick.length === 0) {
        return;
      }
      gameState.currentTrick.sort((a, b) => compareCards(b.card, a.card));
      const winner = gameState.currentTrick[0].player;
      winner.wins++;
      
      broadcastToSession(sessionId, {
        type: 'trickWon',
        data: { winner: winner.id, trick: gameState.currentTrick },
        timestamp: Date.now()
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // End round
    calculateRoundScores(gameState);
    gameState.currentRoundIndex++;
    gameState.startingPlayerIndex = (gameState.startingPlayerIndex + 1) % gameState.players.length;
    
    broadcastToSession(sessionId, {
      type: 'roundEnded',
      data: gameState.players.map(p => ({ id: p.id, points: p.points, wins: p.wins, prediction: p.prediction })),
      timestamp: Date.now()
    });
  }

  return httpServer;
}
