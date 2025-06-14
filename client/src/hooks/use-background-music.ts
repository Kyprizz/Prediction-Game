import { useCallback, useEffect, useRef, useState } from 'react';

export function useBackgroundMusic() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.15); // Low volume for background music

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  const createAmbientTone = useCallback((frequency: number, gainValue: number, type: OscillatorType = 'sine') => {
    if (!audioContextRef.current || !gainNodeRef.current) return null;

    const oscillator = audioContextRef.current.createOscillator();
    const gain = audioContextRef.current.createGain();
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    gain.gain.value = gainValue;
    
    oscillator.connect(gain);
    gain.connect(gainNodeRef.current);
    
    return { oscillator, gain };
  }, []);

  const startBackgroundMusic = useCallback(() => {
    if (isPlaying) return;
    
    initAudioContext();
    if (!audioContextRef.current) return;

    // Create a melodic progression with chord changes
    const playMelody = () => {
      // Chord progression: Am - F - C - G (vi - IV - I - V in C major)
      const chordProgression = [
        // Am chord (A minor)
        [{ freq: 220, gain: 0.06 }, { freq: 261.63, gain: 0.04 }, { freq: 329.63, gain: 0.04 }], // A3, C4, E4
        // F chord (F major)
        [{ freq: 174.61, gain: 0.06 }, { freq: 220, gain: 0.04 }, { freq: 261.63, gain: 0.04 }], // F3, A3, C4
        // C chord (C major)
        [{ freq: 130.81, gain: 0.06 }, { freq: 164.81, gain: 0.04 }, { freq: 195.99, gain: 0.04 }], // C3, E3, G3
        // G chord (G major)
        [{ freq: 195.99, gain: 0.06 }, { freq: 246.94, gain: 0.04 }, { freq: 293.66, gain: 0.04 }], // G3, B3, D4
      ];

      // Simple melody notes over the chords
      const melodyNotes = [
        440,     // A4 over Am
        523.25,  // C5 over F
        493.88,  // B4 over C
        523.25,  // C5 over G
      ];

      let chordIndex = 0;
      
      const playNextChord = () => {
        if (!audioContextRef.current || !isPlaying) return;

        // Stop previous chord
        oscillatorsRef.current.forEach(osc => {
          try {
            osc.stop();
          } catch (e) {
            // Already stopped
          }
        });
        oscillatorsRef.current = [];

        const currentChord = chordProgression[chordIndex];
        const melodyNote = melodyNotes[chordIndex];

        // Play chord tones
        currentChord.forEach(note => {
          const audioTone = createAmbientTone(note.freq, note.gain, 'sine');
          if (audioTone) {
            audioTone.oscillator.start();
            oscillatorsRef.current.push(audioTone.oscillator);
          }
        });

        // Play melody note with a softer timbre
        const melodyTone = createAmbientTone(melodyNote, 0.03, 'triangle');
        if (melodyTone) {
          // Add envelope for melody note
          melodyTone.gain.gain.setValueAtTime(0, audioContextRef.current.currentTime);
          melodyTone.gain.gain.linearRampToValueAtTime(0.03, audioContextRef.current.currentTime + 0.1);
          melodyTone.gain.gain.linearRampToValueAtTime(0.01, audioContextRef.current.currentTime + 3.5);
          
          melodyTone.oscillator.start();
          oscillatorsRef.current.push(melodyTone.oscillator);
        }

        chordIndex = (chordIndex + 1) % chordProgression.length;
      };

      // Start the first chord immediately
      playNextChord();
      
      // Set up chord progression timing (4 seconds per chord)
      const chordTimer = setInterval(() => {
        if (!isPlaying) {
          clearInterval(chordTimer);
          return;
        }
        playNextChord();
      }, 4000);

      // Store timer reference for cleanup
      (oscillatorsRef.current as any).chordTimer = chordTimer;
    };

    playMelody();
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