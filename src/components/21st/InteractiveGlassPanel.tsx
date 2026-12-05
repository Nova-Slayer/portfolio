import React from 'react';
import { cn } from '../../lib/utils';
import { Spotlight } from './Spotlight';
import { BorderBeam } from './BorderBeam';

interface InteractiveGlassPanelProps {
  children: React.ReactNode;
  className?: string;
  spotlightSize?: number;
  tone?: 'blue' | 'violet';
  withBeam?: boolean;
}

/**
 * Refined obsidian museum glass container combining 21st.dev Spotlight and optional BorderBeam.
 */
export const InteractiveGlassPanel: React.FC<InteractiveGlassPanelProps> = ({
  children,
  className,
  spotlightSize = 260,
  tone = 'blue',
  withBeam = false,
}) => {
  return (
    <div
      className={cn(
        'obsidian-glass relative overflow-hidden rounded-2xl',
        className
      )}
    >
      <Spotlight size={spotlightSize} tone={tone} />
      {withBeam && <BorderBeam tone={tone} />}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
