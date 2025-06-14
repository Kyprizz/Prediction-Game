import React from 'react';
import { Volume2, VolumeX, Settings } from 'lucide-react';
import { useBackgroundMusic } from '@/hooks/use-background-music';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function MusicControls() {
  const { isMuted, toggleMute } = useBackgroundMusic();

  return (
    <div className="fixed top-4 right-4 flex items-center gap-2 z-50">
      <Button
        variant="outline"
        size="sm"
        onClick={toggleMute}
        className="bg-white/80 backdrop-blur-sm border-slate-300 hover:bg-white/90"
        title={isMuted ? "Unmute background music" : "Mute background music"}
      >
        {isMuted ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}