import * as THREE from 'three';

/**
 * Shared spatial motion state synced with GSAP ScrollTrigger and pointer input.
 * Read directly inside R3F useFrame for zero React re-renders per frame.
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
  const reduced =
    instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

// Keep alias compatible for any callers
export const scrollToZone = (id: string, instant = false): void => {
  scrollToSection(`section-${id}`, instant);
};
