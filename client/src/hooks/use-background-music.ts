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
      
      // Happy chord progression: C - Am - F - G (uplifting and bright)
      const chordProgression = [
        // C chord (C-E-G) - bright and happy
        { notes: [261.63, 329.63, 392.00], time: 0, duration: 3 },
        // Am chord (A-C-E) - gentle contrast
        { notes: [220.00, 261.63, 329.63], time: 3, duration: 3 },
        // F chord (F-A-C) - warm
        { notes: [174.61, 220.00, 261.63], time: 6, duration: 3 },
        // G chord (G-B-D) - resolution, leading back to C
        { notes: [196.00, 246.94, 293.66], time: 9, duration: 3 },
      ];
      
      const now = audioContext.currentTime;
      
      // Play chord progression with more energy
      chordProgression.forEach(chord => {
        chord.notes.forEach((freq, index) => {
          createAmbientNote(freq, now + chord.time, chord.duration, 0.02, 'triangle');
          // Add brighter octave harmonics for energy
          createAmbientNote(freq * 2, now + chord.time + 0.1, chord.duration - 0.2, 0.012, 'sine');
          // Add fifth harmonics for richness
          createAmbientNote(freq * 1.5, now + chord.time + 0.3, chord.duration - 0.6, 0.008, 'sine');
        });
      });
      
      // Add rhythmic bass notes (happier progression)
      const bassNotes = [130.81, 110, 87.31, 98]; // C2, A1, F1, G1
      bassNotes.forEach((freq, index) => {
        createAmbientNote(freq, now + index * 3, 3, 0.025, 'sine');
      });
      
      // Add gentle melody line for more energy
      const melodyNotes = [
        { freq: 523.25, time: 0.5, duration: 1.5 }, // C5
        { freq: 587.33, time: 2, duration: 1 },     // D5
        { freq: 659.25, time: 3.5, duration: 1.5 }, // E5
        { freq: 698.46, time: 5, duration: 1 },     // F5
        { freq: 783.99, time: 6.5, duration: 1.5 }, // G5
        { freq: 880.00, time: 8, duration: 1 },     // A5
        { freq: 987.77, time: 9.5, duration: 1.5 }, // B5
        { freq: 1046.50, time: 11, duration: 1 },   // C6
      ];
      
      melodyNotes.forEach(note => {
        createAmbientNote(note.freq, now + note.time, note.duration, 0.008, 'sine');
      });
      
      // Schedule the next cycle
      const scheduleNextCycle = () => {
        const timer = setTimeout(() => {
          if (isPlaying && audioContextRef.current && gainNodeRef.current) {
            const nextNow = audioContextRef.current.currentTime;
            
            // Play chord progression with more energy
            chordProgression.forEach(chord => {
              chord.notes.forEach((freq, index) => {
                createAmbientNote(freq, nextNow + chord.time, chord.duration, 0.02, 'triangle');
                // Add brighter octave harmonics for energy
                createAmbientNote(freq * 2, nextNow + chord.time + 0.1, chord.duration - 0.2, 0.012, 'sine');
                // Add fifth harmonics for richness
                createAmbientNote(freq * 1.5, nextNow + chord.time + 0.3, chord.duration - 0.6, 0.008, 'sine');
              });
            });
            
            // Add rhythmic bass notes
            bassNotes.forEach((freq, index) => {
              createAmbientNote(freq, nextNow + index * 3, 3, 0.025, 'sine');
            });
            
            // Add gentle melody line for more energy
            melodyNotes.forEach(note => {
              createAmbientNote(note.freq, nextNow + note.time, note.duration, 0.008, 'sine');
            });
            
            scheduleNextCycle();
          }
        }, 12000); // Repeat every 12 seconds to match progression
        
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