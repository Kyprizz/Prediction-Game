import { useCallback, useEffect, useRef, useState } from 'react';

export function useBackgroundMusic() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.15); // Low volume for background music

  const initAudioContext = useCallback(async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);
      gainNodeRef.current.gain.value = volume;
    }
    
    // Resume audio context if it's suspended (required by browsers)
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
  }, [volume]);

  const createAmbientTone = useCallback((frequency: number, gainValue: number, type: OscillatorType = 'sine') => {
    if (!audioContextRef.current || !gainNodeRef.current) return null;

    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gain = audioContextRef.current.createGain();
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      gain.gain.value = gainValue;
      
      oscillator.connect(gain);
      gain.connect(gainNodeRef.current);
      
      return { oscillator, gain };
    } catch (error) {
      return null;
    }
  }, []);

  const startBackgroundMusic = useCallback(async () => {
    console.log('Starting background music...', isPlaying);
    if (isPlaying) return;
    
    try {
      // Create a fresh audio context like the working test beep
      const audioContext = new AudioContext();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      console.log('Audio context state:', audioContext.state);
      
      // Clear any existing oscillators
      oscillatorsRef.current.forEach(osc => {
        try { osc.stop(); } catch (e) {}
      });
      oscillatorsRef.current = [];
      
      // Store the audio context
      audioContextRef.current = audioContext;
      
      // Create master gain node for volume control
      const masterGain = audioContext.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(audioContext.destination);
      gainNodeRef.current = masterGain;

      // Create a gentle, melodic background music
      const createMelodyNote = (freq: number, startTime: number, duration: number, noteVolume: number) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.frequency.value = freq;
        osc.type = 'sine';
        
        // Gentle envelope for smooth note transitions
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(noteVolume, startTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.1);
        
        osc.connect(gain);
        gain.connect(masterGain); // Connect to master gain instead of destination
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        
        oscillatorsRef.current.push(osc);
      };
      
      // Gentle melody: C Major scale with harmonies
      const melody = [
        { freq: 261.63, time: 0 },    // C4
        { freq: 293.66, time: 2 },    // D4
        { freq: 329.63, time: 4 },    // E4
        { freq: 349.23, time: 6 },    // F4
        { freq: 392.00, time: 8 },    // G4
        { freq: 440.00, time: 10 },   // A4
        { freq: 493.88, time: 12 },   // B4
        { freq: 523.25, time: 14 },   // C5
      ];
      
      const now = audioContext.currentTime;
      
      // Play melody notes with fixed volume (master gain controls overall volume)
      melody.forEach(note => {
        createMelodyNote(note.freq, now + note.time, 3, 0.1);
        // Add gentle harmony (third above)
        createMelodyNote(note.freq * 1.25, now + note.time + 0.5, 2.5, 0.07);
      });
      
      // Store the cycle timer so we can clear it
      const scheduleNextCycle = () => {
        const timer = setTimeout(() => {
          if (isPlaying && audioContextRef.current) {
            const nextNow = audioContextRef.current.currentTime;
            melody.forEach(note => {
              createMelodyNote(note.freq, nextNow + note.time, 3, 0.1);
              createMelodyNote(note.freq * 1.25, nextNow + note.time + 0.5, 2.5, 0.07);
            });
            scheduleNextCycle();
          }
        }, 16000); // Repeat every 16 seconds
        
        // Store timer reference for cleanup
        (audioContextRef.current as any).cycleTimer = timer;
      };
      
      scheduleNextCycle();
      
      setIsPlaying(true);
      console.log('Background music started successfully');
      
    } catch (error) {
      console.error('Failed to start background music:', error);
    }
  }, [isPlaying]);

  const stopBackgroundMusic = useCallback(() => {
    // Clear cycle timer
    if (audioContextRef.current && (audioContextRef.current as any).cycleTimer) {
      clearTimeout((audioContextRef.current as any).cycleTimer);
      (audioContextRef.current as any).cycleTimer = null;
    }
    
    // Stop all oscillators
    oscillatorsRef.current.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    oscillatorsRef.current = [];
    
    // Close audio context to prevent any lingering sounds
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    // Clear gain node reference
    gainNodeRef.current = null;
    
    setIsPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    if (isPlaying) {
      stopBackgroundMusic();
    } else {
      startBackgroundMusic();
    }
  }, [isPlaying, startBackgroundMusic, stopBackgroundMusic]);

  const setMusicVolume = useCallback((newVolume: number) => {
    setVolume(newVolume);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopBackgroundMusic();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopBackgroundMusic]);

  return {
    isPlaying,
    volume,
    startMusic: startBackgroundMusic,
    stopMusic: stopBackgroundMusic,
    toggleMusic,
    setVolume: setMusicVolume,
  };
}