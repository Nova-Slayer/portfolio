import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  SOCIAL_CHANNELS,
  TECH_NODES,
  WORLD_ZONES,
  type ProjectItem,
} from '../../data/portfolioData';
import { worldMotion } from '../../state/worldStore';
import { ambientAudio } from '../../audio/ambientAudio';
import { HeroSection } from '../sections/HeroSection';
import { AboutSection } from '../sections/AboutSection';
import { SkillsSection } from '../sections/SkillsSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { JourneySection } from '../sections/JourneySection';
import { ContactSection } from '../sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface WorldSectionsProps {
  onZoneChange: (zoneIndex: number) => void;
  onInspectProject: (project: ProjectItem) => void;
  onOpenCommands?: () => void;
  onNotify?: (message: string) => void;
  heroReady: boolean;
  heroSettled: boolean;
  reducedMotion: boolean;
  webglAvailable: boolean;
  use3D: boolean;
  modalOpen: boolean;
}

export const WorldSections: React.FC<WorldSectionsProps> = ({
  onZoneChange,
  onInspectProject,
  onOpenCommands,
  onNotify,
  heroReady,
  heroSettled,
  reducedMotion,
  webglAvailable,
  use3D,
  modalOpen,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lastZoneRef = useRef(0);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let decayTimer = 0;
    let decayRaf = 0;

    const decayVelocity = () => {
      worldMotion.velocity *= 0.82;
      if (Math.abs(worldMotion.velocity) < 0.002) {
        worldMotion.velocity = 0;
        decayRaf = 0;
        return;
      }
      decayRaf = requestAnimationFrame(decayVelocity);
    };

    const scheduleVelocityDecay = () => {
      if (decayRaf) {
        cancelAnimationFrame(decayRaf);
        decayRaf = 0;
      }
      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        if (Math.abs(worldMotion.velocity) >= 0.002) {
          decayRaf = requestAnimationFrame(decayVelocity);
        } else {
          worldMotion.velocity = 0;
        }
      }, 90);
    };

    const syncProgress = (progress: number, velocityPxPerSec?: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      worldMotion.progress = clamped;
      if (velocityPxPerSec !== undefined) {
        const targetVel = Math.max(-2.5, Math.min(2.5, velocityPxPerSec / 1600));
        worldMotion.velocity += (targetVel - worldMotion.velocity) * 0.25;
        scheduleVelocityDecay();
      }

      let nextZone = WORLD_ZONES.length - 1;
      for (let i = 0; i < WORLD_ZONES.length; i += 1) {
        if (clamped <= WORLD_ZONES[i].progressRange[1]) {
          nextZone = i;
          break;
        }
      }

      if (nextZone !== lastZoneRef.current) {
        lastZoneRef.current = nextZone;
        worldMotion.activeZone = nextZone;
        onZoneChange(nextZone);
        ambientAudio.playZoneShift(nextZone);
      }
    };

    const onNativeScroll = () => {
      const maxY = Math.max(1, root.offsetHeight - window.innerHeight);
      const top = -root.getBoundingClientRect().top;
      syncProgress(top / maxY);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    const ctx = gsap.context(() => {
      // Master ScrollTrigger driving existing 3D background trajectory & zone tracking
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          syncProgress(self.progress, self.getVelocity());
        },
      });

      const heroParallax = root.querySelector<HTMLElement>('[data-hero-parallax]');
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-reveal]', root);
      const lineEls = gsap.utils.toArray<HTMLElement>('[data-line-reveal]', root);
      const ruleEls = gsap.utils.toArray<HTMLElement>('[data-rule-draw]', root);
      const clipEls = gsap.utils.toArray<HTMLElement>('[data-clip-reveal]', root);
      const slideLeftEls = gsap.utils.toArray<HTMLElement>('[data-slide-left]', root);
      const slideRightEls = gsap.utils.toArray<HTMLElement>('[data-slide-right]', root);
      const scaleEls = gsap.utils.toArray<HTMLElement>('[data-scroll-scale]', root);
      const parallaxEls = gsap.utils.toArray<HTMLElement>('[data-parallax-drift]', root);
      const staggerGroups = gsap.utils.toArray<HTMLElement>('[data-stagger-group]', root);
      const journeyDots = gsap.utils.toArray<HTMLElement>('[data-journey-dot]', root);
      const timelineEl = root.querySelector<HTMLElement>('#journey-timeline');
      const timelineSpine = root.querySelector<HTMLElement>('[data-timeline-progress]');
      const timelineThumb = root.querySelector<HTMLElement>('[data-timeline-thumb]');

      if (reducedMotion) {
        gsap.set(
          [
            ...revealEls,
            ...lineEls,
            ...clipEls,
            ...slideLeftEls,
            ...slideRightEls,
            ...scaleEls,
            ...parallaxEls,
          ],
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
          }
        );
        gsap.set(ruleEls, { scaleX: 1 });
        gsap.set(journeyDots, { scale: 1, opacity: 1 });
        if (heroParallax) gsap.set(heroParallax, { y: 0, opacity: 1 });
        staggerGroups.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
          gsap.set(items, { y: 0, opacity: 1 });
        });
        if (timelineSpine) gsap.set(timelineSpine, { scaleY: 1 });
        return;
      }

      // Hero gentle lift, depth recede & soften as scroll moves into About
      if (heroParallax) {
        gsap.fromTo(
          heroParallax,
          { y: 0, scale: 1, opacity: 1 },
          {
            y: -48,
            scale: 0.985,
            opacity: 0.1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#section-arrival',
              start: 'top top',
              end: 'bottom 22%',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Draw architectural hairline dividers smoothly left-to-right
      ruleEls.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: rule,
              start: 'top 92%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Masked split-line display headings
      lineEls.forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 44, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Clip-path curtain reveals for featured visual stages
      clipEls.forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 0% 14% 0%)', y: 24, opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 89%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Directional horizontal architectural column glides
      slideLeftEls.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      slideRightEls.forEach((el) => {
        gsap.fromTo(
          el,
          { x: 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Scrubbed scroll-depth scale settles cleanly into focal position
      scaleEls.forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.94 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 94%',
              end: 'center 58%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Subtle vertical counter-parallax layers for floating depth
      parallaxEls.forEach((el) => {
        const amt = Number(el.getAttribute('data-parallax-drift') || '16');
        gsap.fromTo(
          el,
          { y: amt },
          {
            y: -amt,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Single compositor reveal elements
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Sequenced staggered rows / cards / buttons
      staggerGroups.forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>('[data-stagger-item]', group);
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Individual journey dot spring pop-in as each milestone enters
      journeyDots.forEach((dot) => {
        gsap.fromTo(
          dot,
          { scale: 0.45, opacity: 0.35 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.55,
            ease: 'back.out(2.2)',
            scrollTrigger: {
              trigger: dot,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
              fastScrollEnd: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // Journey vertical timeline scrub (beam scaleY + traveling indicator transform)
      if (timelineEl && timelineSpine) {
        gsap.fromTo(
          timelineSpine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineEl,
              start: 'top 76%',
              end: 'bottom 68%',
              scrub: 0.25,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (timelineEl && timelineThumb) {
        gsap.fromTo(
          timelineThumb,
          { y: 0 },
          {
            y: () => Math.max(0, timelineEl.clientHeight - 20),
            ease: 'none',
            scrollTrigger: {
              trigger: timelineEl,
              start: 'top 76%',
              end: 'bottom 68%',
              scrub: 0.25,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 160);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    const onVisibility = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      window.clearTimeout(timer);
      window.clearTimeout(decayTimer);
      if (decayRaf) cancelAnimationFrame(decayRaf);
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.revert();
    };
  }, [onZoneChange, reducedMotion, use3D]);

  const handleLayoutChange = () => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      ScrollTrigger.refresh();
    }, 120);
  };

  if (use3D) {
    return (
      <div ref={rootRef} className="relative w-full">
        {/* 01 HOME — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-arrival" data-zone="0" aria-label="Introduction" className="min-h-svh">
          <div className="sr-only">
            <h1>{BRAND_PROFILE.brand}</h1>
            <p>{BRAND_PROFILE.name} — {BRAND_PROFILE.location}</p>
            <p>{BRAND_PROFILE.title}</p>
            <p>{BRAND_PROFILE.tagline}</p>
          </div>
        </section>

        {/* 02 ABOUT — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-about" data-zone="1" aria-label="About" className="min-h-svh">
          <div className="sr-only">
            <h2>About — Building directly from an Android phone.</h2>
            {BRAND_PROFILE.aboutParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <dl>
              {BRAND_PROFILE.aboutTraits.map((t) => (
                <div key={t.label}>
                  <dt>{t.label}</dt>
                  <dd>{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 03 SKILLS — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-skills" data-zone="2" aria-label="Skills and Stack" className="min-h-svh">
          <div className="sr-only">
            <h2>Languages &amp; Core Stack</h2>
            <ul>
              {SKILL_NODES.map((s) => (
                <li key={s.id}>
                  {s.name} — {s.levelLabel}: {s.description} ({s.usage})
                  {s.progress !== undefined && (
                    <div
                      role="meter"
                      aria-label={`${s.name} learning progress`}
                      aria-valuenow={s.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      {s.progress}%
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <ul>
              {TECH_NODES.map((t) => (
                <li key={t.id}>{t.name} — {t.role}: {t.description}</li>
              ))}
            </ul>
            <ul>
              {SERVICES.map((srv) => (
                <li key={srv.id}>{srv.title}: {srv.summary}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 04 PROJECTS — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-projects" data-zone="3" aria-label="Selected Projects" className="min-h-svh">
          <div className="sr-only">
            <h2>Recent Web &amp; Tooling Builds</h2>
            <ul>
              {PROJECTS.map((p) => (
                <li key={p.id}>
                  <h3>{p.name}</h3>
                  <p>{p.description} {p.details}</p>
                  {p.githubUrl && <a href={p.githubUrl}>{p.name} GitHub</a>}
                  {p.liveUrl && <a href={p.liveUrl}>{p.name} Live Demo</a>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 05 JOURNEY — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-journey" data-zone="4" aria-label="Journey" className="min-h-svh">
          <div className="sr-only">
            <h2>Step by step, shipped in public</h2>
            <ol>
              {JOURNEY_STEPS.map((st) => (
                <li key={st.id}>
                  {st.phase}: {st.title} — {st.description}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 06 CONTACT — Spatial Scroll Anchor & Semantic Landmark */}
        <section id="section-contact" data-zone="5" aria-label="Contact" className="min-h-svh">
          <div className="sr-only">
            <h2>Have a project in mind? Let&apos;s talk.</h2>
            <p>{BRAND_PROFILE.email}</p>
            <ul>
              {SOCIAL_CHANNELS.map((c) => (
                <li key={c.id}>
                  <a href={c.href}>{c.label}: {c.handle}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <HeroSection
        heroReady={heroReady}
        heroSettled={heroSettled}
        reducedMotion={reducedMotion}
        onOpenCommands={onOpenCommands}
        onNotify={onNotify}
      />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection
        onInspectProject={onInspectProject}
        onLayoutChange={handleLayoutChange}
        webglAvailable={webglAvailable}
        reducedMotion={reducedMotion}
        modalOpen={modalOpen}
      />
      <JourneySection />
      <ContactSection onLayoutChange={handleLayoutChange} onNotify={onNotify} />
    </div>
  );
};
