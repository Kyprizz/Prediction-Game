import React, { useEffect, useRef } from 'react';

interface GameLogProps {
  messages: string[];
}

export default function GameLog({ messages }: GameLogProps) {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  const clearLog = () => {
    // This would need to be handled by parent component
  };

  return (
    <div className="mt-8 bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700">
      <div className="p-4 border-b border-slate-700">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-yellow-500 flex items-center">
            <span className="text-xl mr-2">📜</span>
            Game Log
          </h3>
          <button 
            onClick={clearLog}
            className="text-xs bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
      <div 
        ref={logRef}
        className="p-4 max-h-64 overflow-y-auto space-y-2 bg-slate-900/50"
      >
        {messages.length === 0 ? (
          <div className="text-slate-400 text-center text-sm">Game log will appear here...</div>
        ) : (
          messages.map((message, index) => (
            <div 
              key={index} 
              className="text-sm text-gray-300 font-mono animate-fadeIn"
            >
              {message}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
