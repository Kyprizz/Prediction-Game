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
  const [allMessages, setAllMessages] = useState<ChatMessage[]>([]);
  const { playEmojiSound } = useEmojiSounds();
  const reactionTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const messageTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const historyScrollRef = useRef<HTMLDivElement>(null);

  // Get game ID for localStorage key
  const gameId = new URLSearchParams(window.location.search).get('game') || 'default';
  
  // Load chat history from localStorage on component mount
  useEffect(() => {
    const storedMessages = localStorage.getItem(`chatHistory_${gameId}`);
    if (storedMessages) {
      try {
        const parsed = JSON.parse(storedMessages);
        setAllMessages(parsed);
        console.log(`Loaded ${parsed.length} messages from localStorage`);
      } catch (error) {
        console.error('Failed to parse stored chat history:', error);
      }
    }
  }, [gameId]);

  // Handle incoming reactions - show floating version and play sound
  useEffect(() => {
    reactions.forEach(reaction => {
      // Show floating reaction if not already shown
      if (!visibleReactions.find(r => r.id === reaction.id) && 
          !reactionTimeouts.current.has(reaction.id)) {
        
        setVisibleReactions(prev => [...prev, reaction]);
        
        // Play sound for the emoji
        playEmojiSound(reaction.emoji);
        
        // Set timeout for floating display (2 seconds)
        const timeout = setTimeout(() => {
          setVisibleReactions(prev => prev.filter(r => r.id !== reaction.id));
          reactionTimeouts.current.delete(reaction.id);
        }, 2000);
        
        reactionTimeouts.current.set(reaction.id, timeout);
      }
    });
  }, [reactions, playEmojiSound]);

  // Handle incoming chat messages - add to persistent history and localStorage
  useEffect(() => {
    messages.forEach(message => {
      if (!allMessages.find(m => m.id === message.id)) {
        console.log(`Adding message to persistent history: ${message.message} from ${message.playerName}`);
        setAllMessages(prev => {
          const updated = [...prev, message].sort((a, b) => a.timestamp - b.timestamp);
          
          // Save to localStorage for persistence
          localStorage.setItem(`chatHistory_${gameId}`, JSON.stringify(updated));
          console.log(`Saved ${updated.length} messages to localStorage`);
          
          return updated;
        });
      }
      
      // Show floating message if not already shown
      if (!visibleMessages.find(m => m.id === message.id) && 
          !messageTimeouts.current.has(message.id)) {
        
        setVisibleMessages(prev => [...prev, message]);
        
        // Set timeout for floating display (4 seconds)
        const timeout = setTimeout(() => {
          setVisibleMessages(prev => prev.filter(m => m.id !== message.id));
          messageTimeouts.current.delete(message.id);
        }, 4000);
        
        messageTimeouts.current.set(message.id, timeout);
      }
    });
  }, [messages, allMessages, gameId]);

  // Auto-scroll to bottom when new messages arrive in history
  useEffect(() => {
    if (historyScrollRef.current && showPicker) {
      historyScrollRef.current.scrollTop = historyScrollRef.current.scrollHeight;
    }
  }, [allMessages, showPicker]);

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
    
    // Sound will play when reaction is received, not on click to avoid double sound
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

      {/* Chat/Emoji Controls */}
      <div className="fixed bottom-4 right-4 z-40">
        {showPicker && (
          <div className="mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border max-w-xs w-80">
            {/* Chat History - Always show section if picker is open */}
            <div className="border-b border-gray-200 dark:border-gray-600">
              <div className="px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded-t-lg">
                Chat History ({allMessages.length})
              </div>
              {allMessages.length > 0 ? (
                <div 
                  ref={historyScrollRef}
                  className="max-h-32 overflow-y-auto p-2 space-y-1"
                >
                  {allMessages.map((message) => (
                    <div key={message.id} className="text-xs">
                      <div className="flex items-start gap-1">
                        <span className="font-medium text-blue-600 dark:text-blue-400 flex-shrink-0">
                          {message.playerName}:
                        </span>
                        <span className="text-gray-700 dark:text-gray-200 break-words">
                          {message.message}
                        </span>
                      </div>
                      <div className="text-gray-400 text-[10px] ml-1">
                        {new Date(message.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-2 text-xs text-gray-500 dark:text-gray-400 italic">
                  No messages yet. Send a message to start the conversation!
                </div>
              )}
            </div>
            
            {/* Emoji Grid */}
            <div className="p-3">
              <div className="grid grid-cols-5 gap-1 mb-2">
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
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={handleMessageClick}
              >
                💬 Send Message
              </Button>
            </div>
          </div>
        )}
        
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full h-12 w-12 p-0 text-lg shadow-lg"
          onClick={handleTogglePicker}
          title="Send emoji or message"
        >
          😊
        </Button>
      </div>

      {/* Message Dialog */}
      <Dialog open={showMessageDialog} onOpenChange={setShowMessageDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send a Message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Type a message..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
              maxLength={100}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowMessageDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendMessage}
                disabled={!messageText.trim()}
              >
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>


    </>
  );
}