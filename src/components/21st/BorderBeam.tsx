import React from 'react';
import { cn } from '../../lib/utils';

interface BorderBeamProps {
  className?: string;
  durationSec?: number;
  tone?: 'blue' | 'violet';
}

/**
 * 21st.dev inspired restrained 1px conic light beam along container borders.
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  className,
  durationSec = 10,
  tone = 'blue',
}) => {
  const gradient =
    tone === 'violet'
      ? 'conic-gradient(from 0deg, transparent 70%, rgba(139,92,246,0.55) 86%, rgba(96,165,250,0.65) 95%, transparent 100%)'
      : 'conic-gradient(from 0deg, transparent 70%, rgba(59,130,246,0.55) 86%, rgba(167,139,250,0.5) 95%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 hidden overflow-hidden rounded-[inherit] p-[1px] md:block',
        className
      )}
      style={{
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
        WebkitMaskComposite: 'xor',
      }}
    >
      <div
        className="border-beam-ring absolute -inset-[120%]"
        style={
          {
            background: gradient,
            '--beam-duration': `${durationSec}s`,
          } as React.CSSProperties
        }
      />
    </div>
  );
};
