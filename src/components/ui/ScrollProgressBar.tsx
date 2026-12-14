import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  activeZone: number;
  entered?: boolean;
  settled?: boolean;
}

/**
 * Quiet desktop chapter coordinate readout with zero scroll bars.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  activeZone,
  entered = true,
  settled = true,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];

  return (
    <div
      aria-live="polite"
      data-chrome-stage={!settled && entered ? 'entering' : 'settled'}
      className={`chrome-nav-enter pointer-events-none fixed top-20 right-8 z-30 hidden items-center gap-2 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase lg:flex ${
        !entered && !settled ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <span key={zone.code} className="swiss-panel-enter text-zinc-200 tabular-nums">
        {zone.code}
      </span>
      <span>/</span>
      <span className="tabular-nums">{String(WORLD_ZONES.length).padStart(2, '0')}</span>
      <span className="text-zinc-600">—</span>
      <span key={zone.title} className="swiss-panel-enter text-zinc-300">
        {zone.title}
      </span>
    </div>
  );
};
