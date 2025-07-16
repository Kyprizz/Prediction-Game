import { Wifi, WifiOff, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConnectionStatusProps {
  isConnected: boolean;
  isReconnecting: boolean;
}

export default function ConnectionStatus({ isConnected, isReconnecting }: ConnectionStatusProps) {
  if (isConnected && !isReconnecting) {
    return (
      <div className="fixed top-4 left-4 flex items-center gap-2 bg-green-500/90 text-white px-3 py-1 rounded-full text-sm z-50">
        <Wifi className="h-4 w-4" />
        <span>Online</span>
      </div>
    );
  }

  if (isReconnecting) {
    return (
      <div className="fixed top-4 left-4 flex items-center gap-2 bg-yellow-500/90 text-white px-3 py-1 rounded-full text-sm z-50 animate-pulse">
        <RotateCw className="h-4 w-4 animate-spin" />
        <span>Reconnecting...</span>
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-4 flex items-center gap-2 bg-red-500/90 text-white px-3 py-1 rounded-full text-sm z-50 animate-pulse">
      <WifiOff className="h-4 w-4" />
      <span>Offline - Reconnecting soon...</span>
    </div>
  );
}