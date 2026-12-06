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
        <div
          data-rule-draw
          aria-hidden="true"
          className="h-px w-full origin-left bg-white/12"
        />

        <div className="pointer-events-auto pt-10">
          <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            Journey
          </div>
          <div className="mt-3 overflow-hidden">
            <h2
              id="journey-heading"
              data-line-reveal
              className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
            >
              Step by step,{' '}
              <span className="chrome-shimmer-text">shipped in public</span>
            </h2>
          </div>
          <p data-reveal className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
            Growing from mobile curiosity in New Delhi into Discord automation,
            backend experiments, and interactive web builds.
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

          {/* Scroll-scrubbed progress beam */}
          <div
            data-timeline-progress
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-px origin-top bg-gradient-to-b from-white via-[#9bb4ff] to-white/75 sm:left-4"
          />

          {/* Scroll-driven traveling indicator */}
          <div
            data-timeline-thumb
            aria-hidden="true"
            className="absolute top-2 left-[0.42rem] h-2.5 w-2.5 rounded-full bg-zinc-100 shadow-[0_0_12px_rgba(255,255,255,0.65)] sm:left-[0.78rem]"
          />

          <ol data-stagger-group className="space-y-12 sm:space-y-16">
            {JOURNEY_STEPS.map((step, idx) => (
              <li
                key={step.id}
                data-stagger-item
                className="row-hairline-sweep group relative rounded-xl border-b border-white/8 bg-[#030305]/55 pb-8 pr-2 transition-colors duration-200 hover:border-white/18 sm:pb-10"
              >
                <span
                  data-journey-dot
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[1.68rem] flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white/60 bg-[#030305] sm:-left-[2.95rem]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-100" />
                </span>

                <div className="grid gap-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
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

                  <div className="transition-transform duration-300 ease-out group-hover:translate-x-1 sm:col-span-8">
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
