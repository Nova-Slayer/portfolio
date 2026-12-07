import React from 'react';
import { Check } from 'lucide-react';

interface StudioToastProps {
  message: string | null;
}

/**
 * Lightweight monochrome notification pill for copy, command & audio feedback.
 */
export const StudioToast: React.FC<StudioToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[110] flex justify-center px-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-end"
    >
      <div className="swiss-panel-enter chrome-surface inline-flex items-center gap-2.5 rounded-full px-4 py-2 font-mono text-xs text-zinc-100 shadow-2xl">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-zinc-100 text-[#030305]">
          <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
};
