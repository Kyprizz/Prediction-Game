import React from 'react';

export default function Welcome() {
  const createNewGame = () => {
    const newGameId = `game_${Date.now()}`;
    window.location.href = `?game=${newGameId}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-gray-900 flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl">🔮</span>
          </div>
          <h1 className="text-6xl font-bold text-yellow-500 mb-4 drop-shadow-lg">
            PREDICTION
          </h1>
          <p className="text-2xl text-green-200 mb-8">
            The Ultimate Card Game Championship
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl p-8 border border-slate-700 mb-8">
          <h2 className="text-3xl font-bold text-white mb-6">How to Play</h2>
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div>
              <h3 className="text-yellow-500 font-semibold mb-2">📋 Game Rules</h3>
              <ul className="text-slate-300 space-y-1 text-sm">
                <li>• 14 rounds with varying card counts</li>
                <li>• Predict tricks you'll win each round</li>
                <li>• Score 10 points for exact predictions</li>
                <li>• Special rounds 1 & 14: see others' cards</li>
              </ul>
            </div>
            <div>
              <h3 className="text-yellow-500 font-semibold mb-2">🎮 Multiplayer</h3>
              <ul className="text-slate-300 space-y-1 text-sm">
                <li>• 2-7 players per game</li>
                <li>• Turn-based gameplay</li>
                <li>• Real-time updates</li>
                <li>• Share link with friends</li>
              </ul>
            </div>
          </div>
        </div>

        <button 
          onClick={createNewGame}
          className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold text-xl px-12 py-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-2xl"
        >
          🎯 Create New Game
        </button>
        
        <p className="text-slate-400 mt-6 text-sm">
          Create a game and share the link with up to 6 friends to start playing!
        </p>
      </div>
    </div>
  );
}