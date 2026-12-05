import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

interface TextScrambleProps {
  children: string;
  className?: string;
  durationMs?: number;
  trigger?: boolean;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_';

/**
 * 21st.dev / @ibelick inspired kinetic monospace character scramble.
 * Automatically short-circuits to final text under prefers-reduced-motion.
 */
export const TextScramble: React.FC<TextScrambleProps> = ({
  children,
  className,
  durationMs = 520,
  trigger = true,
  as: Tag = 'span',
}) => {
  const [displayText, setDisplayText] = useState(children);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!trigger || reduced) {
      setDisplayText(children);
      return;
    }

    let frame = 0;
    const stepMs = 32;
    const totalSteps = Math.max(6, Math.round(durationMs / stepMs));
    let timer = 0;

    const tick = () => {
      frame += 1;
      const progress = frame / totalSteps;
      let next = '';
      for (let i = 0; i < children.length; i += 1) {
        const ch = children[i];
        if (ch === ' ') {
          next += ' ';
        } else if (progress * children.length > i) {
          next += ch;
        } else {
          next += CHARS[Math.floor(Math.random() * CHARS.length)];
        }
      }
      setDisplayText(next);
      if (frame < totalSteps) {
        timer = window.setTimeout(tick, stepMs);
      } else {
        setDisplayText(children);
      }
    };

    timer = window.setTimeout(tick, stepMs);
    return () => window.clearTimeout(timer);
  }, [children, durationMs, trigger]);

  return <Tag className={cn(className)}>{displayText}</Tag>;
};
