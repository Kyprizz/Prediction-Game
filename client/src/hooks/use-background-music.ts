import { useCallback, useRef, useState } from 'react';

export function useBackgroundMusic() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const createNote = useCallback((freq: number, duration: number, volume: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) return;

    const osc = audioContextRef.current.createOscillator();
    const gain = audioContextRef.current.createGain();
    const now = audioContextRef.current.currentTime;

    osc.frequency.value = freq;
    osc.type = 'sine';

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.1);

    osc.connect(gain);
    gain.connect(gainNodeRef.current);

    osc.start(now);
    osc.stop(now + duration);
  }, []);

  const playMelody = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    // Happy chord progression: C - G - Am - F
    const chords = [
      [261.63, 329.63, 392.00], // C major
      [196.00, 246.94, 293.66], // G major
      [220.00, 261.63, 329.63], // A minor
      [174.61, 220.00, 261.63], // F major
    ];

    chords.forEach((chord, chordIndex) => {
      const startTime = chordIndex * 2.5;
      chord.forEach(freq => {
        setTimeout(() => {
          createNote(freq, 2.5, 0.02);
          // Add harmony
          createNote(freq * 2, 2.0, 0.01);
        }, startTime * 1000);
      });
    });

    // Schedule melody notes
    const melody = [523.25, 659.25, 783.99, 880.00]; // C5, E5, G5, A5
    melody.forEach((freq, index) => {
      setTimeout(() => {
        createNote(freq, 1.5, 0.015);
      }, (index * 2.5 + 0.5) * 1000);
    });
  }, [createNote, isMuted]);

  const startMusic = useCallback(async () => {
    if (!isMuted && !intervalRef.current) {
      try {
        // Create audio context
        audioContextRef.current = new AudioContext();
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }

        // Create master gain
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 1;
        gainNodeRef.current.connect(audioContextRef.current.destination);

        // Start playing melody
        playMelody();

        // Schedule repeating melody every 10 seconds
        intervalRef.current = setInterval(() => {
          if (!isMuted) {
            playMelody();
          }
        }, 10000);

      } catch (error) {
        console.error('Failed to start music:', error);
      }
    }
  }, [isMuted, playMelody]);

  const stopMusic = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    gainNodeRef.current = null;
  }, []);

  const toggleMute = useCallback(async () => {
    if (isMuted) {
      // Unmute and start music
      setIsMuted(false);
      setTimeout(() => startMusic(), 100);
    } else {
      // Mute and stop music
      setIsMuted(true);
      stopMusic();
    }
  }, [isMuted, startMusic, stopMusic]);

  return {
    isMuted,
    toggleMute,
  };
}