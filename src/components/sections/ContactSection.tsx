import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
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
import { ObsidianBentoCard } from '../ui/ObsidianBentoCard';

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

interface ContactSectionProps {
  onLayoutChange?: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onLayoutChange }) => {
  const githubChannel = SOCIAL_CHANNELS.find((c) => c.id === 'github');
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    ambientAudio.playSelect();
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(BRAND_PROFILE.email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = BRAND_PROFILE.email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopyFailed(false);
      setCopied(true);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } else {
      setCopied(false);
      setCopyFailed(true);
      copyTimerRef.current = window.setTimeout(() => {
        setCopyFailed(false);
        copyTimerRef.current = null;
      }, 4000);
    }
  };

  const handleToggleComposer = () => {
    ambientAudio.playSelect();
    setComposerOpen((prev) => !prev);
    window.setTimeout(() => onLayoutChange?.(), 240);
  };

  const draftHref = `mailto:${BRAND_PROFILE.email}?subject=${encodeURIComponent(
    subject.trim() || 'Project Inquiry — Nova Slayer Portfolio'
  )}&body=${encodeURIComponent(message.trim())}`;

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

        <div className="pointer-events-auto pt-12">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Outreach Bento Tile */}
            <div data-slide-left className="lg:col-span-7">
              <ObsidianBentoCard tilt className="flex h-full flex-col justify-between p-6 sm:p-9">
                <div>
                  <div data-reveal className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                    Contact
                  </div>
                  <div className="mt-4 overflow-hidden">
                    <h2
                      id="contact-heading"
                      data-line-reveal
                      className="font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-6xl"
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
                        className="fluid-interactive group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-zinc-100 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#030305] hover:-translate-y-0.5 hover:bg-white"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Email Chandan</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </Magnetic>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      onMouseEnter={() => ambientAudio.playHover()}
                      aria-live="polite"
                      className="fluid-interactive inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-zinc-100 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/[0.07]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#9bb4ff]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-expanded={composerOpen}
                      onClick={handleToggleComposer}
                      onMouseEnter={() => ambientAudio.playHover()}
                      className="fluid-interactive inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-zinc-300 hover:border-white/40 hover:text-white"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{composerOpen ? 'Close Draft' : 'Quick Draft'}</span>
                    </button>
                  </div>

                  {copyFailed && (
                    <p className="mt-3 font-mono text-xs text-zinc-400">
                      Copy failed — select manually:{' '}
                      <span className="select-all text-zinc-100">{BRAND_PROFILE.email}</span>
                    </p>
                  )}

                  {/* Interactive Quick Draft Mail Composer */}
                  {composerOpen && (
                    <div className="swiss-panel-enter mt-6 space-y-3 rounded-xl border border-white/12 bg-[#040407]/90 p-4 sm:p-5">
                      <div>
                        <label
                          htmlFor="quick-draft-subject"
                          className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400"
                        >
                          Subject
                        </label>
                        <input
                          id="quick-draft-subject"
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Discord Bot / Website Collaboration"
                          className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0a0b10] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="quick-draft-body"
                          className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400"
                        >
                          Message
                        </label>
                        <textarea
                          id="quick-draft-body"
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Tell me what you're building..."
                          className="mt-1.5 w-full resize-none rounded-lg border border-white/12 bg-[#0a0b10] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-white/40 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="font-mono text-[10px] text-zinc-500">
                          Opens in your email client addressed to {BRAND_PROFILE.email}
                        </span>
                        <a
                          href={draftHref}
                          onClick={() => ambientAudio.playSelect()}
                          className="fluid-interactive inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#030305] hover:bg-white"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Send via Mail App</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-xs text-zinc-400">
                  <div>
                    Direct:{' '}
                    <a
                      href={`mailto:${BRAND_PROFILE.email}`}
                      className="link-underline-glide text-zinc-200 transition-colors hover:text-white"
                    >
                      {BRAND_PROFILE.email}
                    </a>
                  </div>
                  {githubChannel && (
                    <a
                      href={githubChannel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-white"
                    >
                      <GitHubMark className="h-3.5 w-3.5" />
                      <span>@Nova-Slayer</span>
                    </a>
                  )}
                </div>
              </ObsidianBentoCard>
            </div>

            {/* Right Clean Channels Bento Tile */}
            <div data-slide-right className="lg:col-span-5">
              <ObsidianBentoCard className="h-full p-6 sm:p-8">
                <div
                  data-reveal
                  className="border-b border-white/12 pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500"
                >
                  Channels
                </div>
                <ul data-stagger-group className="mt-2 divide-y divide-white/10">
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
              </ObsidianBentoCard>
            </div>
          </div>

          {/* Grounded Footer */}
          <footer
            data-reveal
            className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500 sm:flex-row sm:items-center"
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
