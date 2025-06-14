import { useCallback } from 'react';

export function useEmojiSounds() {
  const playEmojiSound = useCallback((emoji: string) => {
    // Create audio context for sound generation
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Define frequency mappings for different emojis - softer, more pleasant tones
    const emojiSounds: Record<string, { frequency: number; duration: number; type: OscillatorType }> = {
      '👍': { frequency: 523, duration: 150, type: 'sine' }, // C5 - positive
      '👎': { frequency: 330, duration: 200, type: 'sine' }, // E4 - negative
      '😂': { frequency: 659, duration: 120, type: 'sine' }, // E5 - laughter (softer)
      '😮': { frequency: 440, duration: 180, type: 'sine' }, // A4 - surprise
      '😢': { frequency: 349, duration: 250, type: 'sine' }, // F4 - sad
      '😡': { frequency: 277, duration: 200, type: 'sine' }, // C#4 - angry (softer)
      '🎉': { frequency: 784, duration: 200, type: 'sine' }, // G5 - celebration (softer)
      '❤️': { frequency: 587, duration: 250, type: 'sine' }, // D5 - love
      '🔥': { frequency: 622, duration: 150, type: 'sine' }, // D#5 - fire (softer)
      '💯': { frequency: 698, duration: 180, type: 'sine' }, // F5 - perfect (softer)
    };

    const sound = emojiSounds[emoji] || { frequency: 523, duration: 200, type: 'sine' as OscillatorType };
    
    // Create oscillator and gain nodes
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Configure oscillator
    oscillator.type = sound.type;
    oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);
    
    // Configure gain (volume envelope) - much softer
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.08, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + sound.duration / 1000);
    
    // Connect nodes
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Play sound
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration / 1000);
  }, []);

  return { playEmojiSound };
}