import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  disabled?: boolean;
}

let rectVersion = 0;
let boundsObserverReady = false;

function ensureBoundsInvalidation(): void {
  if (boundsObserverReady || typeof window === 'undefined') return;
  boundsObserverReady = true;
  const bump = () => {
    rectVersion += 1;
  };
  window.addEventListener('scroll', bump, { passive: true });
  window.addEventListener('resize', bump, { passive: true });
}

/**
 * GPU-composited cursor-pull wrapper (desktop fine pointer only).
 * Caches element bounds and batches transform writes inside rAF.
 */
export const Magnetic: React.FC<MagneticProps> = ({
  children,
  className,
  strength = 0.18,
  disabled = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{ rect: DOMRect; version: number } | null>(null);
  const rafRef = useRef(0);
  const posRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureBoundsInvalidation();
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType !== 'mouse' || !ref.current || reducedMotionRef.current) return;
    rectRef.current = {
      rect: ref.current.getBoundingClientRect(),
      version: rectVersion,
    };
    ref.current.style.transition = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)';
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType !== 'mouse' || !ref.current || reducedMotionRef.current) return;
    if (!rectRef.current || rectRef.current.version !== rectVersion) {
      rectRef.current = {
        rect: ref.current.getBoundingClientRect(),
        version: rectVersion,
      };
    }
    const { rect } = rectRef.current;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    posRef.current.x = dx * strength;
    posRef.current.y = dy * strength;

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (!ref.current) return;
        ref.current.style.transform = `translate3d(${posRef.current.x.toFixed(2)}px, ${posRef.current.y.toFixed(2)}px, 0)`;
      });
    }
  };

  const handleLeave = () => {
    rectRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (!ref.current) return;
    ref.current.style.transition = 'transform 520ms var(--ease-spring)';
    ref.current.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      ref={ref}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn('inline-flex', className)}
    >
      {children}
    </div>
  );
};
