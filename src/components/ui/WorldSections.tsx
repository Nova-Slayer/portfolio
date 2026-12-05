import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Gamepad2,
  Layers,
  Mail,
  MapPin,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  DiscordMark,
  FacebookMark,
  GitHubMark,
  InstagramMark,
  YouTubeMark,
} from './BrandIcons';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  TECH_NODES,
  SOCIAL_CHANNELS,
  WORLD_ZONES,
  type ProjectItem,
  type ServiceItem,
  type SkillNode,
  type TechNode,
} from '../../data/portfolioData';
import {
  scrollToZone,
  setCameraFocusOffset,
  worldMotion,
} from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { cn } from '../../lib/utils';
import { InteractiveGlassPanel } from '../21st/InteractiveGlassPanel';
import { TextScramble } from '../21st/TextScramble';
import { Magnetic } from '../21st/Magnetic';

gsap.registerPlugin(ScrollTrigger);

interface WorldSectionsProps {
  activeZone: number;
  onZoneChange: (zoneIndex: number) => void;
  onProgressChange: (progress: number) => void;
  selectedSkill: SkillNode;
  onSelectSkill: (skill: SkillNode) => void;
  selectedTech: TechNode;
  onSelectTech: (tech: TechNode) => void;
  onInspectProject: (project: ProjectItem) => void;
  activeService: ServiceItem;
  onSelectService: (service: ServiceItem) => void;
  heroReady?: boolean;
  reducedMotion: boolean;
}

const SOCIAL_ICON_MAP = {
  github: GitHubMark,
  youtube: YouTubeMark,
  discord: DiscordMark,
  email: Mail,
  instagram: InstagramMark,
  facebook: FacebookMark,
};

export const WorldSections: React.FC<WorldSectionsProps> = ({
  activeZone,
  onZoneChange,
  onProgressChange,
  selectedSkill,
  onSelectSkill,
  selectedTech,
  onSelectTech,
  onInspectProject,
  activeService,
  onSelectService,
  heroReady = true,
  reducedMotion,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lastZoneRef = useRef<number>(0);
  const pythonBarRef = useRef<HTMLDivElement>(null);
  const skillReadoutRef = useRef<HTMLDivElement>(null);
  const techReadoutRef = useRef<HTMLDivElement>(null);
  const servicePanelRef = useRef<HTMLDivElement>(null);

  // Play dramatic Hero presentation as soon as the Preloader exits
  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return;
    const heroItems = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-hero-item]'));
    if (!heroItems.length) return;

    if (!heroReady) {
      gsap.set(heroItems, { y: 40, scale: 0.88, rotateX: -18, opacity: 0 });
      return;
    }

    const tween = gsap.fromTo(
      heroItems,
      { y: 40, scale: 0.88, rotateX: -18, opacity: 0 },
      {
        y: 0,
        scale: 1,
        rotateX: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.085,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      }
    );
    return () => {
      tween.kill();
    };
  }, [heroReady, reducedMotion]);

  // Reactive selection pulse + Python 56% bar sweep
  useEffect(() => {
    if (reducedMotion) return;
    const anims: gsap.core.Tween[] = [];
    if (skillReadoutRef.current) {
      anims.push(
        gsap.fromTo(
          skillReadoutRef.current,
          { y: 12, scale: 0.96, opacity: 0.72 },
          { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'expo.out', clearProps: 'transform,opacity' }
        )
      );
    }
    if (selectedSkill.id === 'python' && pythonBarRef.current) {
      anims.push(
        gsap.fromTo(
          pythonBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.8, ease: 'expo.out', transformOrigin: 'left center' }
        )
      );
    }
    return () => {
      anims.forEach((t) => t.kill());
    };
  }, [activeZone, reducedMotion, selectedSkill.id]);

  useEffect(() => {
    if (reducedMotion || !techReadoutRef.current) return;
    const tween = gsap.fromTo(
      techReadoutRef.current,
      { y: 10, scale: 0.97, opacity: 0.72 },
      { y: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'expo.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
    };
  }, [reducedMotion, selectedTech.id]);

  useEffect(() => {
    if (reducedMotion || !servicePanelRef.current) return;
    const panel = servicePanelRef.current;
    const items = panel.querySelectorAll('li');
    const tl = gsap.timeline();
    tl.fromTo(
      panel,
      { x: 18, scale: 0.97, opacity: 0.78 },
      { x: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'expo.out', clearProps: 'transform,opacity' }
    );
    if (items.length) {
      tl.fromTo(
        items,
        { x: 16, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.32, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' },
        '-=0.22'
      );
    }
    return () => {
      tl.kill();
    };
  }, [activeService.id, reducedMotion]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    let rafProgress = 0;
    const ctx = gsap.context(() => {
      // Measure actual DOM offsets so zoneCursor maps 1:1 from each section top to the 3D landmark
      const computeZoneCursor = (scrollTop: number): { cursor: number; activeIdx: number } => {
        const offsets = WORLD_ZONES.map((z) => {
          const node = document.getElementById(`zone-${z.id}`);
          return node ? node.offsetTop : 0;
        });
        const maxScroll = Math.max(1, el.scrollHeight - window.innerHeight);
        const stops = [...offsets, maxScroll];

        if (scrollTop <= stops[0]) return { cursor: 0, activeIdx: 0 };
        for (let i = 0; i < stops.length - 1; i += 1) {
          const start = stops[i];
          const end = Math.max(start + 1, stops[i + 1]);
          if (scrollTop <= end) {
            const frac = (scrollTop - start) / (end - start);
            const cursor = Math.min(stops.length - 1, i + frac);
            const activeIdx = Math.min(WORLD_ZONES.length - 1, Math.round(cursor));
            return { cursor, activeIdx };
          }
        }
        return { cursor: stops.length - 1, activeIdx: WORLD_ZONES.length - 1 };
      };

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          worldMotion.progress = self.progress;
          const { cursor, activeIdx } = computeZoneCursor(window.scrollY);
          worldMotion.zoneCursor = cursor;

          if (activeIdx !== lastZoneRef.current) {
            lastZoneRef.current = activeIdx;
            onZoneChange(activeIdx);
            ambientAudio.playZoneShift(activeIdx);
          }
          if (!rafProgress) {
            rafProgress = requestAnimationFrame(() => {
              rafProgress = 0;
              onProgressChange(self.progress);
            });
          }
        },
      });

      if (!reducedMotion) {
        const isNarrow = window.innerWidth < 768;
        const xOffset = isNarrow ? 64 : 132;

        // Layer A: Hero splits left & right synced with Zone 01 3D twin gateway pillars parting
        const heroSection = document.getElementById('zone-arrival');
        const heroLeft = el.querySelector<HTMLElement>('[data-hero-left]');
        const heroRight = el.querySelector<HTMLElement>('[data-hero-right]');
        if (heroSection && heroLeft) {
          gsap.to(heroLeft, {
            x: -xOffset * 0.85,
            y: -48,
            rotateY: 14,
            scale: 0.9,
            opacity: 0.08,
            immediateRender: false,
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.35,
            },
          });
        }
        if (heroSection && heroRight) {
          gsap.to(heroRight, {
            x: xOffset * 0.85,
            y: -40,
            rotateY: -14,
            scale: 0.88,
            opacity: 0.08,
            immediateRender: false,
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.35,
            },
          });
        }

        // Layer B: Continuous 3D Corridor Depth Approach on scroll arrival
        gsap.utils.toArray<HTMLElement>('[data-stage-in]').forEach((stage) => {
          const parentSection = stage.closest('section, footer');
          if (!parentSection) return;
          gsap.fromTo(
            stage,
            {
              y: isNarrow ? 54 : 76,
              scale: isNarrow ? 0.88 : 0.84,
              rotateX: 13,
              opacity: 0.14,
            },
            {
              y: 0,
              scale: 1,
              rotateX: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: parentSection,
                start: 'top 98%',
                end: 'top 34%',
                scrub: 0.35,
              },
            }
          );
        });

        // Layer C: Continuous Fly-Through Exit Past Camera as section scrolls upward
        gsap.utils.toArray<HTMLElement>('[data-depth-frame]').forEach((frame) => {
          const parentSection = frame.closest('section, footer');
          if (!parentSection) return;
          gsap.to(frame, {
            scale: 1.07,
            y: -56,
            rotateX: -10,
            opacity: 0.08,
            immediateRender: false,
            scrollTrigger: {
              trigger: parentSection,
              start: 'bottom 34%',
              end: 'bottom -8%',
              scrub: 0.35,
            },
          });
        });

        // Layer D1: Eyebrow laser clip-path wipes
        gsap.utils.toArray<HTMLElement>('[data-eyebrow]').forEach((node) => {
          gsap.fromTo(
            node,
            { clipPath: 'inset(0 100% 0 0)', x: -24, opacity: 0 },
            {
              clipPath: 'inset(0 0% 0 0)',
              x: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: node,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // Layer D2: Display headlines swinging forward from depth
        gsap.utils.toArray<HTMLElement>('[data-headline]').forEach((node) => {
          gsap.fromTo(
            node,
            { y: 42, scale: 0.88, rotateX: -20, opacity: 0 },
            {
              y: 0,
              scale: 1,
              rotateX: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: node,
                start: 'top 91%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // Layer D3: Supporting copy subtle rise
        gsap.utils.toArray<HTMLElement>('[data-lead]').forEach((node) => {
          gsap.fromTo(
            node,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              delay: 0.06,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: node,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // Layer D4: Snappy Expo-Out directional 3D panel sweeps
        gsap.utils.toArray<HTMLElement>('[data-anim]').forEach((node) => {
          const kind = node.dataset.anim;
          const fromVars: gsap.TweenVars = { opacity: 0 };
          if (kind === 'slide-left') {
            fromVars.x = -xOffset;
            fromVars.rotateY = 16;
            fromVars.scale = 0.88;
          } else if (kind === 'slide-right') {
            fromVars.x = xOffset;
            fromVars.rotateY = -16;
            fromVars.scale = 0.88;
          } else if (kind === 'tilt-left') {
            fromVars.x = -xOffset * 0.85;
            fromVars.y = 42;
            fromVars.rotateY = 15;
            fromVars.scale = 0.86;
          } else {
            fromVars.y = 48;
            fromVars.rotateX = -14;
            fromVars.scale = 0.88;
          }

          gsap.fromTo(node, fromVars, {
            x: 0,
            y: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            opacity: 1,
            duration: 0.82,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        // Layer E1: Row/viewport-aware batching so cards pop in sequentially across desktop rows AND per-card on mobile scroll
        const staggerCards = gsap.utils.toArray<HTMLElement>('[data-stagger-card]');
        if (staggerCards.length) {
          gsap.set(staggerCards, { y: 42, scale: 0.78, rotateX: 16, opacity: 0 });
          ScrollTrigger.batch(staggerCards, {
            start: 'top 93%',
            onEnter: (batch) =>
              gsap.to(batch, {
                y: 0,
                scale: 1,
                rotateX: 0,
                opacity: 1,
                duration: 0.72,
                stagger: 0.08,
                ease: 'back.out(1.25)',
                overwrite: true,
              }),
            onEnterBack: (batch) =>
              gsap.to(batch, {
                y: 0,
                scale: 1,
                rotateX: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.06,
                ease: 'power3.out',
                overwrite: true,
              }),
            onLeaveBack: (batch) =>
              gsap.to(batch, {
                y: 42,
                scale: 0.78,
                rotateX: 16,
                opacity: 0,
                duration: 0.35,
                ease: 'power2.in',
                overwrite: true,
              }),
          });
        }

        // Layer E2: Alternating Left / Right 3D Card Swing for Zone 05 Projects
        gsap.utils.toArray<HTMLElement>('[data-project-row]').forEach((row, idx) => {
          const fromLeft = idx % 2 === 0;
          gsap.fromTo(
            row,
            {
              x: fromLeft ? -xOffset * 0.85 : xOffset * 0.85,
              rotateY: fromLeft ? 15 : -15,
              scale: 0.86,
              opacity: 0,
            },
            {
              x: 0,
              rotateY: 0,
              scale: 1,
              opacity: 1,
              duration: 0.74,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 93%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // Layer F: Continuous multi-speed parallax on secondary floating tips
        gsap.utils.toArray<HTMLElement>('[data-parallax-y]').forEach((elNode) => {
          gsap.fromTo(
            elNode,
            { y: 36 },
            {
              y: -36,
              ease: 'none',
              scrollTrigger: {
                trigger: elNode,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      }
    }, rootRef);

    return () => {
      if (rafProgress) cancelAnimationFrame(rafProgress);
      ctx.revert();
    };
  }, [onProgressChange, onZoneChange, reducedMotion]);

  return (
    <div ref={rootRef} id="world-scroll-track" className="relative z-10">
      {/* ============================================================ */}
      {/* ZONE 01 — THE ARRIVAL / HERO                                 */}
      {/* ============================================================ */}
      <section
        id="zone-arrival"
        aria-labelledby="hero-heading"
        className="perspective-zone mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-between px-4 pt-24 pb-24 sm:px-8 sm:pt-28"
      >
        <div data-hero-item className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 font-mono text-[0.7rem] tracking-widest text-slate-300 uppercase">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-blue-300">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" aria-hidden="true" />
            {BRAND_PROFILE.availability}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            {BRAND_PROFILE.location}
          </span>
        </div>

        <div className="mt-auto mb-6 grid items-end gap-8 pt-24 pb-4 lg:my-auto lg:grid-cols-[1.15fr_0.85fr]">
          <div data-hero-left className="pointer-events-auto">
            <p data-hero-item className="font-mono text-xs tracking-[0.22em] text-blue-400 uppercase">
              Zone 01 // Spatial Entry Threshold
            </p>
            <h1
              id="hero-heading"
              data-hero-item
              className="mt-3 font-display text-[clamp(2.75rem,8vw,6.25rem)] leading-[0.94] font-bold tracking-tight text-white"
            >
              <TextScramble trigger={activeZone === 0} durationMs={650}>
                NOVA SLAYER
              </TextScramble>
            </h1>
            <p data-hero-item className="mt-4 font-display text-lg font-medium text-blue-200 sm:text-2xl">
              {BRAND_PROFILE.title}
            </p>
            <p data-hero-item className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              “{BRAND_PROFILE.tagline}”
            </p>

            <div data-hero-item className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    ambientAudio.playSelect();
                    scrollToZone('about');
                  }}
                  onPointerEnter={() => ambientAudio.playHover()}
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-400/60 bg-blue-500 px-5 py-3 font-mono text-xs font-semibold tracking-wider text-white uppercase shadow-[0_0_32px_rgba(59,130,246,0.35)] transition-colors hover:bg-blue-400"
                >
                  <span>Explore My World</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </Magnetic>

              <Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    ambientAudio.playSelect();
                    scrollToZone('projects');
                  }}
                  onPointerEnter={() => ambientAudio.playHover()}
                  className="obsidian-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-medium tracking-wider text-slate-100 uppercase transition-colors hover:border-blue-400/60 hover:text-blue-200"
                >
                  <span>View Projects</span>
                  <ArrowUpRight className="h-4 w-4 text-blue-400" aria-hidden="true" />
                </button>
              </Magnetic>
            </div>
          </div>

          <div data-parallax-y data-hero-right data-hero-item className="hidden justify-end lg:flex">
            <div className="obsidian-glass max-w-xs rounded-2xl p-4 font-mono text-xs text-slate-300">
              <p className="text-[0.68rem] tracking-widest text-blue-400 uppercase">
                World Telemetry
              </p>
              <p className="mt-2 leading-relaxed text-slate-300">
                Scroll to travel continuously along the architectural spine through all 8 connected zones.
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[0.68rem] text-slate-400">
                <span>IDENTITY</span>
                <span className="text-slate-200">{BRAND_PROFILE.name}</span>
              </div>
            </div>
          </div>
        </div>

        <div data-hero-item className="flex items-center justify-between border-t border-slate-800/70 pt-4 font-mono text-[0.68rem] tracking-widest text-slate-400 uppercase">
          <span>Scroll to enter the corridor</span>
          <span>01 / 08</span>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 02 — ABOUT ME / IDENTITY PAVILION                       */}
      {/* ============================================================ */}
      <section
        id="zone-about"
        aria-labelledby="about-heading"
        className="perspective-zone mx-auto flex min-h-[100svh] max-w-7xl items-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div
            data-depth-frame
            className="grid w-full items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]"
          >
            <div data-anim="slide-left">
              <InteractiveGlassPanel className="pointer-events-auto p-6 sm:p-8" withBeam>
                <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-blue-400 uppercase">
                  Zone 02 // Identity Pavilion
                </p>
                <h2
                  id="about-heading"
                  data-headline
                  className="mt-2 font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-tight font-semibold text-white"
                >
                  Built with curiosity on the device in my hand.
                </h2>

                <div data-lead className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {BRAND_PROFILE.aboutParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <div data-stagger-group className="mt-6 flex flex-wrap gap-3">
                  <div
                    data-stagger-card
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-400/25 bg-blue-500/10 px-3.5 py-2 text-xs text-blue-200"
                  >
                    <Smartphone className="h-4 w-4 text-blue-400" aria-hidden="true" />
                    <span>Android-First Development</span>
                  </div>
                  <div
                    data-stagger-card
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-400/25 bg-violet-500/10 px-3.5 py-2 text-xs text-violet-200"
                  >
                    <Gamepad2 className="h-4 w-4 text-violet-400" aria-hidden="true" />
                    <span>Gaming Enthusiast</span>
                  </div>
                </div>
              </InteractiveGlassPanel>
            </div>

            {/* Architectural spec grid kept open to let the 3D Android monolith breathe */}
            <div data-stagger-group className="grid gap-3 sm:grid-cols-2 lg:mt-16">
              {BRAND_PROFILE.aboutTraits.map((trait) => (
                <div
                  key={trait.label}
                  data-stagger-card
                  className="obsidian-glass rounded-xl p-4"
                >
                  <span className="font-mono text-[0.68rem] tracking-widest text-slate-400 uppercase">
                    {trait.label}
                  </span>
                  <p className="mt-1.5 font-display text-base font-semibold text-white">
                    {trait.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 03 — SKILL CONSTELLATION                                */}
      {/* ============================================================ */}
      <section
        id="zone-skills"
        aria-labelledby="skills-heading"
        className="perspective-zone mx-auto flex min-h-[105svh] max-w-7xl items-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div
            data-depth-frame
            className="grid w-full items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]"
          >
            {/* Left column leaves center-right clear for 3D Constellation nodes */}
            <div data-anim="tilt-left">
              <InteractiveGlassPanel className="pointer-events-auto p-6 sm:p-8" tone="violet" withBeam>
                <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-violet-400 uppercase">
                  Zone 03 // Skill Constellation
                </p>
                <h2
                  id="skills-heading"
                  data-headline
                  className="mt-2 font-display text-[clamp(2rem,4.4vw,3.25rem)] leading-tight font-semibold text-white"
                >
                  Connected technologies in orbit.
                </h2>
                <p data-lead className="mt-3 text-sm leading-relaxed text-slate-300">
                  Select any 3D artifact in the observatory—or choose a node below—to inspect its role and energy connections across the stack.
                </p>

                {/* Skill node selector */}
                <div
                  data-stagger-group
                  className="mt-5 flex flex-wrap gap-2"
                  role="tablist"
                  aria-label="Skills in constellation"
                >
                  {SKILL_NODES.map((skill) => {
                    const active = skill.id === selectedSkill.id;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        role="tab"
                        data-stagger-card
                        aria-selected={active}
                        onClick={() => {
                          ambientAudio.playSelect();
                          onSelectSkill(skill);
                          setCameraFocusOffset(
                            [skill.position[0] * 0.25, 0.3, 1.5],
                            [skill.position[0] * 0.35, 0.2, 0]
                          );
                          window.setTimeout(() => setCameraFocusOffset(null), 1600);
                        }}
                        onPointerEnter={() => {
                          ambientAudio.playHover();
                          worldMotion.hoveredSkillId = skill.id;
                        }}
                        onPointerLeave={() => {
                          if (worldMotion.hoveredSkillId === skill.id) {
                            worldMotion.hoveredSkillId = null;
                          }
                        }}
                        onFocus={() => {
                          worldMotion.hoveredSkillId = skill.id;
                        }}
                        onBlur={() => {
                          if (worldMotion.hoveredSkillId === skill.id) {
                            worldMotion.hoveredSkillId = null;
                          }
                        }}
                        className={cn(
                          'rounded-xl border px-3 py-2 font-mono text-xs transition-colors',
                          active
                            ? 'border-blue-400/70 bg-blue-500/25 text-white'
                            : 'border-slate-700/80 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-white'
                        )}
                      >
                        {skill.name}
                      </button>
                    );
                  })}
                </div>

                {/* Active skill detail panel */}
                <div
                  ref={skillReadoutRef}
                  className="mt-6 rounded-xl border border-slate-800 bg-[#06070c]/85 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[0.68rem] tracking-widest text-blue-400 uppercase">
                        {selectedSkill.category}
                      </span>
                      <h3 className="mt-0.5 font-display text-xl font-semibold text-white">
                        {selectedSkill.name}
                      </h3>
                    </div>
                    <span className="rounded-lg border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 font-mono text-[0.7rem] text-violet-200">
                      {selectedSkill.levelLabel}
                    </span>
                  </div>

                  {typeof selectedSkill.progress === 'number' && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between font-mono text-xs text-slate-300">
                        <span>Python learning progress</span>
                        <span className="text-blue-300">{selectedSkill.progress}%</span>
                      </div>
                      <div
                        role="meter"
                        aria-label="Python learning progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={selectedSkill.progress}
                        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800"
                      >
                        <div
                          ref={pythonBarRef}
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-400"
                          style={{ width: `${selectedSkill.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {selectedSkill.description}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    <strong className="font-medium text-slate-200">How it connects:</strong>{' '}
                    {selectedSkill.usage}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-3">
                    <span className="mr-1 font-mono text-[0.68rem] text-slate-400 uppercase">
                      Linked nodes:
                    </span>
                    {selectedSkill.connections.map((connId) => {
                      const target = SKILL_NODES.find((s) => s.id === connId);
                      if (!target) return null;
                      return (
                        <button
                          key={connId}
                          type="button"
                          onClick={() => onSelectSkill(target)}
                          onPointerEnter={() => {
                            worldMotion.hoveredSkillId = target.id;
                          }}
                          onPointerLeave={() => {
                            if (worldMotion.hoveredSkillId === target.id) {
                              worldMotion.hoveredSkillId = null;
                            }
                          }}
                          className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[0.68rem] text-blue-300 hover:border-blue-400"
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </InteractiveGlassPanel>
            </div>

            <div data-parallax-y data-anim="slide-right" className="hidden lg:flex lg:justify-end">
              <div className="obsidian-glass rounded-xl px-4 py-3 font-mono text-xs text-slate-300">
                Tip: Click any glowing 3D orb in the constellation to focus its energy lines.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 04 — TECHNOLOGY ENVIRONMENT                             */}
      {/* ============================================================ */}
      <section
        id="zone-tech"
        aria-labelledby="tech-heading"
        className="perspective-zone mx-auto flex min-h-[100svh] max-w-7xl items-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div
            data-depth-frame
            className="grid w-full items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]"
          >
            <div className="hidden lg:block" />

            <div data-anim="slide-right">
              <InteractiveGlassPanel className="pointer-events-auto p-6 sm:p-8">
                <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-sky-400 uppercase">
                  Zone 04 // Technology Laboratory
                </p>
                <h2
                  id="tech-heading"
                  data-headline
                  className="mt-2 font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-tight font-semibold text-white"
                >
                  Platforms &amp; runtime tooling.
                </h2>
                <p data-lead className="mt-3 text-sm leading-relaxed text-slate-300">
                  Inspect the holographic lab terminals to view each tool powering Chandan’s workflow.
                </p>

                <div data-stagger-group className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {TECH_NODES.map((tech) => {
                    const active = tech.id === selectedTech.id;
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        data-stagger-card
                        onClick={() => {
                          ambientAudio.playSelect();
                          onSelectTech(tech);
                          setCameraFocusOffset(
                            [tech.position[0] * 0.2, 0.2, 0.85],
                            [tech.position[0] * 0.35, 0.15, 0]
                          );
                          window.setTimeout(() => setCameraFocusOffset(null), 1500);
                        }}
                        onPointerEnter={() => {
                          ambientAudio.playHover();
                          worldMotion.hoveredTechId = tech.id;
                        }}
                        onPointerLeave={() => {
                          if (worldMotion.hoveredTechId === tech.id) {
                            worldMotion.hoveredTechId = null;
                          }
                        }}
                        onFocus={() => {
                          worldMotion.hoveredTechId = tech.id;
                        }}
                        onBlur={() => {
                          if (worldMotion.hoveredTechId === tech.id) {
                            worldMotion.hoveredTechId = null;
                          }
                        }}
                        className={cn(
                          'flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors',
                          active
                            ? 'border-sky-400/70 bg-sky-500/15 text-white'
                            : 'border-slate-800 bg-[#06070c]/70 text-slate-300 hover:border-slate-600 hover:text-white'
                        )}
                      >
                        <span className="font-mono text-[0.65rem] text-sky-400 uppercase">
                          Terminal
                        </span>
                        <span className="mt-1 font-display text-sm font-semibold">
                          {tech.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  ref={techReadoutRef}
                  className="mt-5 rounded-xl border border-slate-800 bg-[#06070c]/85 p-4"
                >
                  <div className="flex items-center gap-2 font-mono text-xs text-sky-300">
                    <Terminal className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {selectedTech.name} — {selectedTech.role}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {selectedTech.description}
                  </p>
                </div>
              </InteractiveGlassPanel>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 05 — PROJECT EXHIBITION GALLERY                         */}
      {/* ============================================================ */}
      <section
        id="zone-projects"
        aria-labelledby="projects-heading"
        className="perspective-zone mx-auto flex min-h-[125svh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div data-depth-frame className="w-full">
            <div data-anim="depth-rise" className="pointer-events-auto flex flex-wrap items-end justify-between gap-4">
              <div>
                <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-blue-400 uppercase">
                  Zone 05 // 3D Project Exhibition
                </p>
                <h2
                  id="projects-heading"
                  data-headline
                  className="mt-2 font-display text-[clamp(2.1rem,4.8vw,3.6rem)] leading-tight font-semibold text-white"
                >
                  Interactive 3D exhibition hall.
                </h2>
                <p data-lead className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                  Explore the suspended 3D sculptures floating along the atrium—tap any installation in 3D or from the exhibition directory to inspect its build details.
                </p>
              </div>

              <a
                href="https://github.com/Nova-Slayer?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="obsidian-glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs text-blue-300 transition-colors hover:border-blue-400/60 hover:text-white"
              >
                <span>All Public Repositories</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Open exhibition directory leaving center-right viewport unobstructed for the 3D gallery */}
            <div className="mt-10 grid items-start gap-4 lg:grid-cols-[minmax(0,30rem)_1fr]">
              <div className="pointer-events-auto divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#080b16]/80 backdrop-blur-xl">
                {PROJECTS.map((project) => (
                  <div
                    key={project.id}
                    data-project-row
                    onPointerEnter={() => {
                      ambientAudio.playHover();
                      worldMotion.hoveredProjectId = project.id;
                      setCameraFocusOffset(
                        [project.position[0] * 0.18, 0.22, 0.9],
                        [project.position[0] * 0.38, 0.12, 0]
                      );
                    }}
                    onPointerLeave={() => {
                      if (worldMotion.hoveredProjectId === project.id) {
                        worldMotion.hoveredProjectId = null;
                      }
                      setCameraFocusOffset(null);
                    }}
                    onFocus={() => {
                      worldMotion.hoveredProjectId = project.id;
                      setCameraFocusOffset(
                        [project.position[0] * 0.18, 0.22, 0.9],
                        [project.position[0] * 0.38, 0.12, 0]
                      );
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        if (worldMotion.hoveredProjectId === project.id) {
                          worldMotion.hoveredProjectId = null;
                        }
                        setCameraFocusOffset(null);
                      }
                    }}
                    className="group flex flex-col gap-3 p-4 transition-colors hover:bg-blue-500/[0.06] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-400">
                          {project.index}
                        </span>
                        <h3 className="font-display text-base font-semibold text-white">
                          {project.name}
                        </h3>
                        <span className="font-mono text-[0.65rem] text-slate-400 uppercase">
                          · {project.status}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {project.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-blue-500/20 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[0.65rem] text-blue-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          ambientAudio.playSelect();
                          onInspectProject(project);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/45 bg-blue-500/20 px-3 py-2 font-mono text-[0.7rem] font-medium text-blue-100 transition-colors hover:bg-blue-500/35"
                      >
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect</span>
                      </button>

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.name} on GitHub`}
                          className="reveal-on-interest inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-200 transition-colors hover:border-blue-400 hover:text-white"
                        >
                          <GitHubMark className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.name} live demo`}
                          className="reveal-on-interest inline-flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/50 bg-violet-500/20 text-violet-100 transition-colors hover:bg-violet-500/35"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div data-parallax-y data-anim="slide-right" className="hidden justify-end lg:flex">
                <div className="obsidian-glass rounded-xl px-4 py-3 font-mono text-xs text-slate-300">
                  Hover or click any 3D vitrine sculpture in the atrium to inspect its architecture.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 06 — SERVICES ATELIER                                   */}
      {/* ============================================================ */}
      <section
        id="zone-services"
        aria-labelledby="services-heading"
        className="perspective-zone mx-auto flex min-h-[100svh] max-w-7xl items-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div
            data-depth-frame
            className="grid w-full items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]"
          >
            <div data-anim="slide-left" className="pointer-events-auto">
              <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-violet-400 uppercase">
                Zone 06 // Creative Workshop
              </p>
              <h2
                id="services-heading"
                data-headline
                className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-tight font-semibold text-white"
              >
                What I build in the workshop.
              </h2>
              <p data-lead className="mt-3 text-sm leading-relaxed text-slate-300">
                Select a workshop installation in the 3D space or here to inspect how each service is crafted.
              </p>

              <div data-stagger-group className="mt-6 space-y-2.5">
                {SERVICES.map((service) => {
                  const isActive = service.id === activeService.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      data-stagger-card
                      onClick={() => {
                        ambientAudio.playSelect();
                        onSelectService(service);
                        setCameraFocusOffset(
                          [service.position[0] * 0.2, 0.25, 0.9],
                          [service.position[0] * 0.35, 0.15, 0]
                        );
                        window.setTimeout(() => setCameraFocusOffset(null), 1500);
                      }}
                      onPointerEnter={() => {
                        ambientAudio.playHover();
                        worldMotion.hoveredServiceId = service.id;
                      }}
                      onPointerLeave={() => {
                        if (worldMotion.hoveredServiceId === service.id) {
                          worldMotion.hoveredServiceId = null;
                        }
                      }}
                      onFocus={() => {
                        worldMotion.hoveredServiceId = service.id;
                      }}
                      onBlur={() => {
                        if (worldMotion.hoveredServiceId === service.id) {
                          worldMotion.hoveredServiceId = null;
                        }
                      }}
                      className={cn(
                        'w-full rounded-xl border p-4 text-left transition-colors',
                        isActive
                          ? 'border-violet-400/60 bg-violet-500/15 text-white'
                          : 'obsidian-glass text-slate-300 hover:border-slate-500 hover:text-white'
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-violet-300">
                          {service.index}
                        </span>
                        <span className="font-mono text-[0.65rem] text-slate-400">
                          {service.stackNote}
                        </span>
                      </div>
                      <p className="mt-1.5 font-display text-lg font-semibold">
                        {service.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div data-anim="slide-right">
              <div ref={servicePanelRef}>
                <InteractiveGlassPanel className="pointer-events-auto p-6 sm:p-8 lg:mt-14" tone="violet" withBeam>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-300">
                      {activeService.id === 'discord-bots' && <Bot className="h-5 w-5" aria-hidden="true" />}
                      {activeService.id === 'websites' && <Code2 className="h-5 w-5" aria-hidden="true" />}
                      {activeService.id === 'dashboards' && <Database className="h-5 w-5" aria-hidden="true" />}
                    </span>
                    <div>
                      <span className="font-mono text-xs tracking-widest text-violet-300 uppercase">
                        Installation {activeService.index}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-white">
                        {activeService.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-base leading-relaxed text-slate-200">
                    {activeService.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-5">
                    {activeService.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 font-mono text-xs text-slate-400">
                    <span>Core Stack: {activeService.stackNote}</span>
                    <button
                      type="button"
                      onClick={() => scrollToZone('contact')}
                      className="text-blue-300 hover:text-white"
                    >
                      Discuss an idea →
                    </button>
                  </div>
                </InteractiveGlassPanel>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 07 — MY JOURNEY / PROGRESSION CAUSEWAY                  */}
      {/* ============================================================ */}
      <section
        id="zone-journey"
        aria-labelledby="journey-heading"
        className="perspective-zone mx-auto flex min-h-[110svh] max-w-7xl items-center px-4 py-24 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div data-depth-frame className="pointer-events-auto w-full">
            <div data-anim="depth-rise" className="max-w-2xl">
              <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-blue-400 uppercase">
                Zone 07 // Progression Causeway
              </p>
              <h2
                id="journey-heading"
                data-headline
                className="mt-2 font-display text-[clamp(2rem,4.6vw,3.5rem)] leading-tight font-semibold text-white"
              >
                Every milestone illuminates the path forward.
              </h2>
              <p data-lead className="mt-3 text-sm leading-relaxed text-slate-300">
                A steady practice of building, learning, and shipping in public from New Delhi.
              </p>
            </div>

            <div data-stagger-group className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {JOURNEY_STEPS.map((step) => (
                <div key={step.id} data-stagger-card>
                  <InteractiveGlassPanel className="h-full p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[0.7rem] tracking-widest text-blue-400 uppercase">
                        {step.phase}
                      </span>
                      {step.highlight && (
                        <span className="rounded-md border border-blue-400/35 bg-blue-500/15 px-2 py-0.5 font-mono text-[0.65rem] text-blue-200">
                          {step.highlight}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {step.description}
                    </p>
                  </InteractiveGlassPanel>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ZONE 08 — CONTACT / COMMUNICATION CITADEL                    */}
      {/* ============================================================ */}
      <footer
        id="zone-contact"
        aria-labelledby="contact-heading"
        className="perspective-zone mx-auto flex min-h-[120svh] max-w-7xl flex-col justify-between px-4 pt-24 pb-28 sm:px-8"
      >
        <div data-stage-in className="w-full">
          <div data-depth-frame className="pointer-events-auto">
            <InteractiveGlassPanel className="p-6 sm:p-10" tone="violet" withBeam>
              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                <div data-anim="slide-left">
                  <p data-eyebrow className="font-mono text-xs tracking-[0.2em] text-violet-300 uppercase">
                    Zone 08 // Communication Citadel
                  </p>
                  <h2
                    id="contact-heading"
                    data-headline
                    className="mt-3 font-display text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.05] font-bold text-white"
                  >
                    Have an idea? Let’s build something useful.
                  </h2>
                  <p data-lead className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                    Whether it’s a custom Discord bot, a web experience, or a Node.js + Express dashboard — reach out through any orbital relay below.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Magnetic>
                      <a
                        href={`mailto:${BRAND_PROFILE.email}`}
                        onClick={() => ambientAudio.playSelect()}
                        className="inline-flex items-center gap-2 rounded-xl border border-blue-400/60 bg-blue-500 px-5 py-3 font-mono text-xs font-semibold tracking-wider text-white uppercase shadow-[0_0_28px_rgba(59,130,246,0.35)] transition-colors hover:bg-blue-400"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Send an Email</span>
                      </a>
                    </Magnetic>

                    <a
                      href="https://github.com/Nova-Slayer"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 font-mono text-xs font-medium tracking-wider text-slate-100 uppercase transition-colors hover:border-blue-400/60 hover:text-white"
                    >
                      <GitHubMark className="h-4 w-4 text-blue-400" />
                      <span>Explore GitHub</span>
                    </a>
                  </div>
                </div>

                <div data-stagger-group className="grid gap-2.5 sm:grid-cols-2">
                  {SOCIAL_CHANNELS.map((channel) => {
                    const Icon = SOCIAL_ICON_MAP[channel.kind];
                    return (
                      <a
                        key={channel.id}
                        data-stagger-card
                        href={channel.href}
                        target={channel.kind === 'email' ? undefined : '_blank'}
                        rel={channel.kind === 'email' ? undefined : 'noopener noreferrer'}
                        onPointerEnter={() => {
                          ambientAudio.playHover();
                          worldMotion.hoveredSocialId = channel.id;
                        }}
                        onPointerLeave={() => {
                          if (worldMotion.hoveredSocialId === channel.id) {
                            worldMotion.hoveredSocialId = null;
                          }
                        }}
                        onFocus={() => {
                          worldMotion.hoveredSocialId = channel.id;
                        }}
                        onBlur={() => {
                          if (worldMotion.hoveredSocialId === channel.id) {
                            worldMotion.hoveredSocialId = null;
                          }
                        }}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#06070c]/85 p-3.5 transition-colors hover:border-blue-400/50 hover:bg-blue-500/10"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-blue-300 transition-colors group-hover:border-blue-400/50 group-hover:text-white">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-semibold text-white">
                              {channel.label}
                            </p>
                            <p className="truncate font-mono text-[0.68rem] text-slate-400">
                              {channel.handle}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-300"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5 font-mono text-xs text-slate-400">
                <span>
                  © {new Date().getFullYear()} {BRAND_PROFILE.name} · {BRAND_PROFILE.brand}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                  Built on an Android device · {BRAND_PROFILE.location}
                </span>
              </div>
            </InteractiveGlassPanel>
          </div>
        </div>

        {/* Wide-angle panorama breather revealing the entire connected 3D world */}
        <div data-parallax-y className="mt-24 flex flex-col items-center justify-end pb-8 text-center">
          <p className="rounded-full border border-slate-800/80 bg-[#06070c]/75 px-4 py-1.5 font-mono text-[0.68rem] tracking-widest text-slate-300 uppercase backdrop-blur-md">
            Horizon View · NOVA SLAYER Spatial Universe
          </p>
        </div>
      </footer>
    </div>
  );
};
