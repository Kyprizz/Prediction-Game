import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MusicControls from '@/components/music-controls';

export default function Welcome() {
  const [gameUrl, setGameUrl] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  const createNewGame = () => {
    const newGameId = `game_${Date.now()}`;
    window.location.href = `?game=${newGameId}`;
  };

  const joinExistingGame = () => {
    if (!gameUrl.trim()) return;
    
    try {
      // Handle both full URLs and just game IDs
      let gameId = '';
      
      if (gameUrl.includes('?game=')) {
        // Full URL format
        const url = new URL(gameUrl);
        gameId = url.searchParams.get('game') || '';
      } else if (gameUrl.startsWith('game_')) {
        // Just the game ID
        gameId = gameUrl;
      } else {
        // Try to extract game ID from the end of the URL
        const match = gameUrl.match(/game_\d+/);
        if (match) {
          gameId = match[0];
        }
      }
      
      if (gameId && gameId.startsWith('game_')) {
        window.location.href = `?game=${gameId}`;
      } else {
        alert('Invalid game URL or ID. Please make sure you have a valid game link or ID starting with "game_".');
      }
    } catch (error) {
      alert('Invalid URL format. Please enter a valid game URL or game ID.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-gray-900 flex items-center justify-center">
      <MusicControls />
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

        <div className="space-y-4">
          <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4 mb-6">
            <h3 className="text-blue-300 font-semibold mb-2">🎮 Multiplayer Instructions</h3>
            <div className="text-blue-200 text-sm space-y-1">
              <p><strong>To play with friends:</strong></p>
              <p>1. One person creates a new game</p>
              <p>2. Share the game link with friends</p>
              <p>3. Friends join using the shared link</p>
              <p>4. Everyone will be in the same lobby</p>
            </div>
          </div>
          
          <Button 
            onClick={createNewGame}
            className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold text-xl px-12 py-4 h-auto rounded-lg transition-all duration-200 transform hover:scale-105 shadow-2xl w-full md:w-auto"
          >
            🎯 Create New Game
          </Button>
          
          <div className="text-slate-400 text-sm">or</div>
          
          {!showJoinInput ? (
            <Button 
              onClick={() => setShowJoinInput(true)}
              variant="outline"
              className="border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-slate-900 font-bold text-xl px-12 py-4 h-auto rounded-lg transition-all duration-200 transform hover:scale-105 w-full md:w-auto"
            >
              🔗 Join Existing Game
            </Button>
          ) : (
            <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg p-6 border border-slate-700 max-w-md mx-auto">
              <h3 className="text-white font-semibold mb-4">Enter Game URL</h3>
              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="Paste game URL or game ID (e.g., game_1234567890)"
                  value={gameUrl}
                  onChange={(e) => setGameUrl(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  onKeyPress={(e) => e.key === 'Enter' && joinExistingGame()}
                />
                <div className="flex space-x-3">
                  <Button 
                    onClick={joinExistingGame}
                    disabled={!gameUrl.trim()}
                    className="bg-green-600 hover:bg-green-500 text-white font-semibold flex-1"
                  >
                    Join Game
                  </Button>
                  <Button 
                    onClick={() => {
                      setShowJoinInput(false);
                      setGameUrl('');
                    }}
                    variant="outline"
                    className="border-slate-600 text-slate-400 hover:bg-slate-700"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <p className="text-slate-400 mt-6 text-sm">
          {!showJoinInput 
            ? "Create a new game or join an existing one with a friend's link!"
            : "Make sure you have a valid game URL from a friend"
          }
        </p>
      </div>
    </div>
  );
}