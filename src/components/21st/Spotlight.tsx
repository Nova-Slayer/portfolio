import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { cn } from '../../lib/utils';

interface SpotlightProps {
  className?: string;
  size?: number;
  tone?: 'blue' | 'violet';
}

/**
 * 21st.dev / Motion-Primitives inspired cursor-following spotlight.
 * Uses Framer Motion springs without triggering React re-renders on pointer move.
 */
export const Spotlight: React.FC<SpotlightProps> = ({
  className,
  size = 240,
  tone = 'blue',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [parentEl, setParentEl] = useState<HTMLElement | null>(null);

  const mouseX = useSpring(0, { bounce: 0, duration: 180 });
  const mouseY = useSpring(0, { bounce: 0, duration: 180 });

  const left = useTransform(mouseX, (x) => `${x - size / 2}px`);
  const top = useTransform(mouseY, (y) => `${y - size / 2}px`);

  useEffect(() => {
    const parent = containerRef.current?.parentElement ?? null;
    setParentEl(parent);
  }, []);

  const handleMove = useCallback(
    (event: PointerEvent) => {
      if (!parentEl || event.pointerType === 'touch') return;
      const rect = parentEl.getBoundingClientRect();
      mouseX.set(event.clientX - rect.left);
      mouseY.set(event.clientY - rect.top);
    },
    [mouseX, mouseY, parentEl]
  );

  useEffect(() => {
    if (!parentEl) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onEnter = () => setHovered(true);
    const onLeave = () => setHovered(false);
    parentEl.addEventListener('pointermove', handleMove, { passive: true });
    parentEl.addEventListener('pointerenter', onEnter);
    parentEl.addEventListener('pointerleave', onLeave);
    return () => {
      parentEl.removeEventListener('pointermove', handleMove);
      parentEl.removeEventListener('pointerenter', onEnter);
      parentEl.removeEventListener('pointerleave', onLeave);
    };
  }, [handleMove, parentEl]);

  const gradientClass =
    tone === 'violet'
      ? 'from-violet-400/20 via-blue-500/12 to-transparent'
      : 'from-blue-400/20 via-indigo-500/10 to-transparent';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <motion.div
        style={{ width: size, height: size, left, top }}
        className={cn(
          'absolute rounded-full bg-radial blur-2xl transition-opacity duration-300',
          gradientClass,
          hovered ? 'opacity-100' : 'opacity-0',
          className
        )}
      />
    </div>
  );
};
