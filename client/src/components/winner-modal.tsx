import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Player } from '@shared/schema';

interface WinnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  winner: Player;
  finalScores: Player[];
  onPlayAgain: () => void;
}

const MEDAL = ['🥇', '🥈', '🥉'];

const RANK_STYLES = [
  'bg-gradient-to-r from-yellow-400/30 to-yellow-600/30 border-2 border-yellow-400 shadow-yellow-400/40 shadow-lg',
  'bg-gradient-to-r from-slate-300/20 to-slate-500/20 border-2 border-slate-300 shadow-slate-300/30 shadow-md',
  'bg-gradient-to-r from-amber-700/20 to-amber-900/20 border-2 border-amber-600 shadow-amber-600/30 shadow-md',
];

function Confetti() {
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98FB98'];
  const pieces = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      left: `${(i * 1.7) % 100}%`,
      delay: `${(i * 0.05) % 3}s`,
      duration: `${2 + (i * 0.08) % 3}s`,
      size: `${6 + (i * 0.23) % 10}px`,
      rotation: `${(i * 37) % 360}deg`,
      circle: i % 2 === 0,
    }))
  , []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: p.left,
            top: '-20px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.circle ? '50%' : '2px',
            animationName: 'confettiFall',
            animationDuration: p.duration,
            animationDelay: p.delay,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
            transform: `rotate(${p.rotation})`,
          }}
        />
      ))}
    </div>
  );
}

export default function WinnerModal({
  isOpen,
  winner,
  finalScores,
  onPlayAgain,
}: WinnerModalProps) {
  const [visibleRows, setVisibleRows] = useState<number[]>([]);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setVisibleRows([]);
      setShowContent(false);
      return;
    }
    // Staggered entrance
    const t1 = setTimeout(() => setShowContent(true), 100);
    const timers = finalScores.map((_, i) =>
      setTimeout(() => setVisibleRows(prev => [...prev, i]), 600 + i * 200)
    );
    return () => {
      clearTimeout(t1);
      timers.forEach(clearTimeout);
    };
  }, [isOpen, finalScores.length]);

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0.3; }
        }
        @keyframes scaleIn {
          0%   { transform: scale(0.5); opacity: 0; }
          70%  { transform: scale(1.05); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes slideInRow {
          0%   { transform: translateX(-40px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes trophyBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          40%       { transform: translateY(-12px) scale(1.15); }
          60%       { transform: translateY(-6px) scale(1.08); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .scoreboard-enter {
          animation: scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .row-enter {
          animation: slideInRow 0.4s ease-out forwards;
        }
        .trophy-bounce {
          animation: trophyBounce 1.5s ease-in-out infinite;
          display: inline-block;
        }
        .shimmer-text {
          background: linear-gradient(90deg, #FFD700, #FFF8DC, #FFD700, #FFA500, #FFD700);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 2.5s linear infinite;
        }
      `}</style>

      <Confetti />

      {/* Full-screen overlay */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
           style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}>

        {showContent && (
          <div className="scoreboard-enter w-full max-w-md">
            {/* Card */}
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10"
                 style={{ background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>

              {/* Header */}
              <div className="px-6 pt-8 pb-4 text-center"
                   style={{ background: 'linear-gradient(180deg, rgba(255,215,0,0.15) 0%, transparent 100%)' }}>
                <div className="text-7xl mb-3">
                  <span className="trophy-bounce">🏆</span>
                </div>
                <h1 className="text-4xl font-black tracking-widest uppercase shimmer-text mb-1">
                  Game Over
                </h1>
                <p className="text-white/60 text-sm font-medium uppercase tracking-widest">
                  Final Results
                </p>
              </div>

              {/* Winner callout */}
              <div className="mx-6 mb-4 rounded-xl py-3 px-4 text-center"
                   style={{ background: 'linear-gradient(135deg, rgba(255,215,0,0.25), rgba(255,165,0,0.15))', border: '1px solid rgba(255,215,0,0.4)' }}>
                <p className="text-yellow-300/80 text-xs uppercase tracking-widest font-semibold mb-0.5">Winner</p>
                <p className="text-white font-black text-2xl">{winner.name}</p>
                <p className="text-yellow-400 font-bold text-lg">{winner.points} pts</p>
              </div>

              {/* Scoreboard rows */}
              <div className="px-6 pb-2 space-y-2">
                {finalScores.map((player, index) => (
                  <div
                    key={player.id}
                    className={`rounded-xl px-4 py-3 flex items-center gap-3 ${
                      visibleRows.includes(index) ? 'row-enter' : 'opacity-0'
                    } ${RANK_STYLES[index] ?? 'bg-white/5 border border-white/10'}`}
                  >
                    {/* Rank */}
                    <div className="text-2xl w-8 text-center flex-shrink-0">
                      {index < 3 ? MEDAL[index] : <span className="text-white/50 text-base font-bold">{index + 1}</span>}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className={`font-bold truncate ${index === 0 ? 'text-yellow-300' : 'text-white'}`}>
                        {player.name}
                      </p>
                      <p className="text-white/40 text-xs">{player.wins} tricks won</p>
                    </div>

                    {/* Points */}
                    <div className={`font-black text-xl tabular-nums flex-shrink-0 ${
                      index === 0 ? 'text-yellow-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-600' : 'text-white/70'
                    }`}>
                      {player.points}
                      <span className="text-xs font-normal ml-0.5 opacity-70">pts</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-6 pt-4 pb-8 flex flex-col gap-3">
                <Button
                  onClick={onPlayAgain}
                  className="w-full py-5 text-base font-bold rounded-xl text-black transition-all duration-200 hover:scale-[1.02] active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #FFD700, #FFA500)', boxShadow: '0 4px 20px rgba(255,215,0,0.4)' }}
                >
                  🎮 Play Again
                </Button>
              </div>

            </div>
          </div>
        )}
      </div>
    </>
  );
}
