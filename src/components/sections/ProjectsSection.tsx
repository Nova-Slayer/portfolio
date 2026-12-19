import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Download,
  Eye,
  Layers,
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

const DOSSIER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ProjectsSectionProps {
  onInspectProject: (project: ProjectItem) => void;
  onLayoutChange?: () => void;
  webglAvailable: boolean;
  reducedMotion: boolean;
  modalOpen: boolean;
}

function getCardSpanClass(total: number, project: ProjectItem, idx: number): string {
  if (total === 1) return 'md:col-span-2 lg:col-span-6';
  if (total === 2) return 'md:col-span-1 lg:col-span-3';
  if (total === 3) return 'md:col-span-1 lg:col-span-2';
  if (project.featured && idx < 2) return 'md:col-span-1 lg:col-span-3';
  return 'md:col-span-1 lg:col-span-2';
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
  const [isStageWebGLViewport, setIsStageWebGLViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsStageWebGLViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.group === filter);
  }, [filter]);

  const activeStageIndex = useMemo(() => {
    const idx = filteredProjects.findIndex((p) => p.id === activeProject.id);
    return idx >= 0 ? idx : 0;
  }, [filteredProjects, activeProject.id]);

  const stageProject = filteredProjects[activeStageIndex] ?? activeProject;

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

  const handleFocusProject = (project: ProjectItem) => {
    setActiveProject(project);
    worldMotion.hoveredProjectId = project.id;
    ambientAudio.playSelect();
    setCameraFocusOffset([0.28, 0.14, 0.3], [0, 0, -0.4], 2400);
  };

  const handleStepProject = (direction: -1 | 1) => {
    if (filteredProjects.length <= 1) return;
    const nextIndex =
      (activeStageIndex + direction + filteredProjects.length) % filteredProjects.length;
    handleFocusProject(filteredProjects[nextIndex]);
  };

  const handleStageTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleStepProject(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      handleStepProject(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleFocusProject(filteredProjects[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleFocusProject(filteredProjects[filteredProjects.length - 1]);
    }
  };

  const handleToggleDetails = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
    ambientAudio.playSelect();
    window.setTimeout(() => onLayoutChange?.(), 320);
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

        {/* Section Header + Category Filter Pill */}
        <div className="pointer-events-auto flex flex-col justify-between gap-6 pt-10 lg:flex-row lg:items-end">
          <div>
            <div
              data-reveal
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400"
            >
              Selected Works
            </div>
            <div className="mt-3 overflow-hidden">
              <h2
                id="projects-heading"
                data-line-reveal
                className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
              >
                Flagship Builds &amp;{' '}
                <span className="chrome-shimmer-text">Tooling Systems</span>
              </h2>
            </div>
          </div>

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
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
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
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier 1: Interactive Exhibition Stage (Responsive on Mobile & Desktop) */}
        <div
          data-clip-reveal
          className="pointer-events-auto mt-10"
          onMouseLeave={() => {
            worldMotion.hoveredProjectId = null;
            setCameraFocusOffset(null);
          }}
        >
          <ObsidianBentoCard tilt active className="p-5 sm:p-7">
            {/* Stage Switcher Bar */}
            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="Project showcase selector"
                onKeyDown={handleStageTabKeyDown}
                className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
              >
                {filteredProjects.map((project) => {
                  const isStageActive = stageProject.id === project.id;
                  return (
                    <button
                      key={project.id}
                      id={`stage-tab-${project.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isStageActive}
                      aria-controls="project-exhibition-panel"
                      tabIndex={isStageActive ? 0 : -1}
                      onClick={() => handleFocusProject(project)}
                      className={cn(
                        'fluid-interactive relative inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em]',
                        isStageActive
                          ? 'font-medium text-zinc-100'
                          : 'text-zinc-500 hover:text-zinc-200'
                      )}
                    >
                      {isStageActive && (
                        <motion.span
                          layoutId="project-stage-tab"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-full border border-white/25 bg-white/[0.08]"
                        />
                      )}
                      <span className="relative z-10 text-[10px] tabular-nums text-zinc-500">
                        {project.index}
                      </span>
                      <span className="relative z-10">{project.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 tabular-nums">
                  {String(activeStageIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredProjects.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous project"
                    disabled={filteredProjects.length <= 1}
                    onClick={() => handleStepProject(-1)}
                    className="fluid-interactive flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:border-white/40 hover:text-white disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    disabled={filteredProjects.length <= 1}
                    onClick={() => handleStepProject(1)}
                    className="fluid-interactive flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:border-white/40 hover:text-white disabled:opacity-35"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Stage Content: 3D Chrome Sculpture Viewport + Animated Exhibition Dossier */}
            <div
              id="project-exhibition-panel"
              role="tabpanel"
              aria-labelledby={`stage-tab-${stageProject.id}`}
              className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8"
            >
              {/* Left Chrome Sculpture Chamber */}
              <div className="lg:col-span-5">
                <div className="relative h-60 w-full overflow-hidden rounded-xl border border-white/10 bg-[#040407] sm:h-72">
                  {/* Subtle studio key-light gradient */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(circle at 50% 45%, ${stageProject.accentColor}22 0%, rgba(12,13,18,0.4) 48%, transparent 78%)`,
                    }}
                  />

                  {/* Architectural reticle corners */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-white/25"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-white/25"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/25"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 bottom-3 h-3 w-3 border-r border-b border-white/25"
                  />

                  {isStageWebGLViewport && webglAvailable && !modalOpen ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-500">
                          Initializing Chrome Model…
                        </div>
                      }
                    >
                      <MiniProjectPreview
                        kind={stageProject.sculpture}
                        reducedMotion={reducedMotion}
                      />
                    </Suspense>
                  ) : (
                    <div className="relative flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                      <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-zinc-200/15 via-zinc-800/30 to-black shadow-inner">
                        <div className="h-14 w-14 rounded-full border border-white/25 bg-gradient-to-tr from-white/20 via-zinc-500/10 to-transparent" />
                        <Layers className="absolute h-5 w-5 text-zinc-200/80" />
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                        {stageProject.category}
                      </span>
                    </div>
                  )}

                  {/* Viewport Telemetry Footer */}
                  <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      Specimen {stageProject.index}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050508]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                      {stageProject.status === 'Live' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                      )}
                      <span>{stageProject.status}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Animated Dossier */}
              <div className="lg:col-span-7">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={stageProject.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: reducedMotion ? 0 : 0.24, ease: DOSSIER_EASE }}
                    className="space-y-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9bb4ff]">
                          {stageProject.category}
                        </span>
                        {stageProject.featured && (
                          <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                            Flagship
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                        {stageProject.name}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                        {stageProject.details}
                      </p>
                    </div>

                    {/* Precision Metrics Strip */}
                    {stageProject.metrics && stageProject.metrics.length > 0 && (
                      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                        {stageProject.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5"
                          >
                            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-500">
                              {metric.label}
                            </div>
                            <div className="mt-1 truncate text-xs font-semibold text-zinc-100 sm:text-sm">
                              {metric.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Architecture Highlights */}
                    {stageProject.highlights && stageProject.highlights.length > 0 && (
                      <ul className="space-y-2 border-l border-white/15 pl-3.5">
                        {stageProject.highlights.map((item) => (
                          <li
                            key={item}
                            className="text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Stack Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {stageProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                      {stageProject.liveUrl && (
                        <a
                          href={stageProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => ambientAudio.playSelect()}
                          className="fluid-interactive group/live inline-flex min-h-9 items-center gap-1.5 rounded-full bg-zinc-100 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                        >
                          <span>Live Site</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          ambientAudio.playSelect();
                          onInspectProject(stageProject);
                        }}
                        className="fluid-interactive inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-100 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/[0.06]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect 3D</span>
                      </button>

                      {stageProject.githubUrl && (
                        <a
                          href={stageProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => ambientAudio.playSelect()}
                          className="fluid-interactive inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:-translate-y-0.5 hover:border-white/40 hover:text-white"
                        >
                          <GitHubMark className="h-3.5 w-3.5" />
                          <span>Source</span>
                        </a>
                      )}

                      {stageProject.releaseUrl && (
                        <a
                          href={stageProject.releaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => ambientAudio.playSelect()}
                          className="fluid-interactive inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 hover:-translate-y-0.5 hover:border-white/40 hover:text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Android APK</span>
                        </a>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </ObsidianBentoCard>
        </div>

        {/* Tier 2: Balanced Architectural Catalog Grid (2 Flagships + 3 Index Cards) */}
        <div
          data-stagger-group
          className="pointer-events-auto mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6"
          onMouseLeave={() => {
            worldMotion.hoveredProjectId = null;
            setCameraFocusOffset(null);
          }}
        >
          {filteredProjects.map((project, idx) => {
            const isSelected = stageProject.id === project.id;
            const isExpanded = expandedId === project.id;
            const spanClass = getCardSpanClass(filteredProjects.length, project, idx);

            return (
              <div
                key={project.id}
                data-stagger-item
                className={cn('swiss-panel-enter', spanClass)}
              >
                <ObsidianBentoCard as="article" tilt active={isSelected} className="h-full p-5 sm:p-6">
                  <div className="flex h-full flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs tabular-nums text-zinc-500">
                            {project.index}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                            {project.category}
                          </span>
                        </div>

                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]',
                            isSelected
                              ? 'border-[#9bb4ff]/45 bg-[#9bb4ff]/10 text-zinc-100'
                              : 'border-white/10 bg-white/[0.03] text-zinc-300'
                          )}
                        >
                          {project.status === 'Live' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                          )}
                          <span>{isSelected ? 'On Stage' : project.status}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleFocusProject(project)}
                        className="mt-3 block w-full text-left font-display text-xl font-bold tracking-tight text-zinc-100 transition-transform duration-300 ease-out hover:translate-x-1 hover:text-white focus:outline-none sm:text-2xl"
                      >
                        {project.name}
                      </button>

                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                        {project.description}
                      </p>

                      {/* Smooth GPU-friendly grid-row accordion */}
                      <div
                        className={cn(
                          'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isExpanded ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="space-y-2 border-l border-[#9bb4ff]/45 pl-3 text-xs leading-relaxed text-zinc-300">
                            <p>{project.details}</p>
                            {project.highlights && (
                              <ul className="space-y-1 text-zinc-400">
                                {project.highlights.map((h) => (
                                  <li key={h}>— {h}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3.5 border-t border-white/10 pt-4">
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
                          onClick={() => handleFocusProject(project)}
                          className={cn(
                            'fluid-interactive inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em]',
                            isSelected
                              ? 'border-white/35 bg-white/[0.08] text-white'
                              : 'border-white/15 text-zinc-300 hover:border-white/35 hover:text-white'
                          )}
                        >
                          <span>{isSelected ? 'Focused' : 'Stage'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleFocusProject(project);
                            onInspectProject(project);
                          }}
                          className="fluid-interactive inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Inspect</span>
                        </button>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => handleToggleDetails(project.id)}
                          className="fluid-interactive inline-flex min-h-8 items-center gap-1 rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 hover:border-white/30 hover:text-zinc-100"
                        >
                          <span>Notes</span>
                          <ChevronDown
                            className={cn(
                              'h-3 w-3 transition-transform duration-200',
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
                            className="fluid-interactive inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 hover:border-white/40 hover:text-white"
                          >
                            <GitHubMark className="h-3 w-3" />
                            <span>Code</span>
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => ambientAudio.playSelect()}
                            className="fluid-interactive group/live ml-auto inline-flex min-h-8 items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                          >
                            <span>Live</span>
                            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </ObsidianBentoCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
