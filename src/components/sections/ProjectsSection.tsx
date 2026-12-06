import React, { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../../data/portfolioData';
import { cn } from '../../lib/utils';
import { ambientAudio } from '../../audio/ambientAudio';
import { setCameraFocusOffset, worldMotion } from '../../state/worldStore';
import { GitHubMark } from '../ui/BrandIcons';

const MiniProjectPreview = lazy(() => import('../../world/MiniProjectPreview'));

interface ProjectsSectionProps {
  onInspectProject: (project: ProjectItem) => void;
  webglAvailable: boolean;
  reducedMotion: boolean;
  modalOpen: boolean;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onInspectProject,
  webglAvailable,
  reducedMotion,
  modalOpen,
}) => {
  const [activeProject, setActiveProject] = useState<ProjectItem>(PROJECTS[0]);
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

        <div className="pointer-events-auto flex flex-col justify-between gap-4 pt-10 sm:flex-row sm:items-end">
          <div>
            <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              Selected Projects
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
          <p data-reveal className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Public repositories and browser tools built with clean code, offline-first patterns,
            and interactive 3D previews.
          </p>
        </div>

        {/* Editorial Split: Project Rows + Sticky 3D Preview */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div data-slide-left className="pointer-events-auto lg:col-span-7">
            <div
              data-stagger-group
              className="divide-y divide-white/10 border-y border-white/12"
            >
            {PROJECTS.map((project) => {
              const isSelected = activeProject.id === project.id;
              return (
                <article
                  key={project.id}
                  data-stagger-item
                  data-active={isSelected ? 'true' : undefined}
                  onMouseEnter={() => handleFocusProject(project)}
                  onMouseLeave={() => {
                    worldMotion.hoveredProjectId = null;
                  }}
                  className={cn(
                    'row-hairline-sweep group relative py-7 transition-colors duration-200 sm:py-8',
                    isSelected ? 'bg-white/[0.025]' : ''
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="project-active-bar"
                      transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                      aria-hidden="true"
                      className="absolute top-6 bottom-6 left-0 w-0.5 bg-zinc-200"
                    />
                  )}

                  <div className="pl-3 sm:pl-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs tabular-nums text-zinc-500 transition-colors group-hover:text-zinc-300">
                          {project.index}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveProject(project);
                            ambientAudio.playSelect();
                            onInspectProject(project);
                          }}
                          className="text-left font-display text-2xl font-bold tracking-tight text-zinc-100 transition-transform duration-300 ease-out group-hover:translate-x-1.5 hover:text-white focus:outline-none sm:text-3xl"
                        >
                          {project.name}
                        </button>
                      </div>

                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
                      {project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="fluid-interactive rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300 group-hover:border-white/25"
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
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
          </div>

          {/* Desktop Sticky 3D Preview Panel */}
          <aside data-scroll-scale className="pointer-events-auto hidden lg:col-span-5 lg:block">
            <div
              data-clip-reveal
              className="sticky top-28 rounded-xl border border-white/12 bg-[#060609]/90 p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span key={activeProject.id} className="swiss-panel-enter font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  {activeProject.index} — {activeProject.category}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  Interactive
                </span>
              </div>

              <div className="relative mt-4 h-64 w-full overflow-hidden rounded-lg border border-white/10 bg-[#040406]">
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
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
