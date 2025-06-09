import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PredictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (prediction: number) => void;
  maxPrediction: number;
  playerName: string;
}

export default function PredictionModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  maxPrediction, 
  playerName 
}: PredictionModalProps) {
  const [selectedPrediction, setSelectedPrediction] = useState<number | null>(null);

  const handleConfirm = () => {
    if (selectedPrediction !== null) {
      onConfirm(selectedPrediction);
      setSelectedPrediction(null);
    }
  };

  const handleCancel = () => {
    setSelectedPrediction(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-2 border-yellow-500 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            <div className="text-4xl mb-4">🔮</div>
            <h3 className="text-2xl font-bold text-yellow-500 mb-2">Make Your Prediction</h3>
            <p className="text-gray-400 font-normal">
              {playerName}, you have {maxPrediction} card{maxPrediction !== 1 ? 's' : ''}. How many tricks will you win?
            </p>
          </DialogTitle>
        </DialogHeader>
        
        {/* Prediction Options */}
        <div className={`grid gap-3 mb-6 ${maxPrediction <= 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {Array.from({ length: maxPrediction + 1 }, (_, i) => (
            <button
              key={i}
              onClick={() => setSelectedPrediction(i)}
              className={`border-2 rounded-lg p-4 text-2xl font-bold transition-all duration-200 ${
                selectedPrediction === i
                  ? 'bg-yellow-500 text-slate-800 border-yellow-500'
                  : 'bg-gray-700 text-white border-gray-600 hover:bg-yellow-500 hover:text-slate-800 hover:border-yellow-500'
              }`}
            >
              {i}
            </button>
          ))}
        </div>

        <div className="flex space-x-3">
          <Button 
            onClick={handleConfirm}
            disabled={selectedPrediction === null}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm
          </Button>
          <Button 
            onClick={handleCancel}
            variant="outline"
            className="px-6 bg-gray-600 hover:bg-gray-500 text-white font-semibold py-3 border-gray-600"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
