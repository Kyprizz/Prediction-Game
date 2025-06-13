import React from 'react';

interface GameHeaderProps {
  currentRound: number;
  totalRounds: number;
  onNewGame: () => void;
  gameId?: string;
}

export default function GameHeader({ currentRound, totalRounds, onNewGame, gameId }: GameHeaderProps) {
  const handleNewGame = () => {
    // Generate new game ID and redirect to new game
    const newGameId = `game_${Date.now()}`;
    window.location.href = `?game=${newGameId}`;
  };

  const copyGameLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      // Simple feedback - could enhance with toast notification
      console.log('Game link copied to clipboard');
    } catch (err) {
      console.error('Failed to copy link');
    }
  };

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
          
          {gameId && (
            <button 
              onClick={copyGameLink}
              className="bg-blue-700 hover:bg-blue-600 px-4 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
              title="Copy game link to share with friends"
            >
              Share Link
            </button>
          )}
          
          <button 
            onClick={handleNewGame}
            className="bg-red-700 hover:bg-red-600 px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            New Game
          </button>
        </div>
      </div>
    </header>
  );
}
