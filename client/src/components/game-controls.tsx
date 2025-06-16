import React from 'react';
import type { GameState } from '@shared/schema';

interface GameControlsProps {
  gameState: GameState | null;
  onStartGame: () => void;
  onMakePrediction: () => void;
}

export default function GameControls({ gameState, onStartGame, onMakePrediction }: GameControlsProps) {
  // Get current player from URL or local storage
  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get('game');
  const currentPlayerId = localStorage.getItem(`playerId_${gameId}`);
  
  const isHost = gameState && gameState.hostId === currentPlayerId;
  const canStartGame = isHost && gameState && gameState.gamePhase === 'waiting' && gameState.players.length >= 2;
  const isMyTurnToPredict = gameState?.gamePhase === 'predicting' && 
    gameState.players[gameState.currentPlayerIndex]?.id === currentPlayerId;
  const needMorePlayers = gameState && gameState.gamePhase === 'waiting' && gameState.players.length < 2;
  const isCurrentPlayerTurn = gameState && gameState.gamePhase === 'playing' && 
    gameState.players[gameState.currentPlayerIndex]?.id === currentPlayerId;
  
  const currentTurnPlayer = gameState?.players[gameState?.currentPlayerIndex || 0];

  return (
    <div className="mt-8 bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
      <div className="flex justify-between items-center">
        <div className="flex space-x-4">
          <button 
            onClick={onStartGame}
            disabled={!canStartGame}
            className={`font-bold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg ${
              canStartGame 
                ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-800' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {gameState?.gamePhase === 'finished' ? 'Start New Game' : 'Start Game'}
          </button>
          
          <button 
            onClick={onMakePrediction}
            disabled={!isMyTurnToPredict}
            className={`font-bold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg ${
              isMyTurnToPredict 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isMyTurnToPredict ? 'Make Your Prediction' : 'Wait Your Turn'}
          </button>
          
          {needMorePlayers && isHost && (
            <div className="bg-orange-900/50 text-orange-200 px-4 py-2 rounded-lg text-sm">
              <div className="font-bold">Need at least 2 players to start</div>
              <div className="text-xs mt-1">Share your game link with friends using the "Share Link" button above</div>
            </div>
          )}
          
          {!isHost && gameState?.gamePhase === 'waiting' && (
            <div className="bg-blue-900/50 text-blue-200 px-4 py-2 rounded-lg text-sm">
              Waiting for host to start the game
            </div>
          )}
          
          {gameState?.gamePhase === 'predicting' && currentTurnPlayer && (
            <div className={`px-4 py-2 rounded-lg text-sm font-bold ${
              isMyTurnToPredict 
                ? 'bg-green-900/50 text-green-200' 
                : 'bg-blue-900/50 text-blue-200'
            }`}>
              {isMyTurnToPredict 
                ? "Your turn to predict!" 
                : `${currentTurnPlayer.name}'s turn to predict`}
            </div>
          )}
          
          {isCurrentPlayerTurn && (
            <div className="bg-green-900/50 text-green-200 px-4 py-2 rounded-lg text-sm font-bold">
              Your turn to play a card!
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="text-center">
            <div className="text-sm text-slate-400">Game Status</div>
            <div className="text-xl font-bold text-white">
              {gameState ? (
                gameState.gamePhase === 'waiting' ? 'Ready' :
                gameState.gamePhase === 'dealing' ? 'Dealing' :
                gameState.gamePhase === 'predicting' ? 'Predicting' :
                gameState.gamePhase === 'playing' ? 'Playing' :
                gameState.gamePhase === 'scoring' ? 'Scoring' :
                gameState.gamePhase === 'finished' ? 'Finished' : 'Active'
              ) : 'Waiting'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
