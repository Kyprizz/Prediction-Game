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
    if (!audioContextRef.current || !gainNodeRef.current) {
      console.error('Audio context or gain node not available');
      return null;
    }

    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gain = audioContextRef.current.createGain();
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      gain.gain.value = gainValue;
      
      oscillator.connect(gain);
      gain.connect(gainNodeRef.current);
      
      console.log(`Created tone: ${frequency}Hz at ${gainValue} volume`);
      return { oscillator, gain };
    } catch (error) {
      console.error('Error creating audio tone:', error);
      return null;
    }
  }, []);

  const startBackgroundMusic = useCallback(async () => {
    if (isPlaying) return;
    
    console.log('Starting background music...');
    await initAudioContext();
    if (!audioContextRef.current) {
      console.error('Failed to create audio context');
      return;
    }
    
    console.log('Audio context state:', audioContextRef.current.state);

    // Full melodic background music with chord progressions
    const playMelodic = () => {
      // Beautiful chord progression: C - Am - F - G (I - vi - IV - V in C major)
      const chordProgression = [
        // C major chord
        [{ freq: 130.81, gain: 0.12 }, { freq: 164.81, gain: 0.1 }, { freq: 195.99, gain: 0.08 }], // C3, E3, G3
        // A minor chord
        [{ freq: 110, gain: 0.12 }, { freq: 130.81, gain: 0.1 }, { freq: 164.81, gain: 0.08 }], // A2, C3, E3
        // F major chord
        [{ freq: 87.31, gain: 0.12 }, { freq: 110, gain: 0.1 }, { freq: 130.81, gain: 0.08 }], // F2, A2, C3
        // G major chord
        [{ freq: 97.99, gain: 0.12 }, { freq: 123.47, gain: 0.1 }, { freq: 146.83, gain: 0.08 }], // G2, B2, D3
      ];

      // Melodic line that flows over the chords
      const melodySequence = [
        [{ freq: 523.25, gain: 0.08 }, { freq: 493.88, gain: 0.06 }], // C5, B4 over C major
        [{ freq: 440, gain: 0.08 }, { freq: 523.25, gain: 0.06 }], // A4, C5 over A minor
        [{ freq: 349.23, gain: 0.08 }, { freq: 440, gain: 0.06 }], // F4, A4 over F major
        [{ freq: 392, gain: 0.08 }, { freq: 493.88, gain: 0.06 }], // G4, B4 over G major
      ];

      let chordIndex = 0;
      let currentOscillators: OscillatorNode[] = [];
      
      const playNextSection = () => {
        if (!audioContextRef.current || !isPlaying) return;

        // Stop previous oscillators
        currentOscillators.forEach(osc => {
          try {
            osc.stop();
          } catch (e) {
            // Already stopped
          }
        });
        currentOscillators = [];

        const currentChord = chordProgression[chordIndex];
        const currentMelody = melodySequence[chordIndex];

        // Play chord (bass and harmony)
        currentChord.forEach((note, index) => {
          const chordTone = createAmbientTone(note.freq, note.gain, 'sine');
          if (chordTone) {
            // Add subtle vibrato to chord tones
            const lfo = audioContextRef.current!.createOscillator();
            const lfoGain = audioContextRef.current!.createGain();
            lfo.frequency.value = 2 + Math.random() * 1; // 2-3 Hz vibrato
            lfo.type = 'sine';
            lfoGain.gain.value = 1;
            
            lfo.connect(lfoGain);
            lfoGain.connect(chordTone.oscillator.frequency);
            
            chordTone.oscillator.start();
            lfo.start();
            
            currentOscillators.push(chordTone.oscillator, lfo);
          }
        });

        // Play melody notes with staggered timing
        currentMelody.forEach((note, index) => {
          setTimeout(() => {
            if (!audioContextRef.current || !isPlaying) return;
            
            const melodyTone = createAmbientTone(note.freq, note.gain, 'triangle');
            if (melodyTone) {
              // Add envelope for natural attack/decay
              const now = audioContextRef.current.currentTime;
              melodyTone.gain.gain.setValueAtTime(0, now);
              melodyTone.gain.gain.linearRampToValueAtTime(note.gain, now + 0.1);
              melodyTone.gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
              
              melodyTone.oscillator.start();
              melodyTone.oscillator.stop(now + 2);
              
              currentOscillators.push(melodyTone.oscillator);
            }
          }, index * 1000); // Stagger melody notes by 1 second
        });

        chordIndex = (chordIndex + 1) % chordProgression.length;
      };

      // Start immediately
      playNextSection();
      
      // Continue with 3-second chord changes
      const progressionTimer = setInterval(() => {
        if (!isPlaying) {
          clearInterval(progressionTimer);
          currentOscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
          return;
        }
        playNextSection();
      }, 3000);

      // Store references for cleanup
      oscillatorsRef.current = currentOscillators;
      (oscillatorsRef.current as any).progressionTimer = progressionTimer;
    };

    console.log('Starting melodic background music...');
    playMelodic();
    setIsPlaying(true);
  }, [isPlaying, initAudioContext, createAmbientTone]);

  const stopBackgroundMusic = useCallback(() => {
    // Clear progression timer if it exists
    if ((oscillatorsRef.current as any).progressionTimer) {
      clearInterval((oscillatorsRef.current as any).progressionTimer);
      (oscillatorsRef.current as any).progressionTimer = null;
    }
    
    oscillatorsRef.current.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    oscillatorsRef.current = [];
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