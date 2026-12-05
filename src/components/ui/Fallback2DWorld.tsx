import React from 'react';

interface Fallback2DWorldProps {
  progress: number;
}

/**
 * Clean architectural 2D spatial atmosphere shown automatically when WebGL
 * is unavailable or when Lightweight 2D Mode is selected by the user.
 */
export const Fallback2DWorld: React.FC<Fallback2DWorldProps> = ({ progress }) => {
  const shift = Math.round(progress * 80);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060811]"
    >
      {/* Atmospheric radial lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 62% 28%, rgba(59,130,246,0.24), transparent 70%), radial-gradient(ellipse 55% 45% at 24% 72%, rgba(139,92,246,0.18), transparent 68%)',
        }}
      />

      {/* Architectural perspective grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[66vh] opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(96,165,250,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.22) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          backgroundPosition: `0px ${shift}px`,
          maskImage: 'linear-gradient(to top, black 25%, transparent 95%)',
          WebkitMaskImage: 'linear-gradient(to top, black 25%, transparent 95%)',
        }}
      />

      {/* Minimal obsidian geometric monolith silhouette */}
      <div className="absolute top-[22%] right-[12%] h-72 w-72 rotate-45 rounded-3xl border border-blue-400/30 bg-blue-500/[0.04] shadow-[0_0_80px_rgba(59,130,246,0.15)]" />
      <div className="absolute top-[28%] right-[16%] h-52 w-52 rotate-12 rounded-2xl border border-violet-400/30 bg-violet-500/[0.03]" />
    </div>
  );
};
