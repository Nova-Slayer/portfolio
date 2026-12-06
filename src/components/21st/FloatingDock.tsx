import React from 'react';
import { motion } from 'framer-motion';
import { WORLD_ZONES } from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';

interface FloatingDockProps {
  activeZone: number;
  entered?: boolean;
  settled?: boolean;
}

/**
 * Minimal section navigation rail syncing user jumps directly to scroll chapters.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({
  activeZone,
  entered = true,
  settled = true,
}) => {
  return (
    <nav
      aria-label="Portfolio section rail"
      data-chrome-stage={!settled && entered ? 'entering' : 'settled'}
      className={cn(
        'chrome-dock-enter pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-3 sm:flex',
        !entered && !settled ? 'opacity-0' : 'opacity-100'
      )}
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
              aria-label={`Jump to ${zone.navLabel}`}
              className={cn(
                'fluid-interactive relative flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[0.68rem] tracking-widest uppercase',
                isActive ? 'text-black font-semibold' : 'text-zinc-400 hover:text-zinc-100'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="chrome-rail-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-zinc-100"
                />
              )}
              <span className="relative z-10">{zone.navLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
