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
    let visible = false;

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;

      if (ringRef.current && dotRef.current) {
        const scale = hoveringInteractive ? 1.65 : 1;
        ringRef.current.style.transform = `translate3d(${curX - 14}px, ${curY - 14}px, 0) scale(${scale})`;
        ringRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX - 2.5}px, ${targetY - 2.5}px, 0)`;
        dotRef.current.style.opacity = visible ? '1' : '0';
      }

      if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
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
      visible = true;
      schedule();
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target instanceof Element ? e.target : null;
      hoveringInteractive = Boolean(target?.closest('a, button, [role="button"], summary'));
      schedule();
    };

    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      hoveringInteractive = Boolean(related?.closest('a, button, [role="button"], summary'));
      schedule();
    };

    const onLeave = () => {
      visible = false;
      hoveringInteractive = false;
      schedule();
    };

    document.body.classList.add('custom-cursor-active');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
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
