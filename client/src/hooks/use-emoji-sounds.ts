import { useCallback } from 'react';

export function useEmojiSounds() {
  const playEmojiSound = useCallback((emoji: string) => {
    // Create audio context for sound generation
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Define frequency mappings for different emojis
    const emojiSounds: Record<string, { frequency: number; duration: number; type: OscillatorType }> = {
      '👍': { frequency: 523, duration: 200, type: 'sine' }, // C5 - positive
      '👎': { frequency: 294, duration: 300, type: 'sine' }, // D4 - negative
      '😂': { frequency: 659, duration: 150, type: 'square' }, // E5 - laughter
      '😮': { frequency: 440, duration: 250, type: 'sine' }, // A4 - surprise
      '😢': { frequency: 349, duration: 400, type: 'sine' }, // F4 - sad
      '😡': { frequency: 220, duration: 300, type: 'sawtooth' }, // A3 - angry
      '🎉': { frequency: 784, duration: 300, type: 'square' }, // G5 - celebration
      '❤️': { frequency: 587, duration: 350, type: 'sine' }, // D5 - love
      '🔥': { frequency: 698, duration: 200, type: 'sawtooth' }, // F5 - fire
      '💯': { frequency: 880, duration: 250, type: 'square' }, // A5 - perfect
    };

    const sound = emojiSounds[emoji] || { frequency: 523, duration: 200, type: 'sine' as OscillatorType };
    
    // Create oscillator and gain nodes
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Configure oscillator
    oscillator.type = sound.type;
    oscillator.frequency.setValueAtTime(sound.frequency, audioContext.currentTime);
    
    // Configure gain (volume envelope)
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration / 1000);
    
    // Connect nodes
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Play sound
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration / 1000);
  }, []);

  return { playEmojiSound };
}