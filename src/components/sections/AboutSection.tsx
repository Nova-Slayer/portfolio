import React from 'react';
import { BRAND_PROFILE } from '../../data/portfolioData';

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

        <div className="pointer-events-auto grid gap-12 pt-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Identity */}
          <div data-slide-left className="lg:col-span-6">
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

            <div
              data-stagger-group
              className="mt-6 space-y-4 rounded-xl bg-[#030305]/65 py-1 text-sm leading-relaxed text-zinc-300 sm:text-base"
            >
              {BRAND_PROFILE.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx} data-stagger-item>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Right Swiss Hairline Details with counter-parallax */}
          <div data-parallax-drift="18" className="lg:col-span-6">
            <div data-slide-right className="bg-[#030305]/55 px-1 sm:px-2">
              <div
                data-reveal
                className="border-b border-white/12 pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500"
              >
                Details
              </div>

              <dl data-stagger-group className="divide-y divide-white/10">
                {BRAND_PROFILE.aboutTraits.map((trait) => (
                  <div
                    key={trait.label}
                    data-stagger-item
                    className="row-hairline-sweep group grid grid-cols-1 gap-1 py-4 transition-colors duration-200 hover:bg-white/[0.02] sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 transition-transform duration-300 ease-out group-hover:translate-x-1 sm:col-span-5">
                      {trait.label}
                    </dt>
                    <dd className="text-sm font-medium text-zinc-100 sm:col-span-7 sm:text-base">
                      {trait.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
