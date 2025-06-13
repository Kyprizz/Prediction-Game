import type { Card } from '@shared/schema';

export const suits = ['♣', '♠', '♥', '♦'];
export const suitStrength = { '♣': 1, '♠': 2, '♥': 3, '♦': 4 };
export const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
export const rankStrength = { '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,'J':11,'Q':12,'K':13,'A':14 };

export function getCardStrength(card: Card): number {
  return rankStrength[card.rank as keyof typeof rankStrength] * 10 + 
         suitStrength[card.suit as keyof typeof suitStrength];
}

export function compareCards(a: Card, b: Card): number {
  return getCardStrength(a) - getCardStrength(b);
}

export function isRedSuit(suit: string): boolean {
  return suit === '♥' || suit === '♦';
}

export function getCardDisplayName(card: Card): string {
  return `${card.rank}${card.suit}`;
}

export function formatGamePhase(phase: string): string {
  const phaseMap: Record<string, string> = {
    'waiting': 'Waiting to Start',
    'dealing': 'Dealing Cards',
    'predicting': 'Making Predictions', 
    'playing': 'Playing Round',
    'scoring': 'Calculating Scores',
    'finished': 'Game Complete'
  };
  return phaseMap[phase] || phase;
}

export function getPlayerColors(): string[] {
  return [
    'bg-blue-500',
    'bg-red-500',
    'bg-green-500', 
    'bg-purple-500',
    'bg-yellow-500',
    'bg-orange-500',
    'bg-pink-500'
  ];
}

export function getPlayerInitials(name: string): string {
  return name.charAt(0).toUpperCase();
}
