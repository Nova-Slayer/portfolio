import React from 'react';
import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';
import { BRAND_PROFILE, SOCIAL_CHANNELS } from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { Magnetic } from '../21st/Magnetic';
import {
  DiscordMark,
  FacebookMark,
  GitHubMark,
  InstagramMark,
  YouTubeMark,
} from '../ui/BrandIcons';

interface HeroSectionProps {
  heroReady: boolean;
  heroSettled?: boolean;
  reducedMotion: boolean;
}

const renderSocialMark = (kind: string) => {
  switch (kind) {
    case 'github':
      return <GitHubMark className="h-4 w-4" />;
    case 'youtube':
      return <YouTubeMark className="h-4 w-4" />;
    case 'discord':
      return <DiscordMark className="h-4 w-4" />;
    case 'instagram':
      return <InstagramMark className="h-4 w-4" />;
    case 'facebook':
      return <FacebookMark className="h-4 w-4" />;
    default:
      return <Mail className="h-4 w-4" />;
  }
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroReady,
  heroSettled = false,
  reducedMotion,
}) => {
  const ready = heroReady || reducedMotion;
  const stage = reducedMotion || heroSettled ? 'settled' : ready ? 'entering' : 'waiting';

  return (
    <section
      id="section-arrival"
      data-zone="0"
      data-hero-ready={ready ? 'true' : 'false'}
      data-hero-stage={stage}
      aria-label="Introduction"
      className="relative flex min-h-svh flex-col justify-end px-4 pt-28 pb-8 sm:justify-center sm:px-8 sm:py-28 lg:px-14"
    >
      {/* Gentle bottom scrim only on mobile lower copy so upper viewport shows 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#030305] via-[#030305]/65 to-transparent sm:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-3/4 max-w-3xl bg-gradient-to-r from-[#030305]/80 via-[#030305]/35 to-transparent"
      />

      <div data-hero-parallax className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="pointer-events-auto max-w-2xl">
          {/* Eyebrow synced cleanly with parting blades */}
          <div className="flex items-center gap-3 overflow-hidden">
            <span
              style={{ '--delay': '180ms' } as React.CSSProperties}
              className="hero-rule-draw inline-block h-px w-6 origin-left bg-zinc-400"
              aria-hidden="true"
            />
            <p
              style={{ '--delay': '220ms' } as React.CSSProperties}
              className="hero-fade-slide font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400"
            >
              {BRAND_PROFILE.name} — {BRAND_PROFILE.location}
            </p>
          </div>

          {/* Staggered split-word masked headline */}
          <h1 className="mt-4 flex flex-wrap gap-x-4 font-display text-5xl font-bold tracking-[-0.035em] text-zinc-50 sm:gap-x-5 sm:text-7xl lg:text-8xl">
            <span className="inline-block overflow-hidden">
              <span
                style={{ '--delay': '260ms' } as React.CSSProperties}
                className="hero-mask-rise inline-block"
              >
                NOVA
              </span>
            </span>
            <span className="inline-block overflow-hidden">
              <span
                style={{ '--delay': '350ms' } as React.CSSProperties}
                className="hero-mask-rise chrome-shimmer-text inline-block"
              >
                SLAYER
              </span>
            </span>
          </h1>

          <div className="mt-4 overflow-hidden">
            <p
              style={{ '--delay': '420ms' } as React.CSSProperties}
              className="hero-fade-slide font-display text-lg font-medium tracking-tight text-zinc-200 sm:text-2xl"
            >
              {BRAND_PROFILE.title}
            </p>
          </div>

          <p
            style={{ '--delay': '480ms' } as React.CSSProperties}
            className="hero-fade-slide mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base"
          >
            {BRAND_PROFILE.tagline}
          </p>

          {/* Primary CTAs entering with spring settle */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div
              style={{ '--delay': '540ms' } as React.CSSProperties}
              className="hero-spring-cta inline-flex"
            >
              <Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    ambientAudio.playSelect();
                    scrollToZone('projects');
                  }}
                  onMouseEnter={() => ambientAudio.playHover()}
                  className="fluid-interactive group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-zinc-100 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#030305] hover:bg-white"
                >
                  <span>View Projects</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </Magnetic>
            </div>

            <div
              style={{ '--delay': '600ms' } as React.CSSProperties}
              className="hero-spring-cta inline-flex"
            >
              <Magnetic strength={0.14}>
                <button
                  type="button"
                  onClick={() => {
                    ambientAudio.playSelect();
                    scrollToZone('contact');
                  }}
                  onMouseEnter={() => ambientAudio.playHover()}
                  className="fluid-interactive inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/20 bg-[#030305]/65 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-zinc-100 hover:border-white/45 hover:bg-white/[0.06]"
                >
                  <span>Contact Me</span>
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Drawing hairline & staggered social ripple */}
          <div className="relative mt-6 pt-4 sm:mt-8 sm:pt-5">
            <div
              style={{ '--delay': '640ms' } as React.CSSProperties}
              className="hero-rule-draw absolute top-0 right-0 left-0 h-px origin-left bg-white/10"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
              <span
                style={{ '--delay': '670ms' } as React.CSSProperties}
                className="hero-fade-slide mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 sm:mr-2"
              >
                Socials
              </span>
              {SOCIAL_CHANNELS.map((social, idx) => {
                const isExternal = social.href.startsWith('http');
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={`${social.label}: ${social.handle}`}
                    title={`${social.label} — ${social.handle}`}
                    onClick={() => ambientAudio.playSelect()}
                    onMouseEnter={() => ambientAudio.playHover()}
                    style={{ '--delay': `${690 + idx * 45}ms` } as React.CSSProperties}
                    className="hero-spring-cta fluid-interactive inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#030305]/50 text-zinc-400 hover:-translate-y-0.5 hover:border-white/35 hover:text-white sm:h-9 sm:w-9"
                  >
                    {renderSocialMark(social.kind)}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={() => scrollToZone('about')}
        aria-label="Scroll down to About section"
        style={{ '--delay': '900ms' } as React.CSSProperties}
        className="hero-fade-slide fluid-interactive pointer-events-auto mt-8 inline-flex items-center gap-2 self-start font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 hover:text-zinc-200 sm:mt-0 sm:absolute sm:bottom-8 sm:left-8 lg:left-14"
      >
        <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce" />
        <span>Scroll</span>
      </button>
    </section>
  );
};
