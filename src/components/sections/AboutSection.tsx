import React from 'react';
import { Code2, MapPin, Smartphone } from 'lucide-react';
import { BRAND_PROFILE } from '../../data/portfolioData';
import { ObsidianBentoCard } from '../ui/ObsidianBentoCard';

const BENTO_PILLARS = [
  {
    icon: MapPin,
    label: 'Base',
    value: BRAND_PROFILE.location,
    detail: 'Building independently & shipping public work',
  },
  {
    icon: Smartphone,
    label: 'Workflow',
    value: 'Android-First Rig',
    detail: 'Developing full apps & bots straight from mobile',
  },
  {
    icon: Code2,
    label: 'Focus',
    value: 'Bots, Tools & Web',
    detail: 'Node.js automation alongside modern web interfaces',
  },
];

export const AboutSection: React.FC = () => {
  return (
    <section
      id="section-about"
      data-zone="1"
      aria-labelledby="about-heading"
      className="relative px-4 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-36"
    >
      <div className="mx-auto max-w-6xl">
        <div
          data-rule-draw
          aria-hidden="true"
          className="h-px w-full origin-left bg-white/12"
        />

        <div className="pointer-events-auto pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                About
              </div>
              <div className="mt-3 overflow-hidden">
                <h2
                  id="about-heading"
                  data-line-reveal
                  className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-5xl"
                >
                  Building directly from an{' '}
                  <span className="chrome-shimmer-text">Android phone.</span>
                </h2>
              </div>
            </div>
            <span
              data-reveal
              aria-hidden="true"
              className="hidden font-display text-5xl font-bold tracking-tighter text-white/[0.06] sm:block sm:text-7xl"
            >
              02
            </span>
          </div>

          {/* Asymmetric Studio Bento Grid */}
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Main Narrative Bento Tile */}
            <div data-slide-left className="lg:col-span-7">
              <ObsidianBentoCard tilt className="h-full p-6 sm:p-8">
                <div className="flex h-full flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                        Background
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9bb4ff]">
                        {BRAND_PROFILE.status}
                      </span>
                    </div>

                    <div data-stagger-group className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                      {BRAND_PROFILE.aboutParagraphs.map((paragraph, idx) => (
                        <p key={idx} data-stagger-item>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {['Android Workflow', 'Discord Automation', 'Offline Web Utilities', 'Gaming'].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300"
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </ObsidianBentoCard>
            </div>

            {/* Specification Bento Tile with counter-parallax */}
            <div data-parallax-drift="14" className="lg:col-span-5">
              <div data-slide-right className="h-full">
                <ObsidianBentoCard tilt className="h-full p-6 sm:p-8">
                  <div className="border-b border-white/12 pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                    Quick Profile
                  </div>

                  <dl data-stagger-group className="mt-2 divide-y divide-white/10">
                    {BRAND_PROFILE.aboutTraits.map((trait) => (
                      <div
                        key={trait.label}
                        data-stagger-item
                        className="row-hairline-sweep group grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-3"
                      >
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 transition-transform duration-300 ease-out group-hover:translate-x-1 sm:col-span-5">
                          {trait.label}
                        </dt>
                        <dd className="text-sm font-medium text-zinc-100 sm:col-span-7">
                          {trait.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </ObsidianBentoCard>
              </div>
            </div>

            {/* 3-Column Bento Pillars */}
            <div data-stagger-group className="grid gap-5 sm:grid-cols-3 lg:col-span-12">
              {BENTO_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} data-stagger-item>
                    <ObsidianBentoCard
                      tilt
                      className="h-full p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                            {item.label}
                          </div>
                          <div className="mt-2 font-display text-lg font-semibold text-zinc-100">
                            {item.value}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                            {item.detail}
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-zinc-300">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </ObsidianBentoCard>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
