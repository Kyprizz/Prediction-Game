import React from 'react';
import type { Card, Player } from '@shared/schema';
import PlayingCard from './playing-card';

interface TrickEntry {
  player: Player;
  card: Card;
  playerName: string;
}

interface TrickDisplayProps {
  trick: TrickEntry[];
  winner?: Player;
  isVisible: boolean;
}

export default function TrickDisplay({ trick, winner, isVisible }: TrickDisplayProps) {
  if (!isVisible || !trick || trick.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
      <div className="bg-slate-800/95 backdrop-blur-sm rounded-2xl p-8 border-2 border-yellow-500/50 max-w-4xl animate-in slide-in-from-bottom-4 duration-500">
        <h3 className="text-2xl font-bold text-yellow-500 text-center mb-6">
          Cards Played This Trick
        </h3>
        
        <div className="flex justify-center items-end space-x-6 mb-6">
          {trick.map((entry, index) => (
            <div 
              key={index} 
              className="text-center animate-in zoom-in duration-500"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className={`relative transform transition-all duration-500 ${
                winner?.id === entry.player.id ? 'scale-110 animate-pulse' : 'hover:scale-105'
              }`}>
                <PlayingCard 
                  card={entry.card} 
                  className={`${winner?.id === entry.player.id ? 'ring-4 ring-yellow-500 shadow-lg shadow-yellow-500/50' : ''}`}
                />
                {winner?.id === entry.player.id && (
                  <div className="absolute -top-2 -right-2 bg-yellow-500 text-slate-900 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm animate-bounce">
                    👑
                  </div>
                )}
              </div>
              <div className="mt-3 animate-in slide-in-from-bottom-2 duration-300" 
                   style={{ animationDelay: `${index * 150 + 200}ms` }}>
                <div className={`font-bold transition-colors duration-300 ${
                  winner?.id === entry.player.id ? 'text-yellow-500' : 'text-white'
                }`}>
                  {entry.playerName}
                </div>
                <div className="text-sm text-slate-400">
                  {entry.card.rank}{entry.card.suit}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {winner && (
          <div className="text-center animate-in slide-in-from-bottom-4 duration-700 delay-700">
            <div className="text-xl font-bold text-yellow-500 mb-2">
              🏆 {winner.name} wins this trick!
            </div>
            <div className="text-slate-300 text-sm animate-in fade-in duration-500 delay-1000">
              Trick will continue in a moment...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}