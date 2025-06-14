import React, { useState } from 'react';
import { Volume2, VolumeX, Settings, Play } from 'lucide-react';
import { useBackgroundMusic } from '@/hooks/use-background-music';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function MusicControls() {
  const { isPlaying, volume, toggleMusic, setVolume } = useBackgroundMusic();
  const [testPlayed, setTestPlayed] = useState(false);

  const playTestBeep = async () => {
    try {
      const audioContext = new AudioContext();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 440;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.5);
      
      setTestPlayed(true);
      setTimeout(() => setTestPlayed(false), 1000);
    } catch (error) {
      console.error('Audio test failed:', error);
    }
  };

  return (
    <div className="fixed top-4 right-4 flex items-center gap-2 z-50">
      <Button
        variant="outline"
        size="sm"
        onClick={playTestBeep}
        className={`bg-white/80 backdrop-blur-sm border-slate-300 hover:bg-white/90 ${
          testPlayed ? 'bg-green-200' : ''
        }`}
      >
        <Play className="h-4 w-4" />
      </Button>
      
      <Button
        variant="outline"
        size="sm"
        onClick={toggleMusic}
        className="bg-white/80 backdrop-blur-sm border-slate-300 hover:bg-white/90"
      >
        {isPlaying ? (
          <Volume2 className="h-4 w-4" />
        ) : (
          <VolumeX className="h-4 w-4" />
        )}
      </Button>
      
      {isPlaying && (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/80 backdrop-blur-sm border-slate-300 hover:bg-white/90"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48">
            <div className="space-y-2">
              <label className="text-sm font-medium">Volume</label>
              <Slider
                value={[volume * 100]}
                onValueChange={(value) => setVolume(value[0] / 100)}
                max={50}
                min={0}
                step={5}
                className="w-full"
              />
              <div className="text-xs text-slate-600 text-center">
                {Math.round(volume * 100)}%
              </div>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}