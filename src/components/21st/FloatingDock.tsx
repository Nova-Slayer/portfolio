import React from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  User,
  Orbit,
  Cpu,
  Layers,
  Wrench,
  GitBranch,
  Radio,
} from 'lucide-react';
import { WORLD_ZONES } from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';

interface FloatingDockProps {
  activeZone: number;
}

const ZONE_ICONS = [
  Compass,
  User,
  Orbit,
  Cpu,
  Layers,
  Wrench,
  GitBranch,
  Radio,
];

/**
 * 21st.dev inspired floating glass waypoint dock synchronizing user clicks
 * directly to the corresponding world zone along the 3D spine.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({ activeZone }) => {
  return (
    <nav
      aria-label="World zone waypoint dock"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:bottom-5"
    >
      <div className="obsidian-glass pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl px-2 py-1.5 shadow-2xl">
        {WORLD_ZONES.map((zone, idx) => {
          const Icon = ZONE_ICONS[idx] ?? Compass;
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
                'relative flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors duration-200 sm:px-3',
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-100'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="nova-dock-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl border border-blue-400/35 bg-blue-500/20"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10 hidden font-mono text-[0.7rem] tracking-wider uppercase md:inline">
                {zone.navLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
