import * as THREE from 'three';

/**
 * Mutable spatial state updated by GSAP ScrollTrigger, DOM interactions,
 * and pointer listeners — consumed directly inside R3F useFrame at 60fps
 * without causing React re-renders per scroll/hover frame.
 */
export const worldMotion = {
  progress: 0,
  zoneCursor: 0,
  activeZone: 0,
  pointerX: 0,
  pointerY: 0,
  hoveredSkillId: null as string | null,
  hoveredTechId: null as string | null,
  hoveredProjectId: null as string | null,
  hoveredServiceId: null as string | null,
  hoveredSocialId: null as string | null,
  focusOffset: new THREE.Vector3(0, 0, 0),
  focusTargetOffset: new THREE.Vector3(0, 0, 0),
  focusActive: false,
};

export const ZONE_CAMERA_STOPS = [
  new THREE.Vector3(0, 2.6, 14.5),     // 0: Zone 01 Hero Arrival Gate (z=0)
  new THREE.Vector3(-2.6, 2.7, -15),   // 1: Zone 02 Identity Pavilion (z=-28)
  new THREE.Vector3(2.9, 3.2, -44),    // 2: Zone 03 Skill Constellation (z=-58)
  new THREE.Vector3(-2.9, 3.0, -74),   // 3: Zone 04 Technology Lab (z=-88)
  new THREE.Vector3(2.4, 2.8, -104),   // 4: Zone 05 Project Exhibition (z=-122)
  new THREE.Vector3(-2.4, 2.9, -139),  // 5: Zone 06 Services Atelier (z=-152)
  new THREE.Vector3(0.9, 3.5, -166),   // 6: Zone 07 Journey Causeway (z=-182)
  new THREE.Vector3(0, 3.2, -196),     // 7: Zone 08 Communication Citadel (z=-212)
  new THREE.Vector3(14, 15.5, -166),   // 8: Finale Wide-angle full-world panorama
];

export const ZONE_LOOKAT_STOPS = [
  new THREE.Vector3(0, 1.8, -2),       // 0: Hero Core
  new THREE.Vector3(0.4, 1.8, -28),    // 1: Identity Pavilion
  new THREE.Vector3(0, 2.6, -59),      // 2: Skill Constellation
  new THREE.Vector3(0, 2.0, -88),      // 3: Tech Lab
  new THREE.Vector3(0, 2.0, -122),     // 4: Project Hall
  new THREE.Vector3(0, 1.8, -152),     // 5: Services Atelier
  new THREE.Vector3(0, 2.1, -184),     // 6: Journey Causeway
  new THREE.Vector3(0, 2.2, -214),     // 7: Citadel Center
  new THREE.Vector3(0, 2.2, -110),     // 8: Wide view looking back across all zones
];

export const cameraSpline = new THREE.CatmullRomCurve3(
  ZONE_CAMERA_STOPS,
  false,
  'catmullrom',
  0.45
);

export const lookAtSpline = new THREE.CatmullRomCurve3(
  ZONE_LOOKAT_STOPS,
  false,
  'catmullrom',
  0.45
);

export function setCameraFocusOffset(
  offset: [number, number, number] | null,
  targetOffset: [number, number, number] | null = null
): void {
  if (!offset) {
    worldMotion.focusOffset.set(0, 0, 0);
    worldMotion.focusTargetOffset.set(0, 0, 0);
    worldMotion.focusActive = false;
    return;
  }
  worldMotion.focusOffset.set(...offset);
  worldMotion.focusTargetOffset.set(...(targetOffset ?? [0, 0, 0]));
  worldMotion.focusActive = true;
}

export function scrollToZone(zoneId: string, instant = false): void {
  const target = document.getElementById(`zone-${zoneId}`);
  if (!target) return;
  const reduced =
    instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });
}
