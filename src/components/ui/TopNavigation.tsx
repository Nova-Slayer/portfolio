import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, Volume2, VolumeX, X } from 'lucide-react';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';

interface TopNavigationProps {
  activeZone: number;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  lite2D: boolean;
  webglAvailable: boolean;
  onToggleLite2D: () => void;
  onOpenCommands: () => void;
  entered?: boolean;
  settled?: boolean;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About', zoneIndex: 1 },
  { id: 'skills', label: 'Skills', zoneIndex: 2 },
  { id: 'projects', label: 'Projects', zoneIndex: 3 },
  { id: 'journey', label: 'Journey', zoneIndex: 4 },
  { id: 'contact', label: 'Contact', zoneIndex: 5 },
];

export const TopNavigation: React.FC<TopNavigationProps> = ({
  activeZone,
  audioEnabled,
  onToggleAudio,
  lite2D,
  webglAvailable,
  onToggleLite2D,
  onOpenCommands,
  entered = true,
  settled = true,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const syncScroll = () => {
      const next = window.scrollY > 28;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [menuOpen]);

  const handleNavigate = (id: string) => {
    ambientAudio.playSelect();
    setMenuOpen(false);
    scrollToZone(id);
  };

  return (
    <header
      ref={headerRef}
      data-chrome-stage={!settled && entered ? 'entering' : 'settled'}
      className={cn(
        'chrome-nav-enter pointer-events-none fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300',
        scrolled
          ? 'border-white/[0.09] bg-[#030305]/88'
          : 'border-white/[0.04] bg-[#030305]/40',
        !entered && !settled ? 'opacity-0' : 'opacity-100'
      )}
    >
      <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <button
          type="button"
          onClick={() => handleNavigate('arrival')}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-80"
          aria-label="Nova Slayer — return to top"
        >
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-zinc-100 uppercase">
            NOVA SLAYER
          </span>
        </button>

        <nav aria-label="Primary portfolio navigation" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeZone === item.zoneIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                onPointerEnter={() => ambientAudio.playHover()}
                aria-current={isCurrent ? 'location' : undefined}
                className={cn(
                  'relative py-1 font-mono text-[0.72rem] tracking-[0.18em] uppercase transition-colors',
                  isCurrent ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                )}
              >
                {item.label}
                {isCurrent && (
                  <motion.span
                    layoutId="top-nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-zinc-100"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Quick Command Menu Trigger */}
          <button
            type="button"
            onClick={() => {
              ambientAudio.playSelect();
              onOpenCommands();
            }}
            onPointerEnter={() => ambientAudio.playHover()}
            aria-label="Open quick command menu (Ctrl+K)"
            className="flex items-center gap-2 rounded border border-white/12 bg-white/[0.02] px-2.5 py-1 font-mono text-[0.68rem] tracking-wider text-zinc-300 uppercase transition-colors hover:border-white/35 hover:text-white"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline text-zinc-400">⌘K</span>
          </button>

          {webglAvailable && (
            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                onToggleLite2D();
              }}
              aria-pressed={lite2D}
              title={lite2D ? 'Enable 3D Chrome Scene' : 'Switch to Lightweight Fallback'}
              className="rounded border border-white/10 px-2.5 py-1 font-mono text-[0.68rem] tracking-wider text-zinc-300 uppercase transition-colors hover:border-white/30 hover:text-white"
            >
              {lite2D ? '3D Mode' : 'Lite'}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
            className={cn(
              'flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[0.68rem] tracking-wider uppercase transition-colors',
              audioEnabled
                ? 'border-white/30 bg-white/10 text-white'
                : 'border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-100'
            )}
          >
            {audioEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden items-end gap-0.5 sm:inline-flex" aria-hidden="true">
                  <span style={{ '--bar-delay': '0ms' } as React.CSSProperties} className="audio-wave-bar audio-wave-bar-active" />
                  <span style={{ '--bar-delay': '220ms' } as React.CSSProperties} className="audio-wave-bar audio-wave-bar-active" />
                  <span style={{ '--bar-delay': '440ms' } as React.CSSProperties} className="audio-wave-bar audio-wave-bar-active" />
                </span>
              </>
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{audioEnabled ? 'Audio' : 'Mute'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-world-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-8 w-8 items-center justify-center rounded border border-white/15 text-zinc-200 md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-world-nav"
            aria-label="Mobile portfolio navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto border-t border-white/10 bg-[#050507]/95 px-4 py-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-white/[0.06]">
              {NAV_ITEMS.map((item) => {
                const isCurrent = activeZone === item.zoneIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={cn(
                      'fluid-interactive flex items-center justify-between py-3 text-left font-mono text-xs tracking-[0.2em] uppercase',
                      isCurrent ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="text-[0.65rem] text-zinc-500">0{item.zoneIndex + 1}</span>
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
