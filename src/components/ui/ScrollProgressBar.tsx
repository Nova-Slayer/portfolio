import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  progress?: number;
  activeZone: number;
}

/**
 * Clean floating zone indicator without any top scrollbar track.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  activeZone,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-6 z-30 hidden items-center gap-2 rounded-full border border-slate-800/90 bg-[#080d1c] px-3 py-1 lg:flex"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" aria-hidden="true" />
      <span className="font-mono text-[0.68rem] tracking-widest text-slate-300 uppercase">
        {zone.code} · {zone.title}
      </span>
    </div>
  );
};
