import React from 'react';
import type { GameState } from '@shared/schema';

interface GameControlsProps {
  gameState: GameState | null;
  onStartGame: () => void;
  onAutoPlay: () => void;
  onMakePrediction: () => void;
}

export default function GameControls({ gameState, onStartGame, onAutoPlay, onMakePrediction }: GameControlsProps) {
  const canStartGame = !gameState || gameState.gamePhase === 'waiting' || gameState.gamePhase === 'finished';
  const canMakePrediction = gameState?.gamePhase === 'predicting';
  const canAutoPlay = gameState && gameState.gamePhase !== 'finished';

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
          
          <button 
            onClick={onAutoPlay}
            disabled={!canAutoPlay}
            className={`font-bold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg ${
              canAutoPlay 
                ? 'bg-slate-700 hover:bg-slate-600 text-white' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            Auto Play
          </button>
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
