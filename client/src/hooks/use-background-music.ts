import { useCallback, useRef, useState } from 'react';

export function useBackgroundMusic() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const createNote = useCallback((freq: number, duration: number, volume: number) => {
    if (!audioContextRef.current || !gainNodeRef.current) {
      console.log('Audio context or gain node not available');
      return;
    }

    console.log(`Creating note: ${freq}Hz, duration: ${duration}s, volume: ${volume}`);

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
    console.log('playMelody called, audioContext:', !!audioContextRef.current, 'gainNode:', !!gainNodeRef.current);
    if (!audioContextRef.current) return;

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
          createNote(freq, 2.5, 0.1); // Much louder
          // Add harmony
          createNote(freq * 2, 2.0, 0.05); // Much louder
        }, startTime * 1000);
      });
    });

    // Schedule melody notes
    const melody = [523.25, 659.25, 783.99, 880.00]; // C5, E5, G5, A5
    melody.forEach((freq, index) => {
      setTimeout(() => {
        createNote(freq, 1.5, 0.08); // Much louder
      }, (index * 2.5 + 0.5) * 1000);
    });
  }, [createNote, isMuted]);

  const startMusic = useCallback(async () => {
    console.log('startMusic called, isMuted:', isMuted, 'intervalRef exists:', !!intervalRef.current);
    if (!intervalRef.current) {
      try {
        console.log('Starting music system...');
        
        // Create audio context
        audioContextRef.current = new AudioContext();
        console.log('Audio context state:', audioContextRef.current.state);
        
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
          console.log('Audio context resumed, new state:', audioContextRef.current.state);
        }

        // Create master gain
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 1;
        gainNodeRef.current.connect(audioContextRef.current.destination);
        console.log('Master gain created and connected');

        // Test with a loud, simple beep first
        const testOsc = audioContextRef.current.createOscillator();
        const testGain = audioContextRef.current.createGain();
        testOsc.frequency.value = 440;
        testOsc.type = 'sine';
        testGain.gain.value = 0.3; // Much louder for testing
        
        testOsc.connect(testGain);
        testGain.connect(audioContextRef.current.destination); // Direct connection
        testOsc.start();
        testOsc.stop(audioContextRef.current.currentTime + 1);
        console.log('Loud test beep played directly to destination');

        // Start playing melody after test beep
        setTimeout(() => {
          playMelody();
        }, 1000);

        // Schedule repeating melody every 10 seconds
        intervalRef.current = setInterval(() => {
          if (!isMuted) {
            console.log('Playing scheduled melody...');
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
    console.log('Toggle mute clicked, current state:', isMuted ? 'muted' : 'unmuted');
    
    if (isMuted) {
      // Unmute and start music directly
      console.log('Unmuting and starting music...');
      setIsMuted(false);
      
      // Start music directly without relying on state
      try {
        console.log('Creating audio context directly...');
        
        // Create audio context
        audioContextRef.current = new AudioContext();
        console.log('Audio context state:', audioContextRef.current.state);
        
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
          console.log('Audio context resumed, new state:', audioContextRef.current.state);
        }

        // Create master gain
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 1;
        gainNodeRef.current.connect(audioContextRef.current.destination);
        console.log('Master gain created and connected');

        // Test with a loud, simple beep first
        const testOsc = audioContextRef.current.createOscillator();
        const testGain = audioContextRef.current.createGain();
        testOsc.frequency.value = 440;
        testOsc.type = 'sine';
        testGain.gain.value = 0.3; // Much louder for testing
        
        testOsc.connect(testGain);
        testGain.connect(audioContextRef.current.destination); // Direct connection
        testOsc.start();
        testOsc.stop(audioContextRef.current.currentTime + 1);
        console.log('Loud test beep played directly to destination');

        // Start simple melody immediately after test beep
        setTimeout(() => {
          console.log('Starting simple melody...');
          
          // Create simple repeating notes directly
          const playSimpleNote = (freq: number, startDelay: number) => {
            setTimeout(() => {
              if (audioContextRef.current && gainNodeRef.current) {
                const osc = audioContextRef.current.createOscillator();
                const gain = audioContextRef.current.createGain();
                
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.value = 0.15;
                
                osc.connect(gain);
                gain.connect(audioContextRef.current.destination);
                
                osc.start();
                osc.stop(audioContextRef.current.currentTime + 1);
                console.log(`Playing note: ${freq}Hz`);
              }
            }, startDelay);
          };
          
          // Play simple C major chord progression
          playSimpleNote(261.63, 0);    // C
          playSimpleNote(329.63, 500);  // E
          playSimpleNote(392.00, 1000); // G
          playSimpleNote(523.25, 1500); // C high
          
        }, 1500);

        // Schedule repeating melody every 10 seconds
        intervalRef.current = setInterval(() => {
          if (!isMuted && audioContextRef.current) {
            console.log('Playing scheduled melody...');
            playMelody();
          }
        }, 10000);

      } catch (error) {
        console.error('Failed to start music:', error);
      }
    } else {
      // Mute and stop music
      console.log('Muting and stopping music...');
      setIsMuted(true);
      stopMusic();
    }
  }, [isMuted, stopMusic, playMelody]);

  return {
    isMuted,
    toggleMute,
  };
}