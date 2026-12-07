import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WORLD_ZONES, type ProjectItem } from '../../data/portfolioData';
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

    const ctx = gsap.context(() => {
      // Master ScrollTrigger driving existing 3D background trajectory & zone tracking
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          worldMotion.progress = self.progress;
          const targetVel = Math.max(-2.5, Math.min(2.5, self.getVelocity() / 1600));
          worldMotion.velocity += (targetVel - worldMotion.velocity) * 0.25;
          scheduleVelocityDecay();

          let nextZone = WORLD_ZONES.length - 1;
          for (let i = 0; i < WORLD_ZONES.length; i += 1) {
            if (self.progress <= WORLD_ZONES[i].progressRange[1]) {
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
      window.clearTimeout(timer);
      window.clearTimeout(decayTimer);
      if (decayRaf) cancelAnimationFrame(decayRaf);
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.revert();
    };
  }, [onZoneChange, reducedMotion]);

  const handleLayoutChange = () => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      ScrollTrigger.refresh();
    }, 120);
  };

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
