import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket } from '@/lib/websocket';
import { useGameSounds } from '@/hooks/use-game-sounds';
import ConnectionStatus from '@/components/connection-status';
import type { GameState, Player, GameMessage, EmojiReaction, ChatMessage } from '@shared/schema';
import GameHeader from '@/components/game-header';
import GameTable from '@/components/game-table';
import GameControls from '@/components/game-controls';
import GameLog from '@/components/game-log';
import PredictionModal from '@/components/prediction-modal';
import WinnerModal from '@/components/winner-modal';
import AdminPanel from '@/components/admin-panel';
import NameEntryModal from '@/components/name-entry-modal';
import TrickDisplay from '@/components/trick-display';
import EmojiReactions from '@/components/emoji-reactions';

export default function Game() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [gameLog, setGameLog] = useState<string[]>([]);
  const [showNameEntry, setShowNameEntry] = useState(true);
  const [playerName, setPlayerName] = useState<string>('');
  const [showTrickDisplay, setShowTrickDisplay] = useState(false);
  const [currentTrick, setCurrentTrick] = useState<any[]>([]);
  const [trickWinner, setTrickWinner] = useState<Player | null>(null);
  const [emojiReactions, setEmojiReactions] = useState<EmojiReaction[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [liveEmojiReactions, setLiveEmojiReactions] = useState<EmojiReaction[]>([]);
  const [liveChatMessages, setLiveChatMessages] = useState<ChatMessage[]>([]);
  const processedEmojiIds = useRef<Set<string>>(new Set());
  const processedMessageIds = useRef<Set<string>>(new Set());
  const hasJoinedRef = useRef(false);
  const playerIdRef = useRef<string | null>(null);

  const { playCardSound, playTrickWinSound, playRoundEndSound, playGameEndSound } = useGameSounds();

  const addLogMessage = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setGameLog(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  // Load saved player name and ID from localStorage on component mount
  useEffect(() => {
    const savedName = localStorage.getItem('playerName');
    const savedId = localStorage.getItem('playerId');
    
    if (savedName && savedId) {
      setPlayerName(savedName);
      playerIdRef.current = savedId;
      setShowNameEntry(false);
    } else {
      // Generate a unique player ID if none exists
      const newId = `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      playerIdRef.current = newId;
      localStorage.setItem('playerId', newId);
    }
  }, []);

  // Stable message handler
  const handleMessage = (message: GameMessage) => {
    switch (message.type) {
      case 'gameState':
        setGameState(message.data);
        break;
      case 'gameStarted':
        setGameState(message.data);
        addLogMessage('🎮 Game Started!');
        break;
      case 'roundStarted':
        addLogMessage(`🔄 Round ${message.data.round} started`);
        break;
      case 'specialRoundStarted':
        addLogMessage(`🔮 Special Round ${message.data.roundIndex + 1} - Players can see others' cards!`);
        break;
      case 'playerTurnToPredictSpecial':
        addLogMessage(`🎯 ${message.data.playerName}'s turn to predict (seeing others' cards)`);
        break;
      case 'cardsRevealed':
        if (message.data.trick) {
          setCurrentTrick(message.data.trick);
          setTrickWinner(message.data.winner);
          setShowTrickDisplay(true);
          const cardsPlayed = message.data.trick.map((entry: any) => 
            `${entry.playerName}: ${entry.card.rank}${entry.card.suit}`
          ).join(' | ');
          addLogMessage(`🃏 Cards played: ${cardsPlayed}`);
        } else {
          addLogMessage(`🃏 All cards revealed!`);
        }
        break;
      case 'specialRoundWinner':
        if (message.data.cards && message.data.winner) {
          // Display all cards with player names
          const cardsRevealed = message.data.cards.map((entry: any) => 
            `${entry.player.name}: ${entry.card.rank}${entry.card.suit}`
          ).join(' | ');
          addLogMessage(`🃏 Cards revealed: ${cardsRevealed}`);
          addLogMessage(`🏆 ${message.data.winner.name} wins the special round!`);
          playTrickWinSound();
          
          // Show trick display for special round
          setCurrentTrick(message.data.cards.map((entry: any) => ({
            player: entry.player,
            card: entry.card,
            playerName: entry.player.name
          })));
          setTrickWinner(message.data.winner);
          setShowTrickDisplay(true);
          
          // Hide trick display after showing winner
          setTimeout(() => {
            setShowTrickDisplay(false);
            setCurrentTrick([]);
            setTrickWinner(null);
          }, 3000);
        }
        setGameState(message.data.gameState);
        break;
      case 'predictionMade':
        addLogMessage(`🎯 ${message.data.playerName || 'Player'} predicted ${message.data.prediction}`);
        break;
      case 'playerTurnToPredict':
        addLogMessage(`🎯 ${message.data.playerName}'s turn to predict`);
        break;
      case 'allPredictionsMade':
        addLogMessage(`✅ All predictions made - let's play!`);
        setGameState(message.data);
        break;
      case 'cardPlayed':
        addLogMessage(`🃏 ${message.data.playerName || 'Player'} played ${message.data.card.rank}${message.data.card.suit}`);
        playCardSound();
        break;
      case 'trickWon':
        addLogMessage(`🏆 ${message.data.winnerName || 'Player'} wins the trick!`);
        playTrickWinSound();
        // Hide trick display after winner announcement
        setTimeout(() => {
          setShowTrickDisplay(false);
          setCurrentTrick([]);
          setTrickWinner(null);
        }, 2000);
        break;
      case 'roundEnded':
        addLogMessage('📊 Round ended - scores updated');
        playRoundEndSound();
        break;
      case 'gameEnded':
        setShowWinnerModal(true);
        addLogMessage(`🎉 ${message.data.winner.name} wins the game!`);
        playGameEndSound();
        break;
      case 'playerJoined':
        addLogMessage(`👋 Player joined`);
        break;
      case 'playerLeft':
        addLogMessage(`👋 Player left`);
        break;
      case 'reconnected':
        addLogMessage(`🔄 ${message.data.message}`);
        break;
      case 'error':
        addLogMessage(`❌ Error: ${message.data.message}`);
        // Handle mid-game join rejection
        if (message.data.message.includes('already started')) {
          alert('This game has already started. You cannot join mid-game. Please wait for the next game or create a new one.');
        }
        break;
      case 'emojiReaction':
        const reaction = message.data as EmojiReaction;
        console.log(`Received emoji reaction: ${reaction.emoji} from ${reaction.playerName}`);
        if (!processedEmojiIds.current.has(reaction.id)) {
          processedEmojiIds.current.add(reaction.id);
          
          // Add to both persistent array and live array for floating animations
          setEmojiReactions(prev => {
            const updated = [...prev, reaction];
            console.log(`Total emoji reactions: ${updated.length}`);
            return updated;
          });
          
          setLiveEmojiReactions(prev => [...prev, reaction]);
        }
        break;
      case 'chatMessage':
        const chatMsg = message.data as ChatMessage;
        console.log(`Received chat message: ${chatMsg.message} from ${chatMsg.playerName}`);
        if (!processedMessageIds.current.has(chatMsg.id)) {
          processedMessageIds.current.add(chatMsg.id);
          
          // Add to both persistent array and live array for floating animations
          setChatMessages(prev => {
            const updated = [...prev, chatMsg];
            console.log(`Total chat messages: ${updated.length}`);
            return updated;
          });
          
          setLiveChatMessages(prev => [...prev, chatMsg]);
        }
        break;
      case 'chatHistoryBatch':
        const historicalMessages = message.data as ChatMessage[];
        console.log(`Received batch of ${historicalMessages.length} historical chat messages`);
        const newHistoricalMessages = historicalMessages.filter(msg => !processedMessageIds.current.has(msg.id));
        
        if (newHistoricalMessages.length > 0) {
          newHistoricalMessages.forEach(msg => processedMessageIds.current.add(msg.id));
          
          // Add all historical messages to persistent array (no floating animations)
          setChatMessages(prev => {
            const combined = [...prev, ...newHistoricalMessages];
            const sorted = combined.sort((a, b) => a.timestamp - b.timestamp);
            console.log(`Total chat messages after batch: ${sorted.length}`);
            return sorted;
          });
        }
        break;
      case 'emojiHistoryBatch':
        const historicalEmojis = message.data as EmojiReaction[];
        console.log(`Received batch of ${historicalEmojis.length} historical emoji reactions`);
        const newHistoricalEmojis = historicalEmojis.filter(emoji => !processedEmojiIds.current.has(emoji.id));
        
        if (newHistoricalEmojis.length > 0) {
          newHistoricalEmojis.forEach(emoji => processedEmojiIds.current.add(emoji.id));
          
          // Add all historical emojis to persistent array (no floating animations)
          setEmojiReactions(prev => {
            const combined = [...prev, ...newHistoricalEmojis];
            const sorted = combined.sort((a, b) => a.timestamp - b.timestamp);
            console.log(`Total emoji reactions after batch: ${sorted.length}`);
            return sorted;
          });
        }
        break;
    }
  };

  const { socket, isConnected, isReconnecting, sendMessage } = useWebSocket(handleMessage);

  const handleNameSubmit = (name: string) => {
    setPlayerName(name);
    setShowNameEntry(false);
    
    // Save name to localStorage for future reconnections
    localStorage.setItem('playerName', name);
  };

  useEffect(() => {
    if (isConnected && !hasJoinedRef.current && playerName) {
      hasJoinedRef.current = true;
      
      // Extract game ID from URL or create new one
      const urlParams = new URLSearchParams(window.location.search);
      const gameId = urlParams.get('game') || `game_${Date.now()}`;
      
      // Use persistent player ID from localStorage
      const playerId = playerIdRef.current || `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      sendMessage({
        type: 'joinGame',
        gameId: gameId,
        playerId: playerId,
        playerName: playerName
      });
      
      setCurrentPlayer({ id: playerId, name: playerName, hand: [], prediction: 0, wins: 0, points: 0, connected: true });
      addLogMessage(`Connected to game ${gameId} as ${playerName}`);
      
      // Update URL to include game ID
      if (!urlParams.get('game')) {
        window.history.replaceState({}, '', `?game=${gameId}`);
      }
    }
  }, [isConnected, playerName]);

  // Handle automatic rejoin on reconnection
  useEffect(() => {
    if (isConnected && !isReconnecting) {
      const urlParams = new URLSearchParams(window.location.search);
      const gameId = urlParams.get('game');
      const savedName = localStorage.getItem('playerName');
      const playerId = playerIdRef.current;
      
      // If we have a game ID in URL and saved player data, attempt to reconnect
      if (gameId && playerId && savedName && !hasJoinedRef.current) {
        hasJoinedRef.current = true;
        
        // Update state with saved name
        setPlayerName(savedName);
        setShowNameEntry(false);
        
        // Automatically rejoin with saved player data
        sendMessage({
          type: 'joinGame',
          gameId: gameId,
          playerId: playerId,
          playerName: savedName
        });
        
        setCurrentPlayer({ id: playerId, name: savedName, hand: [], prediction: 0, wins: 0, points: 0, connected: true });
        addLogMessage(`Reconnected as ${savedName}`);
      }
    }
  }, [isConnected, isReconnecting]);

  const handleStartGame = () => {
    sendMessage({ type: 'startGame' });
    addLogMessage('🚀 Starting new game...');
  };



  const handleMakePrediction = (prediction: number) => {
    if (currentPlayer) {
      sendMessage({
        type: 'makePrediction',
        playerId: currentPlayer.id,
        prediction
      });
      setShowPredictionModal(false);
    }
  };

  const handlePlayCard = (cardIndex: number) => {
    if (currentPlayer) {
      sendMessage({
        type: 'playCard',
        playerId: currentPlayer.id,
        cardIndex
      });
    }
  };

  const handleSendEmoji = (emoji: string, x: number, y: number) => {
    sendMessage({
      type: 'emoji',
      emoji,
      x,
      y
    });
  };

  const handleSendMessage = (message: string, x: number, y: number) => {
    sendMessage({
      type: 'chat',
      message,
      x,
      y
    });
  };

  const handleNewGame = () => {
    setGameState(null);
    setShowWinnerModal(false);
    setGameLog([]);
    hasJoinedRef.current = false;
    if (isConnected) {
      sendMessage({
        type: 'joinGame',
        gameId: `game_${Date.now()}`,
        playerId: 'player_0'
      });
      hasJoinedRef.current = true;
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔮</div>
          <h1 className="text-3xl font-bold text-white mb-2">Connecting to Game...</h1>
          <p className="text-green-200">Please wait while we establish connection</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-gray-900">
      <ConnectionStatus isConnected={isConnected} isReconnecting={isReconnecting} />
      <GameHeader 
        currentRound={gameState?.currentRoundIndex || 0}
        totalRounds={gameState?.roundOrder.length || 14}
        onNewGame={handleNewGame}
        gameId={new URLSearchParams(window.location.search).get('game') || undefined}
      />
      
      <main className="max-w-7xl mx-auto px-6 pb-6">
        <GameTable 
          gameState={gameState}
          currentPlayer={currentPlayer}
          onPlayCard={handlePlayCard}
        />
        
        <GameControls
          gameState={gameState}
          onStartGame={handleStartGame}
          onMakePrediction={() => setShowPredictionModal(true)}
        />
        
        <GameLog messages={gameLog} />
      </main>

      {showPredictionModal && gameState && (
        <PredictionModal
          isOpen={showPredictionModal}
          onClose={() => setShowPredictionModal(false)}
          onConfirm={handleMakePrediction}
          maxPrediction={gameState.roundOrder[gameState.currentRoundIndex] || 1}
          playerName={currentPlayer?.name || 'Player'}
        />
      )}

      {showWinnerModal && gameState?.winner && (
        <WinnerModal
          isOpen={showWinnerModal}
          onClose={() => setShowWinnerModal(false)}
          winner={gameState.winner}
          finalScores={gameState.players.sort((a, b) => b.points - a.points)}
          onPlayAgain={handleNewGame}
        />
      )}

      <NameEntryModal
        isOpen={showNameEntry}
        onConfirm={handleNameSubmit}
      />

      <TrickDisplay
        trick={currentTrick}
        winner={trickWinner || undefined}
        isVisible={showTrickDisplay}
      />

      <EmojiReactions
        onSendEmoji={handleSendEmoji}
        onSendMessage={handleSendMessage}
        reactions={liveEmojiReactions}
        messages={liveChatMessages}
        historyMessages={chatMessages}
      />

    </div>
  );
}