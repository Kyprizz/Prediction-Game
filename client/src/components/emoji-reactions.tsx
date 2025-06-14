import { useState, useEffect } from 'react';
import { EmojiReaction } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EmojiReactionsProps {
  onSendEmoji: (emoji: string, x: number, y: number) => void;
  reactions: EmojiReaction[];
}

const EMOJI_OPTIONS = ['👍', '👎', '😂', '😮', '😢', '😡', '🎉', '❤️', '🔥', '💯'];

export default function EmojiReactions({ onSendEmoji, reactions }: EmojiReactionsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [visibleReactions, setVisibleReactions] = useState<EmojiReaction[]>([]);

  // Handle incoming reactions
  useEffect(() => {
    reactions.forEach(reaction => {
      if (!visibleReactions.find(r => r.id === reaction.id)) {
        setVisibleReactions(prev => [...prev, reaction]);
        
        // Remove reaction after animation
        setTimeout(() => {
          setVisibleReactions(prev => prev.filter(r => r.id !== reaction.id));
        }, 3000);
      }
    });
  }, [reactions]);

  const handleEmojiClick = (emoji: string, event: React.MouseEvent) => {
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    onSendEmoji(emoji, x, y);
    setShowPicker(false);
  };

  const handleQuickEmoji = (event: React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    onSendEmoji('👍', x, y);
  };

  return (
    <>
      {/* Floating Reactions */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {visibleReactions.map((reaction) => (
          <div
            key={reaction.id}
            className="absolute text-2xl"
            style={{
              left: `${Math.min(Math.max(reaction.x - 30, 20), (typeof window !== 'undefined' ? window.innerWidth : 400) - 60)}px`,
              top: `${Math.min(Math.max(reaction.y - 30, 20), (typeof window !== 'undefined' ? window.innerHeight : 600) - 60)}px`,
              animation: 'emojiFloat 3s ease-out forwards'
            }}
          >
            <div className="bg-black/70 text-white px-2 py-1 rounded-full text-xs mb-1 text-center">
              {reaction.playerName}
            </div>
            <div className="text-center">{reaction.emoji}</div>
          </div>
        ))}
      </div>

      {/* Emoji Controls */}
      <div className="fixed bottom-4 right-4 z-40">
        {showPicker && (
          <div className="mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 grid grid-cols-5 gap-1 border">
            {EMOJI_OPTIONS.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                size="sm"
                className="text-xl p-1 h-8 w-8"
                onClick={(e) => handleEmojiClick(emoji, e)}
              >
                {emoji}
              </Button>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full h-10 w-10 p-0 text-lg"
            onClick={handleQuickEmoji}
            title="Quick thumbs up"
          >
            👍
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full h-10 w-10 p-0 text-lg"
            onClick={() => setShowPicker(!showPicker)}
            title="More emojis"
          >
            😊
          </Button>
        </div>
      </div>


    </>
  );
}