import { useCallback } from 'react';

export function useGameSounds() {
  const playSound = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.log('Audio not supported');
    }
  }, []);

  const playCardSound = useCallback(() => {
    playSound(400, 0.1, 'sine');
  }, [playSound]);

  const playTrickWinSound = useCallback(() => {
    playSound(600, 0.2, 'triangle');
    setTimeout(() => playSound(800, 0.2, 'triangle'), 100);
  }, [playSound]);

  const playRoundEndSound = useCallback(() => {
    playSound(300, 0.3, 'square');
    setTimeout(() => playSound(400, 0.3, 'square'), 150);
    setTimeout(() => playSound(500, 0.3, 'square'), 300);
  }, [playSound]);

  const playGameEndSound = useCallback(() => {
    // Victory fanfare
    const notes = [523, 659, 784, 1047]; // C, E, G, C
    notes.forEach((note, index) => {
      setTimeout(() => playSound(note, 0.5, 'triangle'), index * 200);
    });
  }, [playSound]);

  return {
    playCardSound,
    playTrickWinSound,
    playRoundEndSound,
    playGameEndSound
  };
}