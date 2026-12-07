import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

interface ObsidianBentoCardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: 'div' | 'article' | 'aside' | 'li';
  tilt?: boolean;
  active?: boolean;
}

let bentoRectVersion = 0;
let bentoObserverReady = false;

function ensureBentoBoundsInvalidation(): void {
  if (bentoObserverReady || typeof window === 'undefined') return;
  bentoObserverReady = true;
  const bump = () => {
    bentoRectVersion += 1;
  };
  window.addEventListener('scroll', bump, { passive: true });
  window.addEventListener('resize', bump, { passive: true });
}

/**
 * Studio Bento card with rAF-coalesced pointer spotlight & cached bounding rects
 * to prevent per-pixel layout thrashing across bento grids.
 */
export const ObsidianBentoCard: React.FC<ObsidianBentoCardProps> = ({
  children,
  as: Tag = 'div',
  className,
  tilt = false,
  active = false,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const rectRef = useRef<{ rect: DOMRect; version: number } | null>(null);
  const rafRef = useRef(0);
  const coordsRef = useRef({ px: 50, py: 50 });
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureBentoBoundsInvalidation();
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

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    onPointerEnter?.(e);
    if (e.pointerType !== 'mouse' || !ref.current || reducedMotionRef.current) return;
    rectRef.current = {
      rect: ref.current.getBoundingClientRect(),
      version: bentoRectVersion,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (e.pointerType !== 'mouse' || !ref.current || reducedMotionRef.current) return;
    if (!rectRef.current || rectRef.current.version !== bentoRectVersion) {
      rectRef.current = {
        rect: ref.current.getBoundingClientRect(),
        version: bentoRectVersion,
      };
    }

    const { rect } = rectRef.current;
    coordsRef.current.px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    coordsRef.current.py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const el = ref.current;
        if (!el) return;
        const { px, py } = coordsRef.current;
        el.style.setProperty('--mx', `${px.toFixed(1)}%`);
        el.style.setProperty('--my', `${py.toFixed(1)}%`);

        if (tilt) {
          const rx = ((50 - py) / 50) * 2.1;
          const ry = ((px - 50) / 50) * 2.1;
          el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        }
      });
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    onPointerLeave?.(e);
    rectRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (!ref.current || !tilt) return;
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-tilt={tilt ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('obsidian-bento', className)}
      {...rest}
    >
      <div aria-hidden="true" className="obsidian-spotlight" />
      <div aria-hidden="true" className="obsidian-border-glow" />
      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  );
};
