import React, { useState } from 'react';
import type { Card } from '@shared/schema';
import { isRedSuit } from '@/lib/game-logic';

interface PlayingCardProps {
  card: Card;
  faceDown?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function PlayingCard({ card, faceDown = false, onClick, className = '' }: PlayingCardProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (onClick) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);
      onClick();
    }
  };

  if (faceDown) {
    return (
      <div 
        className={`w-12 h-18 bg-red-900 border border-red-700 rounded flex items-center justify-center text-xs cursor-default transform transition-all duration-300 hover:scale-105 ${
          isAnimating ? 'scale-110 rotate-12' : ''
        } ${className}`}
        onClick={handleClick}
      >
        <span className="text-red-400">🂠</span>
      </div>
    );
  }

  const suitColor = isRedSuit(card.suit) ? 'text-red-600' : 'text-slate-800';

  return (
    <div 
      className={`w-12 h-18 bg-white rounded shadow-md border border-slate-300 flex flex-col justify-between p-1 transform transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer ${
        isAnimating ? 'scale-110 rotate-12 shadow-xl' : ''
      } ${className}`}
      onClick={handleClick}
    >
      <div className={`text-xs font-bold ${suitColor}`}>{card.rank}</div>
      <div className={`text-lg text-center ${suitColor}`}>{card.suit}</div>
      <div className={`text-xs font-bold transform rotate-180 ${suitColor}`}>{card.rank}</div>
    </div>
  );
}
