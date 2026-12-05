import React, { Suspense, lazy, useEffect, useState } from 'react';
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
        <div data-reveal className="pointer-events-auto border-t border-white/12 pt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                04 / SELECTED WORKS
              </div>
              <h2
                id="projects-heading"
                className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
              >
                Projects in <span className="chrome-shimmer-text">Production &amp; R&amp;D</span>
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
              Every project is backed by real repositories on GitHub. Inspect any
              build in interactive Liquid Chrome 3D or jump straight to source and demos.
            </p>
          </div>
        </div>

        {/* Editorial Split: Exhibition Rows + Sticky Liquid Chrome Specimen Preview */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Project Rows (editorial hairline typography, no heavy cards) */}
          <div className="pointer-events-auto divide-y divide-white/10 border-y border-white/12 lg:col-span-7">
            {PROJECTS.map((project) => {
              const isSelected = activeProject.id === project.id;
              return (
                <article
                  key={project.id}
                  onMouseEnter={() => handleFocusProject(project)}
                  onMouseLeave={() => {
                    worldMotion.hoveredProjectId = null;
                  }}
                  className={cn(
                    'group py-7 transition-colors sm:py-8',
                    isSelected ? 'bg-white/[0.02]' : ''
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs tabular-nums text-zinc-500">
                        {project.index}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProject(project);
                          ambientAudio.playSelect();
                          onInspectProject(project);
                        }}
                        className="text-left font-display text-2xl font-bold tracking-tight text-zinc-100 transition-colors hover:text-white focus:outline-none sm:text-3xl"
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
                          className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300"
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
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect 3D</span>
                      </button>

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => ambientAudio.playSelect()}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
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
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] transition-colors hover:bg-white"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Sticky Liquid Chrome Interactive Project Specimen */}
          <aside className="pointer-events-auto hidden lg:col-span-5 lg:block">
            <div className="sticky top-28 rounded-xl border border-white/12 bg-[#060609]/90 p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Specimen {activeProject.index} — {activeProject.category}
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
                        Rendering Chrome Specimen…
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
                    {activeProject.name} — {activeProject.sculpture}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-3">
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
                    className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] transition-colors hover:bg-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Open Full Preview</span>
                  </button>

                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:border-white/45 hover:text-white"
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
