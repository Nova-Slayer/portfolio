import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  progress: number;
  activeZone: number;
}

export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  progress,
  activeZone,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <>
      {/* Top hairline progress track */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-slate-900/60"
      >
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-400 to-violet-500 transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Subtle corner spatial coordinate indicator (desktop) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-6 z-30 hidden items-center gap-2 rounded-full border border-slate-800/80 bg-[#06070c]/75 px-3 py-1 backdrop-blur-md lg:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" aria-hidden="true" />
        <span className="font-mono text-[0.68rem] tracking-widest text-slate-300 uppercase">
          {zone.code} · {zone.title}
        </span>
      </div>
    </>
  );
};
