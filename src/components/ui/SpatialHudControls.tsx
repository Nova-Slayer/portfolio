import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Mail,
  Send,
  X,
} from 'lucide-react';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  SOCIAL_CHANNELS,
  TECH_NODES,
  WORLD_ZONES,
  type ProjectItem,
  type SocialChannel,
} from '../../data/portfolioData';
import { cn } from '../../lib/utils';
import { ambientAudio } from '../../audio/ambientAudio';
import {
  scrollToZone,
  type AboutSpatialTab,
  type ProjectFilterKey,
  type SkillsSpatialTab,
} from '../../state/worldStore';
import type { SpatialSelectionState } from '../../world/SpatialInfoWorld';
import {
  DiscordMark,
  FacebookMark,
  GitHubMark,
  InstagramMark,
  YouTubeMark,
} from './BrandIcons';

const renderSocialMark = (kind: SocialChannel['kind']) => {
  switch (kind) {
    case 'github':
      return <GitHubMark className="h-3.5 w-3.5" />;
    case 'youtube':
      return <YouTubeMark className="h-3.5 w-3.5" />;
    case 'discord':
      return <DiscordMark className="h-3.5 w-3.5" />;
    case 'instagram':
      return <InstagramMark className="h-3.5 w-3.5" />;
    case 'facebook':
      return <FacebookMark className="h-3.5 w-3.5" />;
    default:
      return <Mail className="h-3.5 w-3.5" />;
  }
};

const PROJECT_FILTERS: Array<{ id: ProjectFilterKey; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'security', label: 'Security' },
  { id: 'web', label: 'Web' },
];

interface SpatialHudControlsProps {
  activeZone: number;
  entered: boolean;
  settled: boolean;
  selection: SpatialSelectionState;
  onSelectAboutTab: (tab: AboutSpatialTab) => void;
  onSelectSkillsTab: (tab: SkillsSpatialTab) => void;
  onSelectSkillIndex: (idx: number) => void;
  onSelectTechIndex: (idx: number) => void;
  onSelectServiceIndex: (idx: number) => void;
  onSelectProjectFilter: (filter: ProjectFilterKey) => void;
  onSelectProjectIndex: (idx: number) => void;
  onInspectProject: (project: ProjectItem) => void;
  onSelectJourneyIndex: (idx: number) => void;
  onHighlightContact: (social: SocialChannel) => void;
  onCopyEmail: () => void;
}

/**
 * Minimal floating obsidian spatial HUD anchored cleanly at the bottom periphery,
 * leaving the 3D Chrome planet & 3D spatial information unobstructed while keeping
 * every filter, link, modal trigger, Quick Draft, and accessibility action active.
 */
export const SpatialHudControls: React.FC<SpatialHudControlsProps> = ({
  activeZone,
  entered,
  settled,
  selection,
  onSelectAboutTab,
  onSelectSkillsTab,
  onSelectSkillIndex,
  onSelectTechIndex,
  onSelectServiceIndex,
  onSelectProjectFilter,
  onSelectProjectIndex,
  onInspectProject,
  onSelectJourneyIndex,
  onHighlightContact,
  onCopyEmail,
}) => {
  const [copied, setCopied] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const filteredProjects =
    selection.projectFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.group === selection.projectFilter);

  const activeProject = PROJECTS[selection.selectedProjectIndex] ?? PROJECTS[0];
  const selectedSocial =
    SOCIAL_CHANNELS.find((s) => s.id === selection.selectedContactId) ?? SOCIAL_CHANNELS[0];

  const handleCopy = () => {
    onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const draftHref = `mailto:${BRAND_PROFILE.email}?subject=${encodeURIComponent(
    subject.trim() || 'Project Inquiry — Nova Slayer Portfolio'
  )}&body=${encodeURIComponent(message.trim())}`;

  const prevZone = activeZone > 0 ? WORLD_ZONES[activeZone - 1] : null;
  const currentZone = WORLD_ZONES[activeZone] ?? WORLD_ZONES[0];
  const nextZone = activeZone < WORLD_ZONES.length - 1 ? WORLD_ZONES[activeZone + 1] : null;

  return (
    <div
      data-chrome-stage={!settled && entered ? 'entering' : 'settled'}
      className={cn(
        'chrome-dock-enter pointer-events-none fixed inset-x-0 bottom-3 z-40 flex flex-col items-center gap-2 px-3 sm:bottom-[4.55rem]',
        !entered && !settled ? 'opacity-0' : 'opacity-100'
      )}
    >
      {/* Spatial Journey Compass: Always shows where section came from & what comes next */}
      <div className="chrome-surface pointer-events-auto flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
        {prevZone ? (
          <button
            type="button"
            onClick={() => {
              ambientAudio.playSelect();
              scrollToZone(prevZone.id);
            }}
            className="text-zinc-400 transition-colors hover:text-white"
          >
            ↑ {prevZone.navLabel}
          </button>
        ) : (
          <span className="text-zinc-600">START</span>
        )}
        <span className="text-zinc-700">/</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-100 tabular-nums">
          <span aria-hidden="true" className="hud-pulse-dot h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
          {currentZone.code} {currentZone.navLabel}
        </span>
        <span className="text-zinc-700">/</span>
        {nextZone ? (
          <button
            type="button"
            onClick={() => {
              ambientAudio.playSelect();
              scrollToZone(nextZone.id);
            }}
            className="text-[#9bb4ff] transition-colors hover:text-white"
          >
            {nextZone.navLabel} ↓
          </button>
        ) : (
          <span className="text-zinc-500">END</span>
        )}
      </div>

      {/* Floating Quick Draft Popover (Zone 5 Contact) */}
      {activeZone === 5 && draftOpen && (
        <div className="chrome-surface swiss-panel-enter pointer-events-auto w-full max-w-md rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-300 uppercase">
              Quick Draft · {BRAND_PROFILE.email}
            </span>
            <button
              type="button"
              onClick={() => setDraftOpen(false)}
              aria-label="Close Quick Draft"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/12 text-zinc-400 hover:text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <input
              id="quick-draft-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Discord Bot / Website Collaboration"
              aria-label="Subject"
              className="w-full rounded-lg border border-white/12 bg-[#040407] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
            />
            <textarea
              id="quick-draft-body"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me what you're building..."
              aria-label="Message"
              className="w-full resize-none rounded-lg border border-white/12 bg-[#040407] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
            />
            <div className="flex justify-end">
              <a
                href={draftHref}
                onClick={() => ambientAudio.playSelect()}
                className="fluid-interactive inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#030305] uppercase hover:bg-white"
              >
                <Send className="h-3 w-3" aria-hidden="true" />
                <span>Send via Mail App</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Minimal Floating Action Strip */}
      <div
        role="region"
        aria-label="Interactive spatial section controls"
        className="chrome-surface pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2.5 py-1.5 shadow-2xl sm:rounded-full"
      >
        <div
          key={`hud-zone-${activeZone}`}
          className="swiss-panel-enter flex max-w-full flex-wrap items-center justify-center gap-1.5"
        >
          {activeZone === 0 && (
          <>
            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                scrollToZone('projects');
              }}
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#030305] uppercase hover:bg-white"
            >
              <span>View Projects</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                scrollToZone('contact');
              }}
              className="fluid-interactive rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase hover:border-white/40 hover:text-white"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy email address"
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 uppercase hover:border-white/35 hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-[#9bb4ff]" /> : <Copy className="h-3 w-3" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy Email'}</span>
            </button>

            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:inline-block" />

            <div className="flex items-center gap-1.5">
              {SOCIAL_CHANNELS.map((social) => {
                const isExternal = social.href.startsWith('http');
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={`${social.label}: ${social.handle}`}
                    title={`${social.label} — ${social.handle}`}
                    onClick={() => ambientAudio.playSelect()}
                    className="fluid-interactive inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.02] text-zinc-300 hover:border-white/40 hover:text-white"
                  >
                    {renderSocialMark(social.kind)}
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                scrollToZone('about');
              }}
              aria-label="Scroll down to About section"
              className="fluid-interactive inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase hover:border-white/35 hover:text-white"
            >
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
              <span className="hidden md:inline">Scroll</span>
            </button>
          </>
        )}

        {activeZone === 1 && (
          <>
            {(['bio', 'profile'] as AboutSpatialTab[]).map((tab) => {
              const active = selection.aboutTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    ambientAudio.playSelect();
                    onSelectAboutTab(tab);
                  }}
                  className={cn(
                    'fluid-interactive relative rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase',
                    active
                      ? 'font-semibold text-[#030305]'
                      : 'border border-white/12 text-zinc-300 hover:border-white/35 hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-about-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">{tab === 'bio' ? 'Background Bio' : 'Quick Profile'}</span>
                </button>
              );
            })}
            <span className="hidden font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase sm:inline">
              · {BRAND_PROFILE.education}
            </span>
          </>
        )}

        {activeZone === 2 && (
          <>
            <div className="flex items-center gap-1 rounded-full border border-white/10 p-0.5">
              {(['skills', 'stack', 'services'] as SkillsSpatialTab[]).map((tab) => {
                const active = selection.skillsTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      ambientAudio.playSelect();
                      onSelectSkillsTab(tab);
                    }}
                    className={cn(
                      'relative rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors',
                      active ? 'font-semibold text-[#030305]' : 'text-zinc-400 hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="hud-skills-tab-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-zinc-100"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1">
              {selection.skillsTab === 'skills' &&
                SKILL_NODES.map((skill, idx) => (
                  <button
                    key={skill.id}
                    type="button"
                    aria-pressed={idx === selection.selectedSkillIndex}
                    onClick={() => {
                      ambientAudio.playSelect();
                      onSelectSkillIndex(idx);
                    }}
                    className={cn(
                      'rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                      idx === selection.selectedSkillIndex
                        ? 'border border-white/40 bg-white/12 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    )}
                  >
                    {skill.name.replace(' (Basic)', '')}
                    {skill.progress !== undefined ? ` ${skill.progress}%` : ''}
                  </button>
                ))}

              {selection.skillsTab === 'stack' &&
                TECH_NODES.map((tech, idx) => (
                  <button
                    key={tech.id}
                    type="button"
                    aria-pressed={idx === selection.selectedTechIndex}
                    onClick={() => {
                      ambientAudio.playSelect();
                      onSelectTechIndex(idx);
                    }}
                    className={cn(
                      'rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                      idx === selection.selectedTechIndex
                        ? 'border border-white/40 bg-white/12 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    )}
                  >
                    {tech.name}
                  </button>
                ))}

              {selection.skillsTab === 'services' &&
                SERVICES.map((srv, idx) => (
                  <button
                    key={srv.id}
                    type="button"
                    aria-pressed={idx === selection.selectedServiceIndex}
                    onClick={() => {
                      ambientAudio.playSelect();
                      onSelectServiceIndex(idx);
                    }}
                    className={cn(
                      'rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                      idx === selection.selectedServiceIndex
                        ? 'border border-white/40 bg-white/12 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    )}
                  >
                    {srv.index} {srv.title.split(' ')[0]}
                  </button>
                ))}
            </div>
          </>
        )}

        {activeZone === 3 && (
          <>
            <div role="group" aria-label="Filter projects" className="flex items-center gap-1 rounded-full border border-white/10 p-0.5">
              {PROJECT_FILTERS.map((f) => {
                const active = selection.projectFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      ambientAudio.playSelect();
                      onSelectProjectFilter(f.id);
                    }}
                    className={cn(
                      'relative rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors',
                      active ? 'font-semibold text-[#030305]' : 'text-zinc-400 hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="hud-proj-filter-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-zinc-100"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => {
                  ambientAudio.playSelect();
                  const curInFiltered = filteredProjects.findIndex((p) => p.id === activeProject.id);
                  const next =
                    filteredProjects[(curInFiltered - 1 + filteredProjects.length) % filteredProjects.length] ??
                    PROJECTS[0];
                  onSelectProjectIndex(PROJECTS.findIndex((p) => p.id === next.id));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 text-zinc-300 hover:border-white/40 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-zinc-100 uppercase">
                {activeProject.name}
              </span>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => {
                  ambientAudio.playSelect();
                  const curInFiltered = filteredProjects.findIndex((p) => p.id === activeProject.id);
                  const next =
                    filteredProjects[(curInFiltered + 1) % filteredProjects.length] ?? PROJECTS[0];
                  onSelectProjectIndex(PROJECTS.findIndex((p) => p.id === next.id));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 text-zinc-300 hover:border-white/40 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                ambientAudio.playSelect();
                onInspectProject(activeProject);
              }}
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#030305] uppercase hover:bg-white"
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>Preview</span>
            </button>

            {activeProject.githubUrl && (
              <a
                href={activeProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => ambientAudio.playSelect()}
                className="fluid-interactive inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-200 uppercase hover:border-white/40 hover:text-white"
              >
                <GitHubMark className="h-3 w-3" />
                <span>GitHub</span>
              </a>
            )}

            {activeProject.liveUrl && (
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => ambientAudio.playSelect()}
                className="fluid-interactive inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#9bb4ff] uppercase hover:border-[#9bb4ff]/60 hover:text-white"
              >
                <span>Live</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}

            {activeProject.isCurrentSite && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9bb4ff]/30 bg-[#9bb4ff]/10 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#9bb4ff] uppercase">
                <span aria-hidden="true" className="hud-pulse-dot h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                <span>Live Here</span>
              </span>
            )}
          </>
        )}

        {activeZone === 4 && (
          <div className="flex flex-wrap items-center justify-center gap-1">
            {JOURNEY_STEPS.map((step, idx) => {
              const active = idx === selection.selectedJourneyIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    ambientAudio.playSelect();
                    onSelectJourneyIndex(idx);
                  }}
                  className={cn(
                    'relative rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors',
                    active
                      ? 'font-semibold text-[#030305]'
                      : 'border border-white/10 text-zinc-400 hover:border-white/35 hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-journey-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">0{idx + 1} · {step.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        )}

        {activeZone === 5 && (
          <>
            <span className="hidden items-center gap-1.5 px-2 font-mono text-[10px] tracking-[0.12em] text-zinc-400 uppercase md:inline-flex">
              <Clock className="h-3 w-3 text-[#9bb4ff]" aria-hidden="true" />
              <span>{selection.istTime} IST</span>
            </span>

            <a
              href={`mailto:${BRAND_PROFILE.email}`}
              onClick={() => ambientAudio.playSelect()}
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#030305] uppercase hover:bg-white"
            >
              <Mail className="h-3 w-3" aria-hidden="true" />
              <span>Email</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase hover:border-white/40 hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-[#9bb4ff]" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              aria-expanded={draftOpen}
              onClick={() => {
                ambientAudio.playSelect();
                setDraftOpen((p) => !p);
              }}
              className="fluid-interactive inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase hover:border-white/40 hover:text-white"
            >
              <Send className="h-3 w-3" aria-hidden="true" />
              <span>Quick Draft</span>
            </button>

            {selectedSocial.href.startsWith('http') && (
              <a
                href={selectedSocial.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => ambientAudio.playSelect()}
                className="fluid-interactive inline-flex items-center gap-1 rounded-full border border-[#9bb4ff]/45 bg-[#9bb4ff]/12 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#9bb4ff] uppercase hover:border-[#9bb4ff] hover:text-white"
              >
                <span>Open {selectedSocial.label}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}

            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:inline-block" />

            <div className="flex items-center gap-1.5">
              {SOCIAL_CHANNELS.map((social) => {
                const isExternal = social.href.startsWith('http');
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={`${social.label}: ${social.handle}`}
                    title={`${social.label} — ${social.handle}`}
                    onClick={() => {
                      ambientAudio.playSelect();
                      onHighlightContact(social);
                    }}
                    className={cn(
                      'fluid-interactive inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors sm:h-9 sm:w-9',
                      selection.selectedContactId === social.id
                        ? 'border-white/55 bg-white/15 text-white'
                        : 'border-white/12 bg-white/[0.02] text-zinc-300 hover:border-white/40 hover:text-white'
                    )}
                  >
                    {renderSocialMark(social.kind)}
                  </a>
                );
              })}
            </div>
          </>
        )}
        </div>
      </div>
    </div>
  );
};
