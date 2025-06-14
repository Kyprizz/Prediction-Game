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
      
      // Energetic chord progression: C - G - Am - F (pop progression, very uplifting)
      const chordProgression = [
        // C chord (C-E-G) - bright and strong
        { notes: [261.63, 329.63, 392.00], time: 0, duration: 2.5 },
        // G chord (G-B-D) - powerful, driving
        { notes: [196.00, 246.94, 293.66], time: 2.5, duration: 2.5 },
        // Am chord (A-C-E) - emotional depth
        { notes: [220.00, 261.63, 329.63], time: 5, duration: 2.5 },
        // F chord (F-A-C) - warm resolution
        { notes: [174.61, 220.00, 261.63], time: 7.5, duration: 2.5 },
      ];
      
      const now = audioContext.currentTime;
      
      // Play energetic chord progression
      chordProgression.forEach(chord => {
        chord.notes.forEach((freq, index) => {
          createAmbientNote(freq, now + chord.time, chord.duration, 0.025, 'triangle');
          // Add brighter octave harmonics for energy
          createAmbientNote(freq * 2, now + chord.time + 0.05, chord.duration - 0.1, 0.015, 'sine');
          // Add fifth harmonics for richness
          createAmbientNote(freq * 1.5, now + chord.time + 0.1, chord.duration - 0.2, 0.01, 'sine');
        });
      });
      
      // Add rhythmic bass notes with more punch
      const bassNotes = [130.81, 98, 110, 87.31]; // C2, G1, A1, F1
      bassNotes.forEach((freq, index) => {
        createAmbientNote(freq, now + index * 2.5, 2.5, 0.03, 'sine');
        // Add bass octave for more power
        createAmbientNote(freq * 2, now + index * 2.5 + 0.1, 2.3, 0.015, 'triangle');
      });
      
      // Add energetic melody line with shorter, punchier notes
      const melodyNotes = [
        { freq: 523.25, time: 0.2, duration: 0.8 }, // C5
        { freq: 659.25, time: 1, duration: 0.8 },   // E5
        { freq: 783.99, time: 1.8, duration: 0.6 }, // G5
        { freq: 783.99, time: 2.7, duration: 0.8 }, // G5
        { freq: 987.77, time: 3.5, duration: 0.6 }, // B5
        { freq: 880.00, time: 4.2, duration: 0.8 }, // A5
        { freq: 659.25, time: 5.2, duration: 0.8 }, // E5
        { freq: 523.25, time: 6, duration: 0.6 },   // C5
        { freq: 698.46, time: 6.8, duration: 0.8 }, // F5
        { freq: 523.25, time: 7.7, duration: 1.3 }, // C5 (sustained)
      ];
      
      melodyNotes.forEach(note => {
        createAmbientNote(note.freq, now + note.time, note.duration, 0.012, 'sine');
      });
      
      // Add rhythmic arpeggios for extra energy
      const arpeggioNotes = [
        { freq: 261.63, time: 0, duration: 0.3 },   // C4
        { freq: 329.63, time: 0.3, duration: 0.3 }, // E4
        { freq: 392.00, time: 0.6, duration: 0.3 }, // G4
        { freq: 196.00, time: 2.5, duration: 0.3 }, // G3
        { freq: 246.94, time: 2.8, duration: 0.3 }, // B3
        { freq: 293.66, time: 3.1, duration: 0.3 }, // D4
      ];
      
      arpeggioNotes.forEach(note => {
        createAmbientNote(note.freq, now + note.time, note.duration, 0.008, 'triangle');
      });
      
      // Schedule the next cycle with backup system
      const scheduleNextCycle = () => {
        const timer = setTimeout(() => {
          if (isPlaying && audioContextRef.current && gainNodeRef.current) {
            console.log('Playing next music cycle...');
            const nextNow = audioContextRef.current.currentTime;
            
            // Play energetic chord progression
            chordProgression.forEach(chord => {
              chord.notes.forEach((freq, index) => {
                createAmbientNote(freq, nextNow + chord.time, chord.duration, 0.025, 'triangle');
                // Add brighter octave harmonics for energy
                createAmbientNote(freq * 2, nextNow + chord.time + 0.05, chord.duration - 0.1, 0.015, 'sine');
                // Add fifth harmonics for richness
                createAmbientNote(freq * 1.5, nextNow + chord.time + 0.1, chord.duration - 0.2, 0.01, 'sine');
              });
            });
            
            // Add rhythmic bass notes with more punch
            bassNotes.forEach((freq, index) => {
              createAmbientNote(freq, nextNow + index * 2.5, 2.5, 0.03, 'sine');
              // Add bass octave for more power
              createAmbientNote(freq * 2, nextNow + index * 2.5 + 0.1, 2.3, 0.015, 'triangle');
            });
            
            // Add energetic melody line
            melodyNotes.forEach(note => {
              createAmbientNote(note.freq, nextNow + note.time, note.duration, 0.012, 'sine');
            });
            
            // Add rhythmic arpeggios for extra energy
            arpeggioNotes.forEach(note => {
              createAmbientNote(note.freq, nextNow + note.time, note.duration, 0.008, 'triangle');
            });
            
            scheduleNextCycle();
          } else {
            console.warn('Music cycle stopped - attempting restart...');
            if (isPlaying) {
              // Restart music if it should be playing but cycle stopped
              setTimeout(() => {
                if (isPlaying) {
                  console.log('Restarting background music...');
                  startBackgroundMusic();
                }
              }, 1000);
            }
          }
        }, 10000); // Repeat every 10 seconds to match progression
        
        // Store timer reference for cleanup
        (audioContextRef.current as any).cycleTimer = timer;
        
        // Add backup timer to ensure continuous playback
        const backupTimer = setTimeout(() => {
          if (isPlaying && audioContextRef.current) {
            console.log('Backup timer triggered - ensuring music continues...');
            scheduleNextCycle();
          }
        }, 11000);
        (audioContextRef.current as any).backupTimer = backupTimer;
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
    
    // Clear backup timer
    if (audioContextRef.current && (audioContextRef.current as any).backupTimer) {
      clearTimeout((audioContextRef.current as any).backupTimer);
      (audioContextRef.current as any).backupTimer = null;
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
    console.log('Background music stopped and cleaned up');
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