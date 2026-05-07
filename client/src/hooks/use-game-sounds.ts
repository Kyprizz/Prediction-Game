import { useCallback } from 'react';

export function useGameSounds() {
  const playSound = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.3) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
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
    // Grand victory fanfare — ascending arpeggio then triumphant chord
    const fanfare = [
      { note: 392, delay: 0,    dur: 0.25 },   // G4
      { note: 523, delay: 200,  dur: 0.25 },   // C5
      { note: 659, delay: 400,  dur: 0.25 },   // E5
      { note: 784, delay: 600,  dur: 0.25 },   // G5
      { note: 1047, delay: 800, dur: 0.5  },   // C6 (peak)
      // short pause then resolution chord
      { note: 784,  delay: 1200, dur: 0.6 },
      { note: 988,  delay: 1220, dur: 0.6 },
      { note: 1175, delay: 1240, dur: 0.6 },
      // final long note
      { note: 1047, delay: 1900, dur: 1.0 },
    ];
    fanfare.forEach(({ note, delay, dur }) => {
      setTimeout(() => playSound(note, dur, 'triangle', 0.25), delay);
    });
  }, [playSound]);

  return {
    playCardSound,
    playTrickWinSound,
    playRoundEndSound,
    playGameEndSound
  };
}
