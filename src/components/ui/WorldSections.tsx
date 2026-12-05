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

interface WorldSectionsProps {
  onZoneChange: (zoneIndex: number) => void;
  onInspectProject: (project: ProjectItem) => void;
  heroReady: boolean;
  reducedMotion: boolean;
  webglAvailable: boolean;
  modalOpen: boolean;
}

export const WorldSections: React.FC<WorldSectionsProps> = ({
  onZoneChange,
  onInspectProject,
  heroReady,
  reducedMotion,
  webglAvailable,
  modalOpen,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lastZoneRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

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

      const revealEls = gsap.utils.toArray<HTMLElement>('[data-reveal]', root);
      const lineEls = gsap.utils.toArray<HTMLElement>('[data-line-reveal]', root);
      const ruleEls = gsap.utils.toArray<HTMLElement>('[data-rule-draw]', root);
      const staggerGroups = gsap.utils.toArray<HTMLElement>('[data-stagger-group]', root);
      const timelineEl = root.querySelector<HTMLElement>('#journey-timeline');
      const timelineSpine = root.querySelector<HTMLElement>('[data-timeline-progress]');
      const timelineThumb = root.querySelector<HTMLElement>('[data-timeline-thumb]');

      if (reducedMotion) {
        gsap.set([...revealEls, ...lineEls], { y: 0, opacity: 1 });
        gsap.set(ruleEls, { scaleX: 1 });
        staggerGroups.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
          gsap.set(items, { y: 0, opacity: 1 });
        });
        if (timelineSpine) gsap.set(timelineSpine, { scaleY: 1 });
        return;
      }

      // Draw hairline architectural dividers along X axis on enter
      ruleEls.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.78,
            ease: 'power3.out',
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
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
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

      // Sequenced staggered rows / cards
      staggerGroups.forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>('[data-stagger-item]', group);
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.065,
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
              scrub: 0.2,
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
              scrub: 0.2,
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
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.revert();
    };
  }, [onZoneChange, reducedMotion]);

  return (
    <div ref={rootRef} className="relative w-full">
      <HeroSection heroReady={heroReady} reducedMotion={reducedMotion} />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection
        onInspectProject={onInspectProject}
        webglAvailable={webglAvailable}
        reducedMotion={reducedMotion}
        modalOpen={modalOpen}
      />
      <JourneySection />
      <ContactSection />
    </div>
  );
};
