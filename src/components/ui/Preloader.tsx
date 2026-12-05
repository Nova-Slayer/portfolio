import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Minimal Liquid-Chrome shutter entrance sequence in deep black #030305.
 */
export const Preloader: React.FC<PreloaderProps> = ({ visible, reducedMotion }) => {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!visible || reducedMotion) {
      setPercent(100);
      return;
    }

    const start = performance.now();
    const duration = 1000;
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

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Entering Nova Slayer Portfolio"
          initial={{ opacity: 1 }}
          exit={{
            opacity: reducedMotion ? 0 : 1,
            transition: { duration: reducedMotion ? 0.12 : 0.92 },
          }}
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: reducedMotion ? '0%' : '-100%',
              transition: { duration: 0.76, delay: 0.12, ease: CURTAIN_EASE },
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b border-white/10 bg-[#030305]"
          />

          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: reducedMotion ? '0%' : '100%',
              transition: { duration: 0.76, delay: 0.12, ease: CURTAIN_EASE },
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 border-t border-white/10 bg-[#030305]"
          />

          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: reducedMotion ? 1 : 0.96,
              transition: { duration: reducedMotion ? 0.1 : 0.25, ease: 'easeOut' },
            }}
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 h-px w-56 origin-center bg-gradient-to-r from-transparent via-zinc-300/70 to-transparent sm:w-72"
            />

            <div className="overflow-hidden">
              <motion.p
                initial={reducedMotion ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="font-mono text-[0.68rem] tracking-[0.36em] text-zinc-400 uppercase"
              >
                Chandan Kumar · New Delhi
              </motion.p>
            </div>

            <div className="mt-2.5 overflow-hidden">
              <motion.h2
                initial={reducedMotion ? { y: 0, opacity: 1 } : { y: 44, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl font-bold tracking-[0.22em] text-zinc-100 uppercase sm:text-5xl"
              >
                NOVA <span className="text-zinc-400">SLAYER</span>
              </motion.h2>
            </div>

            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.24 }}
              className="mt-5 flex items-center gap-4 font-mono text-[0.68rem] tracking-[0.22em] text-zinc-500 uppercase"
            >
              <span>Liquid Chrome Edition</span>
              <span>·</span>
              <span className="tabular-nums text-zinc-300">
                {String(percent).padStart(2, '0')}%
              </span>
            </motion.div>

            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 h-px w-56 origin-center bg-gradient-to-r from-transparent via-zinc-500/60 to-transparent sm:w-72"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
