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

      // Create a peaceful, ambient music system
      const createAmbientNote = (freq: number, startTime: number, duration: number, noteVolume: number, waveType: OscillatorType = 'sine') => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        osc.frequency.value = freq;
        osc.type = waveType;
        
        // Low-pass filter for warmth
        filter.type = 'lowpass';
        filter.frequency.value = 2000;
        filter.Q.value = 1;
        
        // Very gentle envelope
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(noteVolume, startTime + 0.5);
        gain.gain.linearRampToValueAtTime(noteVolume * 0.8, startTime + duration - 1);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        
        oscillatorsRef.current.push(osc);
      };
      
      // Peaceful chord progression: Am - F - C - G (relaxing and common)
      const chordProgression = [
        // Am chord (A-C-E)
        { notes: [220.00, 261.63, 329.63], time: 0, duration: 4 },
        // F chord (F-A-C)
        { notes: [174.61, 220.00, 261.63], time: 4, duration: 4 },
        // C chord (C-E-G)
        { notes: [261.63, 329.63, 392.00], time: 8, duration: 4 },
        // G chord (G-B-D)
        { notes: [196.00, 246.94, 293.66], time: 12, duration: 4 },
      ];
      
      const now = audioContext.currentTime;
      
      // Play chord progression
      chordProgression.forEach(chord => {
        chord.notes.forEach((freq, index) => {
          createAmbientNote(freq, now + chord.time, chord.duration, 0.015, 'triangle');
          // Add subtle octave harmonics
          createAmbientNote(freq * 2, now + chord.time + 0.2, chord.duration - 0.4, 0.008, 'sine');
        });
      });
      
      // Add gentle bass notes
      const bassNotes = [110, 87.31, 130.81, 98]; // A2, F2, C3, G2
      bassNotes.forEach((freq, index) => {
        createAmbientNote(freq, now + index * 4, 4, 0.02, 'sine');
      });
      
      // Schedule the next cycle
      const scheduleNextCycle = () => {
        const timer = setTimeout(() => {
          if (isPlaying && audioContextRef.current && gainNodeRef.current) {
            const nextNow = audioContextRef.current.currentTime;
            
            // Play chord progression
            chordProgression.forEach(chord => {
              chord.notes.forEach((freq, index) => {
                createAmbientNote(freq, nextNow + chord.time, chord.duration, 0.015, 'triangle');
                createAmbientNote(freq * 2, nextNow + chord.time + 0.2, chord.duration - 0.4, 0.008, 'sine');
              });
            });
            
            // Add bass notes
            bassNotes.forEach((freq, index) => {
              createAmbientNote(freq, nextNow + index * 4, 4, 0.02, 'sine');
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
      // Smooth volume transition to prevent audio pops
      const now = audioContextRef.current?.currentTime || 0;
      gainNodeRef.current.gain.cancelScheduledValues(now);
      gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, now);
      gainNodeRef.current.gain.linearRampToValueAtTime(newVolume, now + 0.1);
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