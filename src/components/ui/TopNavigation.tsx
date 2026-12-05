import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Menu, X, Box, Sparkles } from 'lucide-react';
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
}

const NAV_ITEMS = [
  { id: 'about', label: 'About', zoneIndex: 1 },
  { id: 'skills', label: 'Skills', zoneIndex: 2 },
  { id: 'projects', label: 'Projects', zoneIndex: 4 },
  { id: 'services', label: 'Services', zoneIndex: 5 },
  { id: 'contact', label: 'Contact', zoneIndex: 7 },
];

export const TopNavigation: React.FC<TopNavigationProps> = ({
  activeZone,
  audioEnabled,
  onToggleAudio,
  lite2D,
  webglAvailable,
  onToggleLite2D,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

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
    <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="obsidian-glass pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 sm:px-5">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => handleNavigate('arrival')}
          className="flex items-center gap-2.5 rounded-lg text-left"
          aria-label="Nova Slayer — return to Zone 01 Arrival"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-400/40 bg-blue-500/15 font-mono text-xs font-semibold tracking-tight text-blue-300">
            NS
          </span>
          <span className="font-display text-sm font-semibold tracking-[0.12em] text-white uppercase">
            NOVA <span className="text-blue-400">SLAYER</span>
          </span>
        </button>

        {/* Desktop links */}
        <nav aria-label="Primary world navigation" className="hidden items-center gap-1 md:flex">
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
                  'rounded-lg px-3 py-1.5 font-mono text-xs tracking-wider uppercase transition-colors',
                  isCurrent
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Controls: Audio toggle, 3D/2D quality toggle, mobile menu */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {webglAvailable && (
            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                onToggleLite2D();
              }}
              aria-pressed={lite2D}
              title={lite2D ? 'Switch to 3D Universe' : 'Switch to Lightweight 2D Mode'}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 font-mono text-[0.7rem] text-slate-300 transition-colors hover:border-blue-400/50 hover:text-white"
            >
              {lite2D ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                  <span className="hidden sm:inline">3D</span>
                </>
              ) : (
                <>
                  <Box className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                  <span className="hidden sm:inline">2D</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Mute ambient spatial audio' : 'Enable ambient spatial audio'}
            className={cn(
              'flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[0.7rem] transition-colors',
              audioEnabled
                ? 'border-blue-400/50 bg-blue-500/20 text-blue-200'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
            )}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{audioEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-world-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-200 md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile responsive navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-world-nav"
          aria-label="Mobile world navigation"
          className="obsidian-glass pointer-events-auto mx-auto mt-2 flex max-w-7xl flex-col gap-1 rounded-2xl p-3 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeZone === item.zoneIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left font-mono text-xs tracking-wider uppercase transition-colors',
                  isCurrent
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'text-slate-200 hover:bg-white/5'
                )}
              >
                <span>{item.label}</span>
                <span className="text-[0.65rem] text-slate-400">ZONE 0{item.zoneIndex + 1}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
