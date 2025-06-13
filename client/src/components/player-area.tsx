import React from 'react';
import type { Player, GameState } from '@shared/schema';
import PlayingCard from './playing-card';
import { getPlayerInitials, getPlayerColors } from '@/lib/game-logic';

interface PlayerAreaProps {
  player: Player;
  position: 'top' | 'bottom' | 'left' | 'right';
  isCurrentPlayer: boolean;
  onPlayCard: (cardIndex: number) => void;
  gamePhase: string;
  gameState?: GameState | null;
}

export default function PlayerArea({ player, position, isCurrentPlayer, onPlayCard, gamePhase, gameState }: PlayerAreaProps) {
  const colors = getPlayerColors();
  const playerColor = colors[parseInt(player.id.split('_')[1]) || 0];
  
  // Check if this is a special round (rounds 1 and 14)
  const isSpecialRound = gameState && (gameState.currentRoundIndex === 0 || gameState.currentRoundIndex === 13);
  
  // In special rounds, current player sees others' cards but not their own
  // Other players see their own cards normally
  const shouldShowCards = isSpecialRound ? !isCurrentPlayer : isCurrentPlayer;
  
  const containerClass = `relative bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 border-2 ${
    isCurrentPlayer ? 'border-yellow-500/50' : 'border-slate-600/50'
  } min-w-80`;

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 ${playerColor} rounded-full flex items-center justify-center font-bold text-white`}>
            {getPlayerInitials(player.name)}
          </div>
          <div>
            <div className="font-bold text-white">{player.name}</div>
            <div className="text-sm text-slate-300">
              {isCurrentPlayer ? 'You' : `${player.connected ? 'Online' : 'Offline'}`}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-yellow-500">{player.points}</div>
          <div className="text-xs text-slate-300">Total Score</div>
        </div>
      </div>
      
      {/* Player Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4 text-center">
        <div>
          <div className="text-lg font-bold text-white">
            {player.prediction !== undefined ? player.prediction : '-'}
          </div>
          <div className="text-xs text-slate-400">Predicted</div>
        </div>
        <div>
          <div className="text-lg font-bold text-green-400">{player.wins}</div>
          <div className="text-xs text-slate-400">Won</div>
        </div>
        <div>
          <div className="text-lg font-bold text-yellow-500">
            {player.wins === player.prediction ? '+10' : `+${player.wins}`}
          </div>
          <div className="text-xs text-slate-400">Round Pts</div>
        </div>
      </div>
      
      {/* Player Hand */}
      <div className="flex justify-center space-x-2">
        {player.hand.map((card, index) => (
          <PlayingCard
            key={`${card.rank}-${card.suit}-${index}`}
            card={card}
            faceDown={!shouldShowCards}
            onClick={isCurrentPlayer && gamePhase === 'playing' ? () => onPlayCard(index) : undefined}
            className={isCurrentPlayer && gamePhase === 'playing' ? 'cursor-pointer hover:scale-110 transition-transform duration-200' : ''}
          />
        ))}
        
        {/* Show special round indicator */}
        {isSpecialRound && (
          <div className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
            Special Round
          </div>
        )}
        
        {/* Show card backs for opponents */}
        {!shouldShowCards && player.hand.length === 0 && (
          <div className="text-slate-400 text-sm">No cards</div>
        )}
      </div>
    </div>
  );
}
