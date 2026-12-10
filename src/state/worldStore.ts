import * as THREE from 'three';
import type { ProjectGroup } from '../data/portfolioData';

export type SkillsSpatialTab = 'skills' | 'stack' | 'services';
export type AboutSpatialTab = 'bio' | 'profile' | 'pillars';
export type ProjectFilterKey = 'all' | ProjectGroup;

/**
 * Shared spatial motion & selection state synced with GSAP ScrollTrigger, pointer input,
 * HUD controls, and interactive 3D world objects for zero React re-renders inside useFrame.
 */
export const worldMotion = {
  progress: 0,
  velocity: 0,
  activeZone: 0,
  entered: false,
  pointerX: 0,
  pointerY: 0,
  hoveredProjectId: null as string | null,
  hoveredSkillId: null as string | null,
  focusOffset: new THREE.Vector3(0, 0, 0),
  focusTargetOffset: new THREE.Vector3(0, 0, 0),
  focusActive: false,
  planetCoreWorldPos: new THREE.Vector3(0, 0, 0),
  lobeWorldPositions: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 0)),
  aboutTab: 'bio' as AboutSpatialTab,
  skillsTab: 'skills' as SkillsSpatialTab,
  selectedSkillIndex: 0,
  selectedTechIndex: 0,
  selectedServiceIndex: 0,
  projectFilter: 'all' as ProjectFilterKey,
  selectedProjectIndex: 0,
  selectedJourneyIndex: 0,
  selectedContactIndex: 0,
};

let focusTimerId: number | null = null;

export function setCameraFocusOffset(
  offset: [number, number, number] | null,
  targetOffset: [number, number, number] | null = null,
  autoResetMs?: number
): void {
  if (focusTimerId !== null) {
    window.clearTimeout(focusTimerId);
    focusTimerId = null;
  }
  if (!offset) {
    worldMotion.focusOffset.set(0, 0, 0);
    worldMotion.focusTargetOffset.set(0, 0, 0);
    worldMotion.focusActive = false;
    return;
  }
  worldMotion.focusOffset.set(...offset);
  worldMotion.focusTargetOffset.set(...(targetOffset ?? [0, 0, 0]));
  worldMotion.focusActive = true;

  if (autoResetMs && autoResetMs > 0) {
    focusTimerId = window.setTimeout(() => {
      focusTimerId = null;
      setCameraFocusOffset(null);
    }, autoResetMs);
  }
}

export function scrollToSection(sectionId: string, instant = false): void {
  const target = document.getElementById(sectionId);
  if (!target) return;
  target.scrollIntoView({
    behavior: instant ? 'auto' : 'smooth',
    block: 'start',
  });
}

// Keep alias compatible for any callers
export const scrollToZone = (id: string, instant = false): void => {
  scrollToSection(`section-${id}`, instant);
};
