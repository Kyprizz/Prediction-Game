import React from 'react';
import type { GameState } from '@shared/schema';

interface GameControlsProps {
  gameState: GameState | null;
  onStartGame: () => void;
  onMakePrediction: () => void;
}

export default function GameControls({ gameState, onStartGame, onMakePrediction }: GameControlsProps) {
  const canStartGame = gameState && gameState.gamePhase === 'waiting' && gameState.players.length >= 2;
  const canMakePrediction = gameState?.gamePhase === 'predicting';
  const needMorePlayers = gameState && gameState.gamePhase === 'waiting' && gameState.players.length < 2;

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
            disabled={!canMakePrediction}
            className={`font-bold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg ${
              canMakePrediction 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            Make Prediction
          </button>
          
          {needMorePlayers && (
            <div className="bg-orange-900/50 text-orange-200 px-4 py-2 rounded-lg text-sm">
              Need at least 2 players to start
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
