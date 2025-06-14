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
    if (isPlaying) return;
    
    await initAudioContext();
    if (!audioContextRef.current) return;

    // Simple, reliable melodic background music
    const melodicNotes = [
      261.63, // C4
      293.66, // D4
      329.63, // E4
      349.23, // F4
      392.00, // G4
      440.00, // A4
      493.88, // B4
      523.25, // C5
    ];

    let noteIndex = 0;
    
    const playNextNote = () => {
      if (!audioContextRef.current || !isPlaying) return;

      const frequency = melodicNotes[noteIndex];
      const tone = createAmbientTone(frequency, 0.15, 'triangle');
      
      if (tone) {
        // Add gentle envelope
        const now = audioContextRef.current.currentTime;
        tone.gain.gain.setValueAtTime(0, now);
        tone.gain.gain.linearRampToValueAtTime(0.15, now + 0.2);
        tone.gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        
        tone.oscillator.start();
        tone.oscillator.stop(now + 2);
        
        oscillatorsRef.current.push(tone.oscillator);
      }

      // Add harmony note (third above)
      const harmonyFreq = melodicNotes[(noteIndex + 2) % melodicNotes.length];
      const harmony = createAmbientTone(harmonyFreq, 0.08, 'sine');
      
      if (harmony) {
        const now = audioContextRef.current.currentTime;
        harmony.gain.gain.setValueAtTime(0, now);
        harmony.gain.gain.linearRampToValueAtTime(0.08, now + 0.3);
        harmony.gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        
        harmony.oscillator.start();
        harmony.oscillator.stop(now + 1.8);
        
        oscillatorsRef.current.push(harmony.oscillator);
      }

      noteIndex = (noteIndex + 1) % melodicNotes.length;
    };

    // Start first note
    playNextNote();
    
    // Continue playing notes every 2 seconds
    const noteTimer = setInterval(() => {
      if (!isPlaying) {
        clearInterval(noteTimer);
        return;
      }
      playNextNote();
    }, 2000);

    (oscillatorsRef.current as any).noteTimer = noteTimer;
    setIsPlaying(true);
  }, [isPlaying, initAudioContext, createAmbientTone]);

  const stopBackgroundMusic = useCallback(() => {
    // Clear note timer if it exists
    if ((oscillatorsRef.current as any).noteTimer) {
      clearInterval((oscillatorsRef.current as any).noteTimer);
      (oscillatorsRef.current as any).noteTimer = null;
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