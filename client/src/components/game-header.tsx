import React, { useState } from 'react';

interface GameHeaderProps {
  currentRound: number;
  totalRounds: number;
  onNewGame: () => void;
  gameId?: string;
}

export default function GameHeader({ currentRound, totalRounds, onNewGame, gameId }: GameHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleNewGame = () => {
    // Generate new game ID and redirect to new game
    const newGameId = `game_${Date.now()}`;
    window.location.href = `?game=${newGameId}`;
  };

  const copyGameLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = window.location.href;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="relative z-10 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Mobile Layout */}
        <div className="md:hidden">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-xl">🔮</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-yellow-500">PREDICTION</h1>
                <p className="text-green-200 text-xs">Card Game Championship</p>
              </div>
            </div>
            <div className="bg-black/20 backdrop-blur-sm rounded-lg px-3 py-1">
              <div className="text-yellow-500 font-mono text-sm">
                Round {currentRound + 1}/{totalRounds}
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            {gameId && (
              <button 
                onClick={copyGameLink}
                className={`flex-1 px-3 py-2 rounded-lg font-semibold text-sm transition-all duration-200 shadow-lg ${
                  copied 
                    ? 'bg-green-700 hover:bg-green-600' 
                    : 'bg-blue-700 hover:bg-blue-600'
                }`}
                title={copied ? "Link copied!" : "Copy game link to share with friends"}
              >
                {copied ? '✓ Copied!' : 'Share Link'}
              </button>
            )}
            
            <button 
              onClick={handleNewGame}
              className="flex-1 bg-red-700 hover:bg-red-600 px-3 py-2 rounded-lg font-semibold text-sm transition-all duration-200 shadow-lg"
            >
              New Game
            </button>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex justify-between items-center">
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
                className={`px-4 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg ${
                  copied 
                    ? 'bg-green-700 hover:bg-green-600' 
                    : 'bg-blue-700 hover:bg-blue-600'
                }`}
                title={copied ? "Link copied!" : "Copy game link to share with friends"}
              >
                {copied ? '✓ Copied!' : 'Share Link'}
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
      </div>
    </header>
  );
}
