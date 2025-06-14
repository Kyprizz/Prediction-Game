import React, { useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Player } from '@shared/schema';

interface WinnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  winner: Player;
  finalScores: Player[];
  onPlayAgain: () => void;
}

export default function WinnerModal({ 
  isOpen, 
  onClose, 
  winner, 
  finalScores, 
  onPlayAgain 
}: WinnerModalProps) {
  
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && 'confetti' in window) {
      // Trigger confetti if available
      const confetti = (window as any).confetti;
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-b from-yellow-500 to-yellow-600 border-4 border-white max-w-lg text-black">
        <div className="text-center p-4">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-4xl font-bold mb-2">GAME OVER!</h2>
          <h3 className="text-2xl font-semibold mb-4">{winner.name} Wins!</h3>
          
          <div className="bg-black/20 rounded-lg p-4 mb-6">
            <div className="text-3xl font-bold">{winner.points} Points</div>
          </div>
          
          {/* Final Results Table */}
          <div className="bg-black/10 rounded-lg p-4 mb-6">
            <h4 className="text-lg font-bold mb-3">Final Results</h4>
            <div className="space-y-2">
              {finalScores.map((player, index) => (
                <div key={player.id} className={`flex justify-between items-center rounded p-3 ${
                  index === 0 ? 'bg-yellow-400/30 border-2 border-yellow-500' : 'bg-black/10'
                }`}>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                    </span>
                    <span className="font-semibold">{player.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{player.points} pts</div>
                    <div className="text-sm opacity-75">{player.wins} tricks won</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <Button 
            onClick={onPlayAgain}
            className="bg-green-700 hover:bg-green-600 text-white font-bold px-8 py-3 transition-all duration-200 transform hover:scale-105"
          >
            Play Again
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
