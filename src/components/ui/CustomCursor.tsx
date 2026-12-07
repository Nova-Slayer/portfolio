import React, { useEffect, useRef } from 'react';

interface CustomCursorProps {
  enabled: boolean;
}

/**
 * Monochrome chrome reticle cursor using direct DOM transforms on desktop pointers.
 */
export const CustomCursor: React.FC<CustomCursorProps> = ({ enabled }) => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let hoveringInteractive = false;
    let pressing = false;
    let visible = false;

    const tick = () => {
      curX += (targetX - curX) * 0.24;
      curY += (targetY - curY) * 0.24;

      if (ringRef.current && dotRef.current) {
        const scale = pressing ? 0.78 : hoveringInteractive ? 1.65 : 1;
        ringRef.current.style.transform = `translate3d(${curX - 14}px, ${curY - 14}px, 0) scale(${scale})`;
        ringRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX - 2.5}px, ${targetY - 2.5}px, 0)`;
        dotRef.current.style.opacity = visible ? '1' : '0';
      }

      if (visible && (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2)) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
      }
      const el = e.target as Element | null;
      hoveringInteractive = Boolean(el?.closest?.('a, button, [role="button"], summary'));
      schedule();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pressing = true;
      schedule();
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pressing = false;
      schedule();
    };

    const onLeave = () => {
      visible = false;
      pressing = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (ringRef.current && dotRef.current) {
        ringRef.current.style.opacity = '0';
        dotRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-7 w-7 rounded-full border border-zinc-300/50 opacity-0 transition-opacity duration-200"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-[5px] w-[5px] rounded-full bg-zinc-100 opacity-0 transition-opacity duration-150"
      />
    </div>
  );
};
