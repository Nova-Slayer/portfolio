import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { GitHubMark } from './BrandIcons';
import type { ProjectItem } from '../../data/portfolioData';
import { BorderBeam } from '../21st/BorderBeam';

const MiniProjectPreview = lazy(() => import('../../world/MiniProjectPreview'));

interface ProjectInspectorModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  webglAvailable: boolean;
  reducedMotion: boolean;
}

/**
 * Accessible top-layer <dialog closedby="any"> exhibition inspector
 * implementing modern-web-guidance light-dismiss & exit animation fallbacks.
 */
export const ProjectInspectorModal: React.FC<ProjectInspectorModalProps> = ({
  project,
  onClose,
  webglAvailable,
  reducedMotion,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const closeGracefully = () => {
      if (!dialog.open) {
        onClose();
        return;
      }
      const supportsOverlay =
        window.CSS?.supports?.('overlay', 'auto') &&
        window.CSS?.supports?.('transition-behavior', 'allow-discrete');

      if (supportsOverlay || reducedMotion) {
        dialog.close();
        onClose();
        return;
      }

      dialog.setAttribute('data-closing', '');
      const anims = dialog.getAnimations({ subtree: true });
      Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]).then(() => {
        dialog.removeAttribute('data-closing');
        if (dialog.open) dialog.close();
        onClose();
      });
    };

    const handleCancel = (e: Event) => {
      e.preventDefault();
      closeGracefully();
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
        closeGracefully();
      }
    };

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdropClick);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdropClick);
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose, reducedMotion]);

  const handleCloseButton = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="exhibition-modal-title"
      className="exhibition-dialog relative shadow-2xl"
    >
      {project && (
        <div className="relative overflow-hidden rounded-[inherit] bg-[#0b1021] p-5 sm:p-8">
          <BorderBeam tone="blue" />

          <div className="relative z-10 flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="font-mono text-xs tracking-widest text-blue-400 uppercase">
                Exhibition {project.index} · {project.category}
              </span>
              <h2
                id="exhibition-modal-title"
                className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl"
              >
                {project.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCloseButton}
              aria-label="Close project inspector"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-slate-300 transition-colors hover:border-blue-400 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative z-10 mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
            {/* Interactive 3D preview box */}
            <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-[#06070c]">
              {webglAvailable ? (
                <Suspense
                  fallback={
                    <div className="flex flex-col items-center gap-2 p-6 text-center">
                      <div className="h-12 w-12 rotate-45 rounded-xl border border-blue-400/50 bg-blue-500/15" />
                      <span className="mt-2 font-mono text-xs text-slate-400">
                        Loading 3D Showcase
                      </span>
                    </div>
                  }
                >
                  <MiniProjectPreview
                    kind={project.sculpture}
                    color={project.accentColor}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center">
                  <div
                    className="h-16 w-16 rotate-45 rounded-xl border border-blue-400/50 bg-blue-500/15"
                    aria-hidden="true"
                  />
                  <span className="mt-2 font-mono text-xs text-slate-400">
                    3D Preview
                  </span>
                </div>
              )}
              <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[0.65rem] tracking-widest text-slate-400 uppercase">
                Status: {project.status}
              </span>
            </div>

            {/* Project details */}
            <div className="flex flex-col justify-between gap-5">
              <div>
                <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  {project.description}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {project.details}
                </p>

                <div className="mt-5">
                  <h3 className="font-mono text-[0.7rem] tracking-widest text-slate-400 uppercase">
                    Technologies Used
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-blue-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/90 pt-4">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-400/50 bg-blue-500/20 px-4 py-2.5 font-mono text-xs font-medium text-blue-100 transition-colors hover:bg-blue-500/30"
                  >
                    <GitHubMark className="h-4 w-4" />
                    <span>GitHub Repository</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-400/50 bg-violet-500/20 px-4 py-2.5 font-mono text-xs font-medium text-violet-100 transition-colors hover:bg-violet-500/30"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCloseButton}
                  className="ml-auto rounded-xl border border-slate-700 px-4 py-2.5 font-mono text-xs text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
};
