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

    // Create a gentle ambient soundscape with multiple harmonic tones
    const tones = [
      { freq: 220, gain: 0.08, type: 'sine' as OscillatorType }, // A3 - base tone
      { freq: 330, gain: 0.06, type: 'sine' as OscillatorType }, // E4 - fifth
      { freq: 440, gain: 0.04, type: 'sine' as OscillatorType }, // A4 - octave
      { freq: 523.25, gain: 0.03, type: 'sine' as OscillatorType }, // C5 - major third
    ];

    tones.forEach(tone => {
      const audioTone = createAmbientTone(tone.freq, tone.gain, tone.type);
      if (audioTone) {
        audioTone.oscillator.start();
        oscillatorsRef.current.push(audioTone.oscillator);
        
        // Add subtle frequency modulation for organic feel
        const lfo = audioContextRef.current!.createOscillator();
        const lfoGain = audioContextRef.current!.createGain();
        lfo.frequency.value = 0.1 + Math.random() * 0.2; // Very slow LFO
        lfo.type = 'sine';
        lfoGain.gain.value = 2; // Small frequency modulation
        
        lfo.connect(lfoGain);
        lfoGain.connect(audioTone.oscillator.frequency);
        lfo.start();
        oscillatorsRef.current.push(lfo);
      }
    });

    setIsPlaying(true);
  }, [isPlaying, initAudioContext, createAmbientTone]);

  const stopBackgroundMusic = useCallback(() => {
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