import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TextScramble } from '../21st/TextScramble';

interface PreloaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

export const Preloader: React.FC<PreloaderProps> = ({ visible, reducedMotion }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Nova Slayer 3D World"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.1 : 0.6, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06070c] px-6 text-center"
        >
          <div className="relative flex flex-col items-center">
            <motion.div
              animate={
                reducedMotion
                  ? undefined
                  : { rotate: 360 }
              }
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/40 bg-blue-500/10 shadow-[0_0_40px_rgba(59,130,246,0.22)]"
            >
              <span className="font-display text-lg font-bold tracking-tight text-white">
                NS
              </span>
            </motion.div>

            <TextScramble
              as="p"
              className="font-display text-xl font-semibold tracking-[0.22em] text-white uppercase sm:text-2xl"
              durationMs={600}
            >
              NOVA SLAYER
            </TextScramble>
            <p className="mt-2 font-mono text-xs tracking-widest text-blue-400/90 uppercase">
              Initializing Spatial Universe
            </p>
            <div className="mt-6 h-0.5 w-44 overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-gradient-to-r from-blue-500 to-violet-400"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
