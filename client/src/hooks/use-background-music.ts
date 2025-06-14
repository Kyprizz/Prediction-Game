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

      // Create main tone
      const osc1 = audioContext.createOscillator();
      const gain1 = audioContext.createGain();
      
      osc1.frequency.value = 440; // A4
      osc1.type = 'sine';
      gain1.gain.value = 0.1;
      
      osc1.connect(gain1);
      gain1.connect(audioContext.destination);
      
      osc1.start();
      oscillatorsRef.current.push(osc1);
      
      // Create harmony tone
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      
      osc2.frequency.value = 523.25; // C5
      osc2.type = 'triangle';
      gain2.gain.value = 0.07;
      
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      
      osc2.start();
      oscillatorsRef.current.push(osc2);
      
      setIsPlaying(true);
      console.log('Background music started successfully');
      
    } catch (error) {
      console.error('Failed to start background music:', error);
    }
  }, [isPlaying]);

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