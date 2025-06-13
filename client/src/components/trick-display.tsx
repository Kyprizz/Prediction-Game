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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800/95 backdrop-blur-sm rounded-2xl p-8 border-2 border-yellow-500/50 max-w-4xl">
        <h3 className="text-2xl font-bold text-yellow-500 text-center mb-6">
          Cards Played This Trick
        </h3>
        
        <div className="flex justify-center items-end space-x-6 mb-6">
          {trick.map((entry, index) => (
            <div key={index} className="text-center">
              <div className={`relative ${winner?.id === entry.player.id ? 'transform scale-110' : ''}`}>
                <PlayingCard 
                  card={entry.card} 
                  className={`${winner?.id === entry.player.id ? 'ring-4 ring-yellow-500' : ''}`}
                />
                {winner?.id === entry.player.id && (
                  <div className="absolute -top-2 -right-2 bg-yellow-500 text-slate-900 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                    👑
                  </div>
                )}
              </div>
              <div className="mt-3">
                <div className={`font-bold ${winner?.id === entry.player.id ? 'text-yellow-500' : 'text-white'}`}>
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
          <div className="text-center">
            <div className="text-xl font-bold text-yellow-500 mb-2">
              🏆 {winner.name} wins this trick!
            </div>
            <div className="text-slate-300 text-sm">
              Trick will continue in a moment...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}