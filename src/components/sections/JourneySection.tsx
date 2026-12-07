import React from 'react';
import { JOURNEY_STEPS } from '../../data/portfolioData';
import { ObsidianBentoCard } from '../ui/ObsidianBentoCard';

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

        <div className="pointer-events-auto flex items-end justify-between gap-4 pt-10">
          <div>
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
          <span
            data-reveal
            aria-hidden="true"
            className="hidden font-display text-5xl font-bold tracking-tighter text-white/[0.06] sm:block sm:text-7xl"
          >
            05
          </span>
        </div>

        {/* Vertical Timeline Spine + Bento Milestone Cards */}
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

          <ol data-stagger-group className="space-y-6 sm:space-y-8">
            {JOURNEY_STEPS.map((step, idx) => (
              <li
                key={step.id}
                data-stagger-item
                className="relative"
              >
                <span
                  data-journey-dot
                  aria-hidden="true"
                  className="absolute top-6 -left-[1.68rem] z-10 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white/60 bg-[#030305] sm:-left-[2.95rem]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-100" />
                </span>

                <ObsidianBentoCard className="p-5 sm:p-6">
                  <div className="grid gap-3 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                        {step.phase}
                      </span>
                      {step.highlight && (
                        <span className="rounded-full border border-white/15 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9bb4ff]">
                          {step.highlight}
                        </span>
                      )}
                      {idx === JOURNEY_STEPS.length - 1 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9bb4ff]" />
                          <span>Active</span>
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
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </ObsidianBentoCard>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
