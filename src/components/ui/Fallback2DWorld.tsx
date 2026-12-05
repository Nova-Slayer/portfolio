import React, { useEffect, useRef } from 'react';

/**
 * Clean architectural 2D spatial atmosphere shown automatically when WebGL
 * is unavailable or when Lightweight 2D Mode is selected by the user.
 * Animates directly via DOM without triggering React state updates on scroll.
 */
export const Fallback2DWorld: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (!gridRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const shift = Math.round((window.scrollY / maxScroll) * 80);
      gridRef.current.style.backgroundPosition = `0px ${shift}px`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060811]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 62% 28%, rgba(59,130,246,0.22), transparent 70%), radial-gradient(ellipse 55% 45% at 24% 72%, rgba(139,92,246,0.16), transparent 68%)',
        }}
      />

      <div
        ref={gridRef}
        className="absolute inset-x-0 bottom-0 h-[66vh] opacity-50"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(96,165,250,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.2) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          maskImage: 'linear-gradient(to top, black 25%, transparent 95%)',
          WebkitMaskImage: 'linear-gradient(to top, black 25%, transparent 95%)',
        }}
      />

      <div className="absolute top-[22%] right-[12%] h-72 w-72 rotate-45 rounded-3xl border border-blue-400/25 bg-blue-500/[0.04]" />
      <div className="absolute top-[28%] right-[16%] h-52 w-52 rotate-12 rounded-2xl border border-violet-400/25 bg-violet-500/[0.03]" />
    </div>
  );
};
