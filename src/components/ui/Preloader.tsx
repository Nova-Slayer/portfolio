import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

interface PreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

const BLADES = [
  { left: '0%', dir: '-translate-y-full', delay: '0ms', showBorder: true },
  { left: '25%', dir: 'translate-y-full', delay: '55ms', showBorder: true },
  { left: '50%', dir: '-translate-y-full', delay: '110ms', showBorder: true },
  { left: '75%', dir: 'translate-y-full', delay: '165ms', showBorder: false },
];

/**
 * 4-blade alternating architectural shutter entrance with masked monogram choreography.
 * Runs cleanly on the CSS compositor and unmounts deterministically.
 */
export const Preloader: React.FC<PreloaderProps> = ({ visible, reducedMotion }) => {
  const [percent, setPercent] = useState(0);
  const [mounted, setMounted] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible || reducedMotion) {
      setPercent(100);
      return;
    }

    const start = performance.now();
    const duration = 840;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setPercent(Math.min(100, Math.round(eased * 100)));
      if (t < 1 && visible) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion, visible]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setExiting(false);
      return;
    }

    setExiting(true);
    const delayMs = reducedMotion ? 120 : 1020;
    const unmountTimer = window.setTimeout(() => {
      setMounted(false);
    }, delayMs);

    return () => {
      window.clearTimeout(unmountTimer);
    };
  }, [reducedMotion, visible]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className={cn(
        'pointer-events-none fixed inset-0 z-[100] overflow-hidden',
        reducedMotion && exiting ? 'opacity-0 transition-opacity duration-150' : ''
      )}
    >
      {/* 4 Staggered Architectural Blades */}
      {BLADES.map((blade, idx) => (
        <div
          key={idx}
          style={{ left: blade.left, '--blade-delay': blade.delay } as React.CSSProperties}
          className={cn(
            'preloader-blade pointer-events-none absolute inset-y-0 w-[calc(25%+1px)] bg-[#030305]',
            blade.showBorder && 'border-r border-white/[0.06]',
            exiting && !reducedMotion ? blade.dir : 'translate-y-0'
          )}
        />
      ))}

      {/* Subtle studio ambient radial center glow behind monogram */}
      <div
        aria-hidden="true"
        className={cn(
          'preloader-core pointer-events-none absolute inset-0 flex items-center justify-center',
          exiting ? 'opacity-0' : 'opacity-100'
        )}
      >
        <div
          className="h-72 w-72 rounded-full opacity-60 sm:h-96 sm:w-96"
          style={{
            background:
              'radial-gradient(circle, rgba(155,180,255,0.09) 0%, rgba(255,255,255,0.03) 38%, transparent 72%)',
          }}
        />
      </div>

      {/* Monogram Centerpiece Stage */}
      <div
        className={cn(
          'preloader-core relative z-10 flex h-full flex-col items-center justify-center px-6 text-center',
          exiting ? '-translate-y-3 scale-[0.96] opacity-0' : 'translate-y-0 scale-100 opacity-100'
        )}
      >
        <div className="preloader-line mb-7 h-px w-52 origin-center bg-gradient-to-r from-transparent via-zinc-300/65 to-transparent sm:w-72" />

        <h2 className="flex items-center justify-center gap-3 font-display text-3xl font-bold tracking-[0.22em] text-zinc-100 uppercase sm:gap-4 sm:text-5xl">
          <span className="inline-block overflow-hidden">
            <span
              style={{ '--delay': '40ms' } as React.CSSProperties}
              className="preloader-word inline-block"
            >
              NOVA
            </span>
          </span>
          <span className="inline-block overflow-hidden">
            <span
              style={{ '--delay': '120ms' } as React.CSSProperties}
              className="preloader-word chrome-shimmer-text inline-block"
            >
              SLAYER
            </span>
          </span>
        </h2>

        <div className="mt-4 flex items-center gap-3 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase">
          <span>Chandan Kumar</span>
          <span className="text-zinc-600">—</span>
          <span className="tabular-nums text-zinc-200">
            {String(percent).padStart(2, '0')}%
          </span>
        </div>

        {/* Fine center fill trace inside preloader only */}
        <div className="mt-6 h-px w-40 overflow-hidden bg-white/10 sm:w-52">
          <div
            style={{ transform: `scaleX(${Math.max(0.04, percent / 100)})` }}
            className="h-full w-full origin-left bg-gradient-to-r from-zinc-400 via-[#9bb4ff] to-white transition-transform duration-100 ease-out"
          />
        </div>
      </div>
    </div>
  );
};
