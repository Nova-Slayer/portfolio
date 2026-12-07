import React, { useEffect, useRef } from 'react';

/**
 * Minimal brushed-silver obsidian fallback atmosphere shown cleanly when
 * WebGL is unavailable or Lightweight Fallback Mode is toggled by the user.
 */
export const Fallback2DWorld: React.FC = () => {
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let raf = 0;

    const applyTransform = () => {
      raf = 0;
      if (!orbRef.current) return;
      const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const scale = 1 + Math.sin(frac * Math.PI) * 0.16;
      const y = (frac - 0.5) * -40;
      orbRef.current.style.transform = `translate3d(0px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(applyTransform);
    };

    const onResize = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      onScroll();
    };

    applyTransform();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030305]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 68% 36%, rgba(180,198,255,0.12), transparent 68%), radial-gradient(ellipse 46% 42% at 32% 68%, rgba(142,124,246,0.08), transparent 70%)',
        }}
      />

      <div
        ref={orbRef}
        className="absolute top-[22%] right-[12%] h-72 w-72 rounded-full border border-white/10"
        style={{
          background:
            'radial-gradient(circle at 32% 30%, rgba(244,244,245,0.22), rgba(99,140,255,0.08) 45%, rgba(9,9,13,0.92) 82%)',
        }}
      />
    </div>
  );
};
