import React, { useRef } from 'react';
import { cn } from '../../lib/utils';

interface ObsidianBentoCardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: 'div' | 'article' | 'aside' | 'li';
  tilt?: boolean;
  active?: boolean;
}

/**
 * Studio Bento card featuring zero-re-render pointer-tracked metallic spotlight sheen,
 * perimeter specular catchlight, and optional subtle 3D perspective tilt on fine pointers.
 */
export const ObsidianBentoCard: React.FC<ObsidianBentoCardProps> = ({
  children,
  as: Tag = 'div',
  className,
  tilt = false,
  active = false,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    ref.current.style.setProperty('--mx', `${px.toFixed(1)}%`);
    ref.current.style.setProperty('--my', `${py.toFixed(1)}%`);

    if (tilt) {
      const rx = ((50 - py) / 50) * 2.2;
      const ry = ((px - 50) / 50) * 2.2;
      ref.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      ref.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    onPointerLeave?.(e);
    if (!ref.current || !tilt) return;
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-tilt={tilt ? 'true' : undefined}
      data-active={active ? 'true' : undefined}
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
