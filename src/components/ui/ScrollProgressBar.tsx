import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  activeZone: number;
}

/**
 * Dual scroll affordance:
 * 1) Full-width 1.5px compositor scroll-progress runner at the top edge
 * 2) Subtle chapter coordinate indicator on desktop viewports
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  activeZone,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[1.5px] bg-white/[0.04]"
      >
        <div
          data-top-scroll-runner
          className="top-scroll-runner h-full w-full bg-gradient-to-r from-zinc-400 via-[#9bb4ff] to-white"
        />
      </div>

      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-8 z-30 hidden items-center gap-2 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase lg:flex"
      >
        <span key={zone.code} className="swiss-panel-enter text-zinc-200 tabular-nums">
          {zone.code}
        </span>
        <span>/</span>
        <span className="tabular-nums">0{WORLD_ZONES.length}</span>
        <span className="text-zinc-600">—</span>
        <span key={zone.title} className="swiss-panel-enter text-zinc-300">
          {zone.title}
        </span>
      </div>
    </>
  );
};
