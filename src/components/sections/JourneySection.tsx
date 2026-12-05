import React from 'react';
import { JOURNEY_STEPS } from '../../data/portfolioData';

export const JourneySection: React.FC = () => {
  return (
    <section
      id="section-journey"
      data-zone="4"
      aria-labelledby="journey-heading"
      className="relative px-4 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <div data-reveal className="pointer-events-auto border-t border-white/12 pt-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            05 / EXPERIENCE &amp; JOURNEY
          </div>
          <h2
            id="journey-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
          >
            Cinematic Timeline of{' '}
            <span className="chrome-shimmer-text">Continuous Iteration</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
            Every chapter built independently — moving from mobile curiosity in
            New Delhi to full-stack Discord automation and interactive 3D web craft.
          </p>
        </div>

        {/* Vertical Timeline Spine + Milestones */}
        <div
          id="journey-timeline"
          className="pointer-events-auto relative mt-14 pl-8 sm:pl-14"
        >
          {/* Passive hairline track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-px bg-white/12 sm:left-4"
          />

          {/* Scroll-driven chrome progress beam */}
          <div
            data-timeline-progress
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-px origin-top bg-gradient-to-b from-white via-[#9bb4ff] to-white/75 sm:left-4"
          />

          <ol className="space-y-12 sm:space-y-16">
            {JOURNEY_STEPS.map((step, idx) => (
              <li
                key={step.id}
                data-reveal
                className="relative rounded-xl border-b border-white/8 bg-[#030305]/55 pb-8 pr-2 sm:pb-10"
              >
                {/* Node Marker */}
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[1.68rem] flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white/65 bg-[#030305] sm:-left-[2.95rem]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-100" />
                </span>

                <div className="grid gap-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                      {step.phase}
                    </span>
                    {step.highlight && (
                      <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9bb4ff]">
                        {step.highlight}
                      </span>
                    )}
                    <span className="hidden font-mono text-[10px] text-zinc-600 sm:inline">
                      / 0{idx + 1}
                    </span>
                  </div>

                  <div className="sm:col-span-8">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
