import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { BRAND_PROFILE, SOCIAL_CHANNELS } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { Magnetic } from '../21st/Magnetic';
import {
  DiscordMark,
  FacebookMark,
  GitHubMark,
  InstagramMark,
  YouTubeMark,
} from '../ui/BrandIcons';

const renderChannelIcon = (kind: string) => {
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

export const ContactSection: React.FC = () => {
  const githubChannel = SOCIAL_CHANNELS.find((c) => c.id === 'github');

  return (
    <section
      id="section-contact"
      data-zone="5"
      aria-labelledby="contact-heading"
      className="relative px-4 pt-24 pb-32 sm:px-8 sm:pt-32 sm:pb-36 lg:px-14"
    >
      <div className="mx-auto max-w-6xl">
        <div
          data-rule-draw
          aria-hidden="true"
          className="h-px w-full origin-left bg-white/14"
        />

        <div className="pointer-events-auto bg-[#030305]/72 pt-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Minimal Contact Call */}
            <div data-slide-left className="lg:col-span-7">
              <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                Contact
              </div>
              <div className="mt-4 overflow-hidden">
                <h2
                  id="contact-heading"
                  data-line-reveal
                  className="font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-6xl"
                >
                  Have a project in mind?{' '}
                  <span className="chrome-shimmer-text">Let’s talk.</span>
                </h2>
              </div>
              <p data-reveal className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Open to custom Discord bot development, responsive websites,
                and collaborative web builds. Send a message anytime.
              </p>

              <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a
                    href={`mailto:${BRAND_PROFILE.email}`}
                    onClick={() => ambientAudio.playSelect()}
                    onMouseEnter={() => ambientAudio.playHover()}
                    className="fluid-interactive group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-zinc-100 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email Chandan</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Magnetic>

                {githubChannel && (
                  <Magnetic strength={0.14}>
                    <a
                      href={githubChannel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => ambientAudio.playSelect()}
                      onMouseEnter={() => ambientAudio.playHover()}
                      className="fluid-interactive inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/20 bg-[#030305]/75 px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-zinc-100 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/[0.06]"
                    >
                      <GitHubMark className="h-4 w-4" />
                      <span>GitHub / Nova-Slayer</span>
                    </a>
                  </Magnetic>
                )}
              </div>

              <p data-reveal className="mt-5 font-mono text-xs text-zinc-400">
                Email:{' '}
                <a
                  href={`mailto:${BRAND_PROFILE.email}`}
                  className="link-underline-glide text-zinc-200 transition-colors hover:text-white"
                >
                  {BRAND_PROFILE.email}
                </a>
              </p>
            </div>

            {/* Right Clean Channels Directory */}
            <div data-slide-right className="lg:col-span-5">
              <div
                data-reveal
                className="border-b border-white/12 pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500"
              >
                Channels
              </div>
              <ul data-stagger-group className="divide-y divide-white/10">
                {SOCIAL_CHANNELS.map((social) => {
                  const isExternal = social.href.startsWith('http');
                  return (
                    <li key={social.id} data-stagger-item className="row-hairline-sweep">
                      <a
                        href={social.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        onClick={() => ambientAudio.playSelect()}
                        onMouseEnter={() => ambientAudio.playHover()}
                        className="group flex items-center justify-between py-4 text-zinc-300 transition-colors duration-200 hover:text-white"
                      >
                        <div className="flex items-center gap-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-zinc-300 transition-colors group-hover:border-white/40 group-hover:text-white">
                            {renderChannelIcon(social.kind)}
                          </span>
                          <div>
                            <div className="font-display text-sm font-semibold text-zinc-100">
                              {social.label}
                            </div>
                            <div className="font-mono text-[11px] text-zinc-500">
                              {social.handle}
                            </div>
                          </div>
                        </div>

                        <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Grounded Footer */}
          <footer
            data-reveal
            className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500 sm:flex-row sm:items-center"
          >
            <span>
              {BRAND_PROFILE.brand} — {BRAND_PROFILE.name}
            </span>
            <span>{BRAND_PROFILE.location}</span>
          </footer>
        </div>
      </div>
    </section>
  );
};
