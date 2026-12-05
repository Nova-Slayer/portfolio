import React from 'react';
import { motion } from 'framer-motion';
import { WORLD_ZONES } from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';

interface FloatingDockProps {
  activeZone: number;
}

/**
 * Restrained monochrome floating index rail synchronizing user clicks
 * directly to each chapter of the Liquid Chrome scroll trajectory.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({ activeZone }) => {
  return (
    <nav
      aria-label="Portfolio section rail"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-3 sm:flex"
    >
      <div className="chrome-surface pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full px-2 py-1.5">
        {WORLD_ZONES.map((zone, idx) => {
          const isActive = activeZone === idx;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                scrollToZone(zone.id);
              }}
              onPointerEnter={() => ambientAudio.playHover()}
              aria-current={isActive ? 'location' : undefined}
              aria-label={`Jump to ${zone.code}: ${zone.title}`}
              className={cn(
                'relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[0.68rem] tracking-widest uppercase transition-colors',
                isActive ? 'text-black font-semibold' : 'text-zinc-400 hover:text-zinc-100'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="chrome-rail-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-zinc-100"
                />
              )}
              <span className="relative z-10">{zone.code}</span>
              <span className="relative z-10 hidden sm:inline">{zone.navLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
