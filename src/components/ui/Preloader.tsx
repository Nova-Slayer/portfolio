import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Premium observatory split-shutter entrance sequence.
 * Displays an illuminated horizon seam, live progress counter, and typography
 * reveal before parting smoothly to unveil the 3D universe.
 */
export const Preloader: React.FC<PreloaderProps> = ({ visible, reducedMotion }) => {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!visible || reducedMotion) {
      setPercent(100);
      return;
    }

    const start = performance.now();
    const duration = 1050;
    let timer = 0;

    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / duration);
      // Fast start, smooth settle near 98% until cleared
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.min(99, Math.round(eased * 99)));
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
            transition: { duration: reducedMotion ? 0.12 : 0.94 },
          }}
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
          {/* Top split shutter */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: reducedMotion ? '0%' : '-100%',
              transition: { duration: 0.78, delay: 0.14, ease: CURTAIN_EASE },
            }}
            className="pointer-events-auto absolute inset-x-0 top-0 h-1/2 border-b border-blue-400/20 bg-[#050814]"
          />

          {/* Bottom split shutter */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: reducedMotion ? '0%' : '100%',
              transition: { duration: 0.78, delay: 0.14, ease: CURTAIN_EASE },
            }}
            className="pointer-events-auto absolute inset-x-0 bottom-0 h-1/2 border-t border-violet-400/20 bg-[#050814]"
          />

          {/* Illuminated center aperture seam & wordmark */}
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: reducedMotion ? 1 : 0.94,
              transition: { duration: reducedMotion ? 0.1 : 0.28, ease: 'easeOut' },
            }}
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
          >
            {/* Glowing laser seam */}
            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 h-px w-64 origin-center bg-gradient-to-r from-transparent via-blue-400 to-transparent sm:w-80"
            />

            <div className="overflow-hidden">
              <motion.p
                initial={reducedMotion ? { y: 0, opacity: 1 } : { y: 26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="font-mono text-[0.68rem] tracking-[0.34em] text-blue-300/90 uppercase"
              >
                Chandan Kumar · New Delhi
              </motion.p>
            </div>

            <div className="mt-2 overflow-hidden">
              <motion.h2
                initial={reducedMotion ? { y: 0, opacity: 1 } : { y: 48, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl font-bold tracking-[0.22em] text-white uppercase sm:text-5xl"
              >
                NOVA <span className="text-blue-400">SLAYER</span>
              </motion.h2>
            </div>

            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.26 }}
              className="mt-5 flex items-center gap-4 font-mono text-[0.7rem] tracking-[0.22em] text-slate-400 uppercase"
            >
              <span>Spatial Portfolio</span>
              <span className="text-slate-600">·</span>
              <span className="tabular-nums text-blue-300">
                {String(visible ? percent : 100).padStart(2, '0')}%
              </span>
            </motion.div>

            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 h-px w-64 origin-center bg-gradient-to-r from-transparent via-violet-400/80 to-transparent sm:w-80"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
