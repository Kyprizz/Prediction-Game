import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface NameEntryModalProps {
  isOpen: boolean;
  onConfirm: (name: string) => void;
}

export default function NameEntryModal({ isOpen, onConfirm }: NameEntryModalProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onConfirm(name.trim());
    }
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enter Your Name</DialogTitle>
          <DialogDescription>
            Choose a name to display to other players in the game.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="Your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            className="text-center text-lg"
            autoFocus
          />
          <Button 
            type="submit" 
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold"
            disabled={!name.trim()}
          >
            Join Game
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}