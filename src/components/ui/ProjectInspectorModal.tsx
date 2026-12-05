import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { GitHubMark } from './BrandIcons';
import type { ProjectItem } from '../../data/portfolioData';

const MiniProjectPreview = lazy(() => import('../../world/MiniProjectPreview'));

interface ProjectInspectorModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  webglAvailable: boolean;
  reducedMotion: boolean;
}

/**
 * Accessible top-layer <dialog closedby="any"> project inspector showcasing
 * a Liquid Chrome 3D sculpture preview alongside architecture notes and links.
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
        new Promise((resolve) => setTimeout(resolve, 320)),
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
        <div className="relative bg-[#09090d] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[0.7rem] tracking-[0.22em] text-zinc-400 uppercase">
                {project.index} · {project.category}
              </span>
              <h2
                id="exhibition-modal-title"
                className="mt-1 font-display text-2xl font-semibold text-zinc-100 sm:text-3xl"
              >
                {project.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCloseButton}
              aria-label="Close project inspector"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-white/40 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
            <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#050507]">
              {webglAvailable ? (
                <Suspense
                  fallback={
                    <span className="font-mono text-xs text-zinc-500">
                      Loading Chrome Preview
                    </span>
                  }
                >
                  <MiniProjectPreview
                    kind={project.sculpture}
                    color={project.accentColor}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              ) : (
                <div
                  className="h-16 w-16 rounded-full border border-white/25 bg-gradient-to-br from-zinc-200/30 to-zinc-900"
                  aria-hidden="true"
                />
              )}
              <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[0.65rem] tracking-widest text-zinc-500 uppercase">
                {project.status}
              </span>
            </div>

            <div className="flex flex-col justify-between gap-5">
              <div>
                <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                  {project.description}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {project.details}
                </p>

                <div className="mt-5">
                  <h3 className="font-mono text-[0.68rem] tracking-[0.2em] text-zinc-500 uppercase">
                    Technology Stack
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="border border-white/12 px-2.5 py-1 font-mono text-xs text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    <GitHubMark className="h-4 w-4" />
                    <span>GitHub Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 font-mono text-xs font-medium text-zinc-100 transition-colors hover:border-white/60 hover:text-white"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCloseButton}
                  className="ml-auto font-mono text-xs tracking-wider text-zinc-400 uppercase transition-colors hover:text-white"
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
