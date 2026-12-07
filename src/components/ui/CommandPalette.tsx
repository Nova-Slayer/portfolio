import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Copy,
  Eye,
  Monitor,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BRAND_PROFILE,
  PROJECTS,
  SOCIAL_CHANNELS,
  WORLD_ZONES,
  type ProjectItem,
} from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';

interface CommandAction {
  id: string;
  group: 'Navigate' | 'Projects' | 'Actions';
  label: string;
  hint: string;
  keywords: string;
  icon: 'compass' | 'eye' | 'copy' | 'audio' | 'mode' | 'link';
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onInspectProject: (project: ProjectItem) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  lite2D: boolean;
  webglAvailable: boolean;
  onToggleLite2D: () => void;
  onNotify: (msg: string) => void;
  reducedMotion: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onInspectProject,
  audioEnabled,
  onToggleAudio,
  lite2D,
  webglAvailable,
  onToggleLite2D,
  onNotify,
  reducedMotion,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const actions = useMemo<CommandAction[]>(() => {
    const navActions: CommandAction[] = WORLD_ZONES.map((z) => ({
      id: `nav-${z.id}`,
      group: 'Navigate',
      label: `Go to ${z.navLabel}`,
      hint: z.code,
      keywords: `${z.navLabel} ${z.title} ${z.subtitle} section`,
      icon: 'compass',
      run: () => {
        scrollToZone(z.id);
        onNotify(`Jumped to ${z.navLabel}`);
      },
    }));

    const projectActions: CommandAction[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: `Inspect ${p.name}`,
      hint: p.technologies.slice(0, 2).join(' · '),
      keywords: `${p.name} ${p.category} ${p.technologies.join(' ')}`,
      icon: 'eye',
      run: () => {
        onInspectProject(p);
      },
    }));

    const quickActions: CommandAction[] = [
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: 'Copy Email Address',
        hint: BRAND_PROFILE.email,
        keywords: 'copy email mail contact chandan',
        icon: 'copy',
        run: async () => {
          try {
            await navigator.clipboard.writeText(BRAND_PROFILE.email);
            onNotify('Email copied to clipboard');
          } catch {
            window.location.href = `mailto:${BRAND_PROFILE.email}`;
          }
        },
      },
      {
        id: 'act-audio',
        group: 'Actions',
        label: audioEnabled ? 'Mute Ambient Sound' : 'Enable Ambient Sound',
        hint: audioEnabled ? 'Active' : 'Muted',
        keywords: 'sound audio music mute volume',
        icon: 'audio',
        run: () => {
          onToggleAudio();
          onNotify(audioEnabled ? 'Audio muted' : 'Ambient sound enabled');
        },
      },
    ];

    if (webglAvailable) {
      quickActions.push({
        id: 'act-mode',
        group: 'Actions',
        label: lite2D ? 'Switch to 3D Mode' : 'Switch to Lite 2D Mode',
        hint: lite2D ? '3D Scene' : 'Lightweight',
        keywords: '3d webgl lite performance mode',
        icon: 'mode',
        run: () => {
          onToggleLite2D();
          onNotify(lite2D ? '3D scene active' : 'Lightweight mode active');
        },
      });
    }

    const github = SOCIAL_CHANNELS.find((c) => c.id === 'github');
    if (github) {
      quickActions.push({
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub Profile',
        hint: '@Nova-Slayer',
        keywords: 'github repos code open source',
        icon: 'link',
        run: () => {
          window.open(github.href, '_blank', 'noopener,noreferrer');
        },
      });
    }

    const discord = SOCIAL_CHANNELS.find((c) => c.id === 'discord');
    if (discord) {
      quickActions.push({
        id: 'act-discord',
        group: 'Actions',
        label: 'Open Discord Community',
        hint: 'Invite',
        keywords: 'discord community server chat',
        icon: 'link',
        run: () => {
          window.open(discord.href, '_blank', 'noopener,noreferrer');
        },
      });
    }

    return [...navActions, ...projectActions, ...quickActions];
  }, [audioEnabled, lite2D, onInspectProject, onNotify, onToggleAudio, onToggleLite2D, webglAvailable]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery('');
      dialog.removeAttribute('data-closing');
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    const handleCancel = (e: Event) => {
      e.preventDefault();
      if (reducedMotion || !dialog.open) {
        dialog.close();
        onClose();
        return;
      }
      dialog.close();
      onClose();
    };
    const handleBackdropClick = (e: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inside) {
        dialog.close();
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose, reducedMotion]);

  const executeItem = (item: CommandAction) => {
    ambientAudio.playSelect();
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    onClose();
    window.setTimeout(() => item.run(), 30);
  };

  useEffect(() => {
    if (!open) return;
    const activeItem = filtered[activeIndex];
    if (!activeItem) return;
    const optEl = document.getElementById(`cmd-opt-${activeItem.id}`);
    optEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, filtered, open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      const target = filtered[activeIndex];
      if (target) {
        e.preventDefault();
        executeItem(target);
      }
    }
  };

  const renderIcon = (kind: CommandAction['icon']) => {
    switch (kind) {
      case 'compass':
        return <Compass className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'eye':
        return <Eye className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'copy':
        return <Copy className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'audio':
        return audioEnabled ? (
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        );
      case 'mode':
        return <Monitor className="h-3.5 w-3.5" aria-hidden="true" />;
      default:
        return <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />;
    }
  };

  const activeItem = filtered[activeIndex];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Quick command menu"
      onKeyDown={handleKeyDown}
      className="exhibition-dialog command-dialog relative shadow-2xl"
    >
      <div className="flex max-h-[min(82svh,36rem)] flex-col bg-[#08090d]">
        {/* Search Bar */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, open project, or run action..."
            aria-label="Search commands"
            aria-controls="command-palette-list"
            aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            aria-label="Close command menu"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/12 text-zinc-400 transition-colors hover:border-white/35 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Filterable Command Results */}
        <div
          ref={listRef}
          id="command-palette-list"
          role="listbox"
          aria-label="Available commands"
          className="flex-1 overflow-y-auto px-2 py-2 sm:px-3"
        >
          {filtered.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs text-zinc-500">
              No matching command for “{query}”
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      id={`cmd-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeItem(item)}
                      className={cn(
                        'relative flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150',
                        isActive
                          ? 'bg-white/[0.09] text-white'
                          : 'text-zinc-300 hover:bg-white/[0.04]'
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2 bottom-2 left-0 w-0.5 rounded-r bg-zinc-100"
                        />
                      )}
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-md border',
                            isActive
                              ? 'border-white/30 bg-white/10 text-white'
                              : 'border-white/10 bg-white/[0.02] text-zinc-400'
                          )}
                        >
                          {renderIcon(item.icon)}
                        </span>
                        <div>
                          <div className="text-sm font-medium">{item.label}</div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                            {item.group}
                          </div>
                        </div>
                      </div>

                      <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline">
                        {item.hint}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Key Hints */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#050508] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 sm:px-5">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>Nova Slayer</span>
        </div>
      </div>
    </dialog>
  );
};
