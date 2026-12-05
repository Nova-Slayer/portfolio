import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  activeZone: number;
}

/**
 * Quiet editorial chapter coordinate indicator on desktop.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  activeZone,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-8 z-30 hidden items-center gap-2 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase lg:flex"
    >
      <span className="text-zinc-200">{zone.code}</span>
      <span>/</span>
      <span>0{WORLD_ZONES.length}</span>
      <span className="text-zinc-600">—</span>
      <span className="text-zinc-300">{zone.title}</span>
    </div>
  );
};
