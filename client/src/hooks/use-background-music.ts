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

    // Start with a simple test tone that's easy to hear
    console.log('Creating test tone...');
    const testTone = createAmbientTone(440, 0.2, 'sine'); // A4 at higher volume
    if (testTone) {
      console.log('Starting test tone at 440Hz');
      testTone.oscillator.start();
      oscillatorsRef.current.push(testTone.oscillator);
      
      // Play for 2 seconds then switch to melody
      setTimeout(() => {
        console.log('Stopping test tone, starting melody...');
        testTone.oscillator.stop();
        
        // Now start the actual melody
        const playSimpleMelody = () => {
          // Simple melody with higher volume to ensure it's audible
          const notes = [
            { freq: 261.63, duration: 1000 }, // C4
            { freq: 293.66, duration: 1000 }, // D4
            { freq: 329.63, duration: 1000 }, // E4
            { freq: 349.23, duration: 1000 }, // F4
          ];
          
          let noteIndex = 0;
          
          const playNextNote = () => {
            if (!audioContextRef.current || !isPlaying) return;
            
            const note = notes[noteIndex];
            const noteTone = createAmbientTone(note.freq, 0.15, 'sine');
            if (noteTone) {
              console.log(`Playing note: ${note.freq}Hz`);
              noteTone.oscillator.start();
              
              setTimeout(() => {
                noteTone.oscillator.stop();
                noteIndex = (noteIndex + 1) % notes.length;
                setTimeout(playNextNote, 200); // Small gap between notes
              }, note.duration);
            }
          };
          
          playNextNote();
        };
        
        playSimpleMelody();
      }, 2000);
    } else {
      console.error('Failed to create test tone');
    }
    setIsPlaying(true);
  }, [isPlaying, initAudioContext, createAmbientTone]);

  const stopBackgroundMusic = useCallback(() => {
    // Clear chord timer if it exists
    if ((oscillatorsRef.current as any).chordTimer) {
      clearInterval((oscillatorsRef.current as any).chordTimer);
      (oscillatorsRef.current as any).chordTimer = null;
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