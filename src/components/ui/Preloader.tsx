import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

interface PreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

/**
 * Deterministically unmounting Swiss split-curtain entrance on the CSS compositor.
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
    const duration = 820;
    let timer = 0;

    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.min(100, Math.round(eased * 100)));
      if (t < 1 && visible) {
        timer = window.setTimeout(tick, 32);
      }
    };

    tick();
    return () => {
      window.clearTimeout(timer);
    };
  }, [reducedMotion, visible]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setExiting(false);
      return;
    }

    setExiting(true);
    const delayMs = reducedMotion ? 120 : 780;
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
      <div
        className={cn(
          'preloader-curtain pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b border-white/10 bg-[#030305]',
          exiting && !reducedMotion ? '-translate-y-full' : 'translate-y-0'
        )}
      />

      <div
        className={cn(
          'preloader-curtain pointer-events-none absolute inset-x-0 bottom-0 h-1/2 border-t border-white/10 bg-[#030305]',
          exiting && !reducedMotion ? 'translate-y-full' : 'translate-y-0'
        )}
      />

      <div
        className={cn(
          'preloader-core relative z-10 flex h-full flex-col items-center justify-center px-6 text-center',
          exiting ? 'scale-[0.97] opacity-0' : 'scale-100 opacity-100'
        )}
      >
        <div className="preloader-line mb-6 h-px w-48 origin-left bg-gradient-to-r from-zinc-200/80 via-zinc-400/40 to-transparent sm:w-64" />

        <div className="overflow-hidden">
          <h2 className="font-display text-3xl font-bold tracking-[0.2em] text-zinc-100 uppercase sm:text-5xl">
            NOVA SLAYER
          </h2>
        </div>

        <div className="mt-4 flex items-center gap-3 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-500 uppercase">
          <span>Chandan Kumar</span>
          <span>—</span>
          <span className="tabular-nums text-zinc-300">
            {String(percent).padStart(2, '0')}%
          </span>
        </div>

        <div className="preloader-line mt-6 h-px w-48 origin-right bg-gradient-to-l from-zinc-300/60 via-zinc-500/30 to-transparent sm:w-64" />
      </div>
    </div>
  );
};
