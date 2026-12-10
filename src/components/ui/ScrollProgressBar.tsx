import React from 'react';
import { WORLD_ZONES } from '../../data/portfolioData';

interface ScrollProgressBarProps {
  activeZone: number;
  entered?: boolean;
  settled?: boolean;
}

/**
 * Editorial desktop chapter coordinate readout paired with subtle step indicator.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({
  activeZone,
  entered = true,
  settled = true,
}) => {
  const zone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];
  const progressFraction = (activeZone + 1) / WORLD_ZONES.length;

  return (
    <div
      aria-live="polite"
      data-chrome-stage={!settled && entered ? 'entering' : 'settled'}
      className={`chrome-nav-enter pointer-events-none fixed top-20 right-8 z-30 hidden flex-col items-end gap-1.5 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase lg:flex ${
        !entered && !settled ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="hud-pulse-dot h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
        <span key={zone.code} className="swiss-panel-enter text-zinc-200 tabular-nums">
          {zone.code}
        </span>
        <span>/</span>
        <span className="tabular-nums">0{WORLD_ZONES.length}</span>
        <span className="text-zinc-600">—</span>
        <span key={zone.title} className="swiss-panel-enter text-zinc-200">
          {zone.title}
        </span>
      </div>
      <div className="flex items-center gap-2.5 text-[0.58rem] tracking-[0.18em] text-zinc-500">
        <span key={zone.subtitle} className="swiss-panel-enter">
          {zone.subtitle}
        </span>
        <span className="inline-block h-px w-10 overflow-hidden bg-white/15">
          <span
            style={{ transform: `scaleX(${progressFraction})` }}
            className="block h-full w-full origin-left bg-[#9bb4ff] transition-transform duration-300 ease-out"
          />
        </span>
      </div>
    </div>
  );
};
