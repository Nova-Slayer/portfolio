import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { PROJECTS, type ProjectGroup, type ProjectItem } from '../../data/portfolioData';
import { cn } from '../../lib/utils';
import { ambientAudio } from '../../audio/ambientAudio';
import { setCameraFocusOffset, worldMotion } from '../../state/worldStore';
import { GitHubMark } from '../ui/BrandIcons';
import { ObsidianBentoCard } from '../ui/ObsidianBentoCard';

const MiniProjectPreview = lazy(() => import('../../world/MiniProjectPreview'));

type FilterKey = 'all' | ProjectGroup;

const PROJECT_FILTERS: Array<{ id: FilterKey; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'security', label: 'Security' },
  { id: 'web', label: 'Web & Discord' },
];

interface ProjectsSectionProps {
  onInspectProject: (project: ProjectItem) => void;
  onLayoutChange?: () => void;
  webglAvailable: boolean;
  reducedMotion: boolean;
  modalOpen: boolean;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onInspectProject,
  onLayoutChange,
  webglAvailable,
  reducedMotion,
  modalOpen,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem>(PROJECTS[0]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isDesktopPreview, setIsDesktopPreview] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktopPreview(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.group === filter);
  }, [filter]);

  const handleSelectFilter = (nextFilter: FilterKey) => {
    setFilter(nextFilter);
    ambientAudio.playSelect();
    const nextList =
      nextFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.group === nextFilter);
    if (nextList.length > 0 && !nextList.some((p) => p.id === activeProject.id)) {
      setActiveProject(nextList[0]);
    }
    window.setTimeout(() => onLayoutChange?.(), 260);
  };

  const handleToggleDetails = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
    ambientAudio.playSelect();
    window.setTimeout(() => onLayoutChange?.(), 220);
  };

  const handleFocusProject = (project: ProjectItem) => {
    setActiveProject(project);
    worldMotion.hoveredProjectId = project.id;
    ambientAudio.playHover();
    setCameraFocusOffset([0.28, 0.14, 0.3], [0, 0, -0.4], 2400);
  };

  return (
    <section
      id="section-projects"
      data-zone="3"
      aria-labelledby="projects-heading"
      className="relative px-4 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-6xl">
        <div
          data-rule-draw
          aria-hidden="true"
          className="h-px w-full origin-left bg-white/12"
        />

        <div className="pointer-events-auto flex flex-col justify-between gap-6 pt-10 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                Selected Projects
              </div>
              <span aria-hidden="true" className="font-mono text-[10px] text-zinc-600">
                04
              </span>
            </div>
            <div className="mt-3 overflow-hidden">
              <h2
                id="projects-heading"
                data-line-reveal
                className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
              >
                Recent <span className="chrome-shimmer-text">Web &amp; Tooling Builds</span>
              </h2>
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            data-reveal
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/12 bg-[#07070b]/85 p-1.5"
          >
            {PROJECT_FILTERS.map((item) => {
              const isCurrent = filter === item.id;
              const count =
                item.id === 'all'
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.group === item.id).length;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isCurrent}
                  onClick={() => handleSelectFilter(item.id)}
                  onMouseEnter={() => ambientAudio.playHover()}
                  className={cn(
                    'fluid-interactive relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em]',
                    isCurrent ? 'font-semibold text-[#030305]' : 'text-zinc-400 hover:text-zinc-100'
                  )}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  <span
                    className={cn(
                      'relative z-10 text-[10px] tabular-nums',
                      isCurrent ? 'text-zinc-700' : 'text-zinc-600'
                    )}
                  >
                    0{count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Studio Bento Grid + Sticky Interactive Preview Console */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div data-slide-left className="pointer-events-auto lg:col-span-7">
            <div className="grid gap-5 sm:grid-cols-2">
              {filteredProjects.map((project, idx) => {
                const isSelected = activeProject.id === project.id;
                const isExpanded = expandedId === project.id;
                const spanFull =
                  filteredProjects.length === 1 ||
                  idx === 0 ||
                  (filteredProjects.length % 2 === 1 && idx === filteredProjects.length - 1);

                return (
                  <motion.div
                    key={project.id}
                    layout={!reducedMotion ? 'position' : false}
                    transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                    className={cn('swiss-panel-enter', spanFull ? 'sm:col-span-2' : '')}
                  >
                    <ObsidianBentoCard
                      as="article"
                      tilt
                      active={isSelected}
                      onMouseEnter={() => handleFocusProject(project)}
                      onMouseLeave={() => {
                        worldMotion.hoveredProjectId = null;
                      }}
                      className="h-full p-6"
                    >
                      <div className="flex h-full flex-col justify-between gap-5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-xs tabular-nums text-zinc-500">
                                {project.index}
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                                {project.category}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                              {project.status === 'Live' && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                              )}
                              <span>{project.status}</span>
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveProject(project);
                              ambientAudio.playSelect();
                              onInspectProject(project);
                            }}
                            className="mt-3 block text-left font-display text-2xl font-bold tracking-tight text-zinc-100 transition-transform duration-300 ease-out hover:translate-x-1 hover:text-white focus:outline-none"
                          >
                            {project.name}
                          </button>

                          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                            {project.description}
                          </p>

                          {isExpanded && (
                            <div className="swiss-panel-enter mt-3 border-l border-[#9bb4ff]/45 pl-3 text-xs leading-relaxed text-zinc-300">
                              {project.details}
                            </div>
                          )}
                        </div>

                        <div className="space-y-4 border-t border-white/10 pt-4">
                          <div className="flex flex-wrap gap-1.5">
                            {project.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveProject(project);
                                ambientAudio.playSelect();
                                onInspectProject(project);
                              }}
                              className="fluid-interactive inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Preview</span>
                            </button>

                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => handleToggleDetails(project.id)}
                              className="fluid-interactive inline-flex min-h-9 items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 hover:border-white/30 hover:text-zinc-100"
                            >
                              <span>Notes</span>
                              <ChevronDown
                                className={cn(
                                  'h-3.5 w-3.5 transition-transform duration-200',
                                  isExpanded ? 'rotate-180' : ''
                                )}
                              />
                            </button>

                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => ambientAudio.playSelect()}
                                className="fluid-interactive inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:-translate-y-0.5 hover:border-white/40 hover:text-white"
                              >
                                <GitHubMark className="h-3.5 w-3.5" />
                                <span>GitHub</span>
                              </a>
                            )}

                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => ambientAudio.playSelect()}
                                className="fluid-interactive group/live inline-flex min-h-9 items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                              >
                                <span>Live Site</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                              </a>
                            )}

                            {project.isCurrentSite && (
                              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#9bb4ff]/35 bg-[#9bb4ff]/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9bb4ff]">
                                <span aria-hidden="true" className="hud-pulse-dot h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                                <span>Active Here</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </ObsidianBentoCard>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Desktop Sticky 3D Preview Panel inside Bento Card */}
          <aside data-scroll-scale className="pointer-events-auto hidden lg:col-span-5 lg:block">
            <div data-clip-reveal className="sticky top-28">
              <ObsidianBentoCard tilt className="p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span key={activeProject.id} className="swiss-panel-enter truncate font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    {activeProject.index} — {activeProject.category}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const cur = filteredProjects.findIndex((p) => p.id === activeProject.id);
                        const prev = filteredProjects[(cur - 1 + filteredProjects.length) % filteredProjects.length];
                        if (prev) handleFocusProject(prev);
                      }}
                      aria-label="Previous featured project"
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:border-white/35 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = filteredProjects.findIndex((p) => p.id === activeProject.id);
                        const next = filteredProjects[(cur + 1) % filteredProjects.length];
                        if (next) handleFocusProject(next);
                      }}
                      aria-label="Next featured project"
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:border-white/35 hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="relative mt-4 h-64 w-full overflow-hidden rounded-xl border border-white/10 bg-[#040406]">
                  {isDesktopPreview && webglAvailable && !modalOpen ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-500">
                          Loading Preview…
                        </div>
                      }
                    >
                      <MiniProjectPreview
                        kind={activeProject.sculpture}
                        color={activeProject.accentColor}
                        reducedMotion={reducedMotion}
                      />
                    </Suspense>
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-500">
                      {activeProject.name}
                    </div>
                  )}
                </div>

                <div key={activeProject.id} className="swiss-panel-enter mt-5 space-y-3">
                  <h3 className="font-display text-2xl font-bold text-white">
                    {activeProject.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {activeProject.details}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        ambientAudio.playSelect();
                        onInspectProject(activeProject);
                      }}
                      className="fluid-interactive inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Open Preview</span>
                    </button>

                    {activeProject.githubUrl && (
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fluid-interactive inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:-translate-y-0.5 hover:border-white/45 hover:text-white"
                      >
                        <GitHubMark className="h-3.5 w-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </ObsidianBentoCard>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
