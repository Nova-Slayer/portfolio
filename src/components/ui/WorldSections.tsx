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
      // Master ScrollTrigger driving continuous Liquid Chrome camera orbit, morphing & fly-through
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          worldMotion.progress = self.progress;
          const clampedVelocity = Math.max(-2.5, Math.min(2.5, self.getVelocity() / 1600));
          worldMotion.velocity = clampedVelocity;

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
      const timelineSpine = root.querySelector<HTMLElement>('[data-timeline-progress]');

      if (reducedMotion) {
        gsap.set(revealEls, { y: 0, opacity: 1 });
        if (timelineSpine) gsap.set(timelineSpine, { scaleY: 1 });
        return;
      }

      // Smooth compositor-only scroll reveals that reverse naturally on scroll-up
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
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

      // Vertical Journey spine scrubs proportionally with vertical scroll
      if (timelineSpine) {
        gsap.fromTo(
          timelineSpine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#journey-timeline',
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
    const timer = window.setTimeout(refresh, 150);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }

    return () => {
      window.clearTimeout(timer);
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
