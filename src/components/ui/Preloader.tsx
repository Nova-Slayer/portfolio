import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

interface PreloaderProps {
  visible: boolean;
  reducedMotion?: boolean;
}

const BLADES = [
  { left: '0%', dir: '-translate-y-full', delay: '0ms', showBorder: true },
  { left: '20%', dir: 'translate-y-full', delay: '45ms', showBorder: true },
  { left: '40%', dir: '-translate-y-full', delay: '90ms', showBorder: true },
  { left: '60%', dir: 'translate-y-full', delay: '135ms', showBorder: true },
  { left: '80%', dir: '-translate-y-full', delay: '180ms', showBorder: false },
];

const RING_RADIUS = 104;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * 5-blade alternating obsidian architectural curtain with radial chrome loader ring
 * and kinetic masked monogram choreography. Runs purely on GPU compositor layers.
 */
export const Preloader: React.FC<PreloaderProps> = ({ visible }) => {
  const [percent, setPercent] = useState(0);
  const [mounted, setMounted] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) {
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
  }, [visible]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setExiting(false);
      return;
    }

    setExiting(true);
    const unmountTimer = window.setTimeout(() => {
      setMounted(false);
    }, 980);

    return () => {
      window.clearTimeout(unmountTimer);
    };
  }, [visible]);

  if (!mounted) return null;

  const ringOffset = RING_CIRCUMFERENCE * (1 - percent / 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {/* 5 Staggered Alternating Obsidian Blades */}
      {BLADES.map((blade, idx) => (
        <div
          key={idx}
          style={{ left: blade.left, '--blade-delay': blade.delay } as React.CSSProperties}
          className={cn(
            'preloader-blade pointer-events-none absolute inset-y-0 w-[calc(20%+1px)] bg-gradient-to-b from-[#06070c] via-[#030305] to-[#05060a]',
            blade.showBorder && 'border-r border-white/[0.06]',
            exiting ? blade.dir : 'translate-y-0'
          )}
        />
      ))}

      {/* Subtle architectural corner studio framing */}
      <div
        aria-hidden="true"
        className={cn(
          'preloader-core pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 font-mono text-[10px] tracking-[0.22em] text-zinc-500 uppercase sm:p-10',
          exiting ? 'opacity-0' : 'opacity-100'
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="preloader-meta">NOVA SLAYER // ARCHIVE</span>
          <span className="preloader-meta hidden sm:inline">NEW DELHI · IN</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="preloader-meta hidden sm:inline">BOTS &amp; WEB ENGINEERING</span>
          <span className="preloader-meta tabular-nums">STUDIO EDITION</span>
        </div>
      </div>

      {/* Subtle centered chrome halo */}
      <div
        aria-hidden="true"
        className={cn(
          'preloader-core pointer-events-none absolute inset-0 flex items-center justify-center',
          exiting ? 'opacity-0' : 'opacity-100'
        )}
      >
        <div
          className="h-80 w-80 rounded-full opacity-70 sm:h-[26rem] sm:w-[26rem]"
          style={{
            background:
              'radial-gradient(circle, rgba(155,180,255,0.11) 0%, rgba(142,124,246,0.04) 36%, transparent 72%)',
          }}
        />
      </div>

      {/* Monogram Centerpiece Stage with Vector Chrome Orbital Arc */}
      <div
        className={cn(
          'preloader-core relative z-10 flex h-full flex-col items-center justify-center px-6 text-center',
          exiting ? '-translate-y-4 scale-[0.96] opacity-0' : 'translate-y-0 scale-100 opacity-100'
        )}
      >
        {/* Lightweight SVG Orbital Ring synced with 60fps rAF loader */}
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="pointer-events-none absolute h-56 w-56 sm:h-72 sm:w-72"
        >
          <defs>
            <linearGradient id="preloaderChrome" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="55%" stopColor="rgba(155,180,255,0.75)" />
              <stop offset="100%" stopColor="rgba(142,124,246,0.45)" />
            </linearGradient>
          </defs>
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
          />
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS - 12}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.85"
            strokeDasharray="2 7"
            className="preloader-ring-spin"
          />
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            stroke="url(#preloaderChrome)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={ringOffset}
            transform="rotate(-90 120 120)"
          />
        </svg>

        <div className="mb-3 overflow-hidden">
          <span
            style={{ '--delay': '30ms' } as React.CSSProperties}
            className="preloader-word inline-block rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[9px] tracking-[0.24em] text-zinc-400 uppercase"
          >
            Portfolio Experience
          </span>
        </div>

        <h2 className="flex items-center justify-center gap-3 font-display text-3xl font-bold tracking-[0.22em] text-zinc-100 uppercase sm:gap-4 sm:text-5xl">
          <span className="inline-block overflow-hidden">
            <span
              style={{ '--delay': '70ms' } as React.CSSProperties}
              className="preloader-word inline-block"
            >
              NOVA
            </span>
          </span>
          <span className="inline-block overflow-hidden">
            <span
              style={{ '--delay': '150ms' } as React.CSSProperties}
              className="preloader-word chrome-shimmer-text inline-block"
            >
              SLAYER
            </span>
          </span>
        </h2>

        <div className="preloader-line my-5 h-px w-48 origin-center bg-gradient-to-r from-transparent via-zinc-300/65 to-transparent sm:w-64" />

        <div className="flex items-center gap-3 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-400 uppercase">
          <span>Chandan Kumar</span>
          <span className="text-zinc-600">—</span>
          <span className="tabular-nums text-zinc-100">
            {String(percent).padStart(2, '0')}%
          </span>
        </div>

        {/* Fine center chrome fill trace */}
        <div className="mt-4 h-px w-36 overflow-hidden bg-white/10 sm:w-48">
          <div
            style={{ transform: `scaleX(${Math.max(0.03, percent / 100)})` }}
            className="h-full w-full origin-left bg-gradient-to-r from-zinc-400 via-[#9bb4ff] to-white"
          />
        </div>
      </div>
    </div>
  );
};
