import { useState, useEffect, useRef } from 'react';
import { EmojiReaction, ChatMessage } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useEmojiSounds } from '@/hooks/use-emoji-sounds';

interface EmojiReactionsProps {
  onSendEmoji: (emoji: string, x: number, y: number) => void;
  onSendMessage: (message: string, x: number, y: number) => void;
  reactions: EmojiReaction[];
  messages: ChatMessage[];
}

const EMOJI_OPTIONS = ['👍', '👎', '😂', '😮', '😢', '😡', '🎉', '❤️', '🔥', '💯'];

export default function EmojiReactions({ onSendEmoji, onSendMessage, reactions, messages }: EmojiReactionsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [visibleReactions, setVisibleReactions] = useState<EmojiReaction[]>([]);
  const [visibleMessages, setVisibleMessages] = useState<ChatMessage[]>([]);
  const { playEmojiSound } = useEmojiSounds();
  const reactionTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const messageTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Handle incoming reactions - support multiple simultaneous reactions
  useEffect(() => {
    reactions.forEach(reaction => {
      if (!visibleReactions.find(r => r.id === reaction.id)) {
        setVisibleReactions(prev => [...prev, reaction]);
        
        // Play sound for the emoji
        playEmojiSound(reaction.emoji);
        
        // Set timeout for this specific reaction
        const timeout = setTimeout(() => {
          setVisibleReactions(prev => prev.filter(r => r.id !== reaction.id));
          reactionTimeouts.current.delete(reaction.id);
        }, 2000);
        
        reactionTimeouts.current.set(reaction.id, timeout);
      }
    });
  }, [reactions, playEmojiSound, visibleReactions]);

  // Handle incoming chat messages - support multiple simultaneous messages
  useEffect(() => {
    messages.forEach(message => {
      if (!visibleMessages.find(m => m.id === message.id)) {
        setVisibleMessages(prev => [...prev, message]);
        
        // Set timeout for this specific message (longer display time)
        const timeout = setTimeout(() => {
          setVisibleMessages(prev => prev.filter(m => m.id !== message.id));
          messageTimeouts.current.delete(message.id);
        }, 4000); // Messages display for 4 seconds
        
        messageTimeouts.current.set(message.id, timeout);
      }
    });
  }, [messages, visibleMessages]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      reactionTimeouts.current.forEach(timeout => clearTimeout(timeout));
      messageTimeouts.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  const handleEmojiClick = (emoji: string, event: React.MouseEvent) => {
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    playEmojiSound(emoji);
    onSendEmoji(emoji, x, y);
    setShowPicker(false);
  };

  const handleTogglePicker = () => {
    setShowPicker(!showPicker);
  };

  const handleMessageClick = () => {
    setShowMessageDialog(true);
    setShowPicker(false);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      // Get center of screen for message
      const x = window.innerWidth / 2;
      const y = window.innerHeight / 2;
      
      onSendMessage(messageText.trim(), x, y);
      setMessageText('');
      setShowMessageDialog(false);
    }
  };

  return (
    <>
      {/* Floating Reactions and Messages */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {visibleReactions.map((reaction) => (
          <div
            key={reaction.id}
            className="absolute text-2xl"
            style={{
              left: `${Math.min(Math.max(reaction.x - 30, 20), (typeof window !== 'undefined' ? window.innerWidth : 400) - 60)}px`,
              top: `${Math.min(Math.max(reaction.y - 30, 20), (typeof window !== 'undefined' ? window.innerHeight : 600) - 60)}px`,
              animation: 'emojiFloat 2s ease-out forwards'
            }}
          >
            <div className="bg-black/70 text-white px-2 py-1 rounded-full text-xs mb-1 text-center">
              {reaction.playerName}
            </div>
            <div className="text-center">{reaction.emoji}</div>
          </div>
        ))}
        
        {visibleMessages.map((message) => (
          <div
            key={message.id}
            className="absolute max-w-xs"
            style={{
              left: `${Math.min(Math.max(message.x - 100, 20), (typeof window !== 'undefined' ? window.innerWidth : 400) - 220)}px`,
              top: `${Math.min(Math.max(message.y - 30, 20), (typeof window !== 'undefined' ? window.innerHeight : 600) - 80)}px`,
              animation: 'emojiFloat 4s ease-out forwards'
            }}
          >
            <div className="bg-blue-600 text-white px-3 py-2 rounded-lg shadow-lg">
              <div className="text-xs text-blue-100 mb-1">{message.playerName}</div>
              <div className="text-sm break-words">{message.message}</div>
            </div>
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
        
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full h-12 w-12 p-0 text-lg shadow-lg"
          onClick={handleTogglePicker}
          title="Send emoji reaction"
        >
          😊
        </Button>
      </div>


    </>
  );
}