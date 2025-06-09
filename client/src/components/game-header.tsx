import React from 'react';

interface GameHeaderProps {
  currentRound: number;
  totalRounds: number;
  onNewGame: () => void;
}

export default function GameHeader({ currentRound, totalRounds, onNewGame }: GameHeaderProps) {
  return (
    <header className="relative z-10 p-6">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
            <span className="text-2xl">🔮</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-yellow-500">PREDICTION</h1>
            <p className="text-green-200 text-sm">Card Game Championship</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="bg-black/20 backdrop-blur-sm rounded-lg px-4 py-2">
            <div className="text-yellow-500 font-mono text-lg">
              Round {currentRound + 1}/{totalRounds}
            </div>
          </div>
          <button 
            onClick={onNewGame}
            className="bg-red-700 hover:bg-red-600 px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            New Game
          </button>
          <button className="bg-slate-700 hover:bg-slate-600 px-4 py-3 rounded-lg transition-all duration-200">
            Rules
          </button>
        </div>
      </div>
    </header>
  );
}
