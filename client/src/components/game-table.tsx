import React from 'react';
import type { GameState, Player } from '@shared/schema';
import PlayerArea from './player-area';
import { formatGamePhase } from '@/lib/game-logic';

interface GameTableProps {
  gameState: GameState | null;
  currentPlayer: Player | null;
  onPlayCard: (cardIndex: number) => void;
}

export default function GameTable({ gameState, currentPlayer, onPlayCard }: GameTableProps) {
  if (!gameState) {
    return (
      <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 mb-8 border border-slate-700">
        <div className="text-center">
          <div className="text-6xl mb-4">🔮</div>
          <h2 className="text-2xl font-bold text-yellow-500 mb-2">Prediction Card Game</h2>
          <p className="text-gray-300">Click "Start Game" to begin your strategic journey!</p>
        </div>
      </div>
    );
  }

  const currentRound = gameState.currentRoundIndex + 1;
  const cardsThisRound = gameState.roundOrder[gameState.currentRoundIndex] || 0;

  return (
    <div>
      {/* Round Information */}
      <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-slate-700">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-500">{currentRound}</div>
              <div className="text-sm text-slate-300">Round</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white">{cardsThisRound}</div>
              <div className="text-sm text-slate-300">Cards Each</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{formatGamePhase(gameState.gamePhase)}</div>
              <div className="text-sm text-slate-300">Phase</div>
            </div>
          </div>
          
          {/* Round Progress */}
          <div className="flex-1 max-w-md mx-8">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Round Progress</span>
              <span>{currentRound}/14</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${(currentRound / 14) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Game Table Layout */}
      <div className="flex flex-col space-y-8">
        
        {/* Center Play Area */}
        <div className="flex justify-center">
          <div className="bg-slate-900/90 backdrop-blur-sm rounded-2xl p-6 border-2 border-yellow-500/30 min-w-96 max-w-2xl">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold text-yellow-500">
                {gameState.gamePhase === 'playing' && gameState.currentTrick.length > 0 ? 'Current Trick' : 'Game Center'}
              </h3>
              {gameState.gamePhase === 'playing' && (
                <div className="mt-2">
                  <div className={`px-4 py-2 rounded-lg font-semibold ${
                    gameState.players[gameState.currentPlayerIndex]?.id === currentPlayer?.id 
                      ? "bg-green-600 text-white animate-pulse" 
                      : "bg-blue-600/80 text-white"
                  }`}>
                    {gameState.players[gameState.currentPlayerIndex]?.id === currentPlayer?.id 
                      ? "🎯 It's your turn!" 
                      : `⏳ ${gameState.players[gameState.currentPlayerIndex]?.name}'s turn`}
                  </div>
                </div>
              )}
              {gameState.gamePhase === 'predicting' && (
                <div className="mt-2">
                  <div className="px-4 py-2 rounded-lg bg-purple-600/80 text-white font-semibold">
                    📊 Making Predictions
                  </div>
                </div>
              )}
            </div>
            
            {/* Played Cards Display - Circular Layout */}
            {gameState.currentTrick.length > 0 && (
              <div className="relative w-48 h-48 mx-auto mb-6">
                {gameState.currentTrick.map((play, index) => {
                  const angle = (index * 360) / Math.max(gameState.currentTrick.length, 3);
                  const x = Math.cos((angle - 90) * Math.PI / 180) * 60;
                  const y = Math.sin((angle - 90) * Math.PI / 180) * 60;
                  
                  return (
                    <div 
                      key={index} 
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{ 
                        left: '50%', 
                        top: '50%', 
                        transform: `translate(${x}px, ${y}px) translate(-50%, -50%)` 
                      }}
                    >
                      <div className="relative">
                        <div className="w-16 h-24 bg-white rounded-lg shadow-lg border-2 border-slate-300 flex flex-col justify-between p-2">
                          <div className="text-xs font-bold text-slate-800">{play.card.rank}</div>
                          <div className={`text-xl text-center ${
                            play.card.suit === '♥' || play.card.suit === '♦' ? 'text-red-600' : 'text-slate-800'
                          }`}>
                            {play.card.suit}
                          </div>
                          <div className="text-xs font-bold text-slate-800 transform rotate-180">{play.card.rank}</div>
                        </div>
                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-white bg-slate-800 px-2 py-1 rounded whitespace-nowrap">
                          {play.player.name}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            {/* Game Status */}
            <div className="text-center">
              <div className="text-lg text-white mb-2">
                {gameState.gamePhase === 'waiting' ? 'Waiting for players...' :
                 gameState.gamePhase === 'dealing' ? 'Dealing cards...' :
                 gameState.gamePhase === 'predicting' ? 'Players making predictions...' :
                 gameState.gamePhase === 'playing' ? 'Round in progress...' :
                 gameState.gamePhase === 'scoring' ? 'Calculating scores...' :
                 gameState.gamePhase === 'finished' ? `${gameState.winner?.name || 'Someone'} Wins!` :
                 'Game active'
                }
              </div>
              
              {gameState.gamePhase === 'waiting' && (
                <div className="space-y-3">
                  <div className="text-sm text-slate-300">
                    Players connected: {gameState.players.filter(p => p.connected).length}/7
                  </div>
                  
                  {gameState.players.length < 2 && (
                    <div className="bg-blue-900/50 rounded-lg p-3 text-sm">
                      <div className="text-blue-200 mb-2">Share this game:</div>
                      <div className="bg-slate-800 rounded px-3 py-2 text-xs font-mono text-blue-300 break-all">
                        {window.location.href}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Send this link to friends to join the game
                      </div>
                    </div>
                  )}
                  
                  {gameState.players.length >= 2 && (
                    <div className="text-green-400 text-sm">
                      Ready to start! ({gameState.players.length} players)
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Player Positions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {gameState.players.map((player, index) => (
            <PlayerArea
              key={player.id}
              player={player}
              position={index === 0 ? 'bottom' : index === 1 ? 'left' : 'right'}
              isCurrentPlayer={currentPlayer?.id === player.id}
              onPlayCard={onPlayCard}
              gamePhase={gameState.gamePhase}
              gameState={gameState}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
