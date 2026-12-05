import React from 'react';
import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';
import { BRAND_PROFILE, SOCIAL_CHANNELS } from '../../data/portfolioData';
import { scrollToZone } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { Magnetic } from '../21st/Magnetic';
import { TextScramble } from '../21st/TextScramble';
import {
  DiscordMark,
  FacebookMark,
  GitHubMark,
  InstagramMark,
  YouTubeMark,
} from '../ui/BrandIcons';

interface HeroSectionProps {
  heroReady: boolean;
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

export const HeroSection: React.FC<HeroSectionProps> = ({ heroReady, reducedMotion }) => {
  return (
    <section
      id="section-arrival"
      data-zone="0"
      aria-label="Hero — Liquid Chrome Introduction"
      className="relative flex min-h-svh flex-col justify-end px-4 pt-28 pb-8 sm:justify-center sm:px-8 sm:py-28 lg:px-14"
    >
      {/* Gentle bottom scrim only over mobile lower copy so upper viewport shows the 3D chrome */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#030305] via-[#030305]/65 to-transparent sm:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-3/4 max-w-3xl bg-gradient-to-r from-[#030305]/80 via-[#030305]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="pointer-events-auto max-w-2xl">
          {/* Minimal architectural index line */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-zinc-200" />
            <span>01 / LIQUID CHROME</span>
            <span className="text-zinc-600">—</span>
            <TextScramble trigger={heroReady} durationMs={reducedMotion ? 0 : 620}>
              {BRAND_PROFILE.availability}
            </TextScramble>
          </div>

          <h1 className="mt-5 font-display text-5xl font-bold tracking-[-0.03em] text-zinc-50 sm:text-7xl lg:text-8xl">
            <span className="chrome-shimmer-text">{BRAND_PROFILE.brand}</span>
          </h1>

          <p className="mt-4 font-display text-lg font-medium tracking-tight text-zinc-200 sm:text-2xl">
            {BRAND_PROFILE.name}{' '}
            <span className="text-zinc-500">—</span>{' '}
            <span className="text-zinc-300">{BRAND_PROFILE.title}</span>
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            “{BRAND_PROFILE.tagline}”
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => {
                  ambientAudio.playSelect();
                  scrollToZone('projects');
                }}
                onMouseEnter={() => ambientAudio.playHover()}
                className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-zinc-100 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#030305] transition-colors hover:bg-white"
              >
                <span>View Projects</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={0.14}>
              <button
                type="button"
                onClick={() => {
                  ambientAudio.playSelect();
                  scrollToZone('contact');
                }}
                onMouseEnter={() => ambientAudio.playHover()}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/20 bg-[#030305]/65 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-zinc-100 transition-colors hover:border-white/45 hover:bg-white/[0.06]"
              >
                <span>Contact Me</span>
              </button>
            </Magnetic>
          </div>

          {/* Minimal social links strip */}
          <div className="mt-6 border-t border-white/10 pt-4 sm:mt-8 sm:pt-5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 sm:mr-2">
                Channels
              </span>
              {SOCIAL_CHANNELS.map((social) => {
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#030305]/50 text-zinc-400 transition-colors hover:border-white/35 hover:text-white sm:h-9 sm:w-9"
                  >
                    {renderSocialMark(social.kind)}
                  </a>
                );
              })}
              <span className="ml-auto hidden font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 sm:inline">
                {BRAND_PROFILE.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll invitation */}
      <button
        type="button"
        onClick={() => scrollToZone('about')}
        aria-label="Scroll down to About section"
        className="pointer-events-auto mt-8 inline-flex items-center gap-2 self-start font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 transition-colors hover:text-zinc-200 sm:mt-0 sm:absolute sm:bottom-8 sm:left-8 lg:left-14"
      >
        <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce" />
        <span>Scroll to orbit &amp; enter</span>
      </button>
    </section>
  );
};
