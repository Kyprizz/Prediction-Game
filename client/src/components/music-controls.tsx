import React from 'react';
import { Volume2, VolumeX, Settings } from 'lucide-react';
import { useBackgroundMusic } from '@/hooks/use-background-music';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function MusicControls() {
  const { isPlaying, volume, toggleMusic, setVolume } = useBackgroundMusic();

  return (
    <div className="fixed top-4 right-4 flex items-center gap-2 z-50">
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