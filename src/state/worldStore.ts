import * as THREE from 'three';

/**
 * Mutable spatial state updated by scroll & pointer listeners —
 * read directly inside R3F useFrame without triggering React re-renders.
 */
export const worldMotion = {
  progress: 0,
  zoneCursor: 0,
  activeZone: 0,
  entered: false,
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

// Camera positions subtly biased so desktop UI lanes never cover 3D landmarks
export const ZONE_CAMERA_STOPS = [
  new THREE.Vector3(-3.0, 2.7, 14.5),   // 0: Zone 01 Hero (UI left -> 3D right/center)
  new THREE.Vector3(-3.4, 2.8, -14.5),  // 1: Zone 02 About (UI left -> 3D right)
  new THREE.Vector3(-3.2, 3.1, -43.5),  // 2: Zone 03 Skills (UI left -> 3D right)
  new THREE.Vector3(3.4, 3.0, -73.5),   // 3: Zone 04 Tech Lab (UI right -> 3D left)
  new THREE.Vector3(-3.2, 2.9, -104.5), // 4: Zone 05 Projects (UI left -> 3D right)
  new THREE.Vector3(-3.2, 2.9, -138.5), // 5: Zone 06 Services (UI left -> 3D right)
  new THREE.Vector3(0, 3.3, -165.5),    // 6: Zone 07 Journey (centered valley causeway)
  new THREE.Vector3(0, 3.5, -196.0),    // 7: Zone 08 Citadel (centered citadel spire)
  new THREE.Vector3(6.5, 11.5, -172),   // 8: Finale panorama
];

export const ZONE_LOOKAT_STOPS = [
  new THREE.Vector3(-1.9, 2.1, -1.5),   // 0
  new THREE.Vector3(-2.3, 2.2, -28),    // 1
  new THREE.Vector3(-2.1, 2.4, -58.5),  // 2
  new THREE.Vector3(2.2, 2.2, -88),     // 3
  new THREE.Vector3(-2.1, 2.1, -122),   // 4
  new THREE.Vector3(-2.1, 2.2, -152),   // 5
  new THREE.Vector3(0, 2.2, -184),      // 6
  new THREE.Vector3(0, 2.5, -212),      // 7
  new THREE.Vector3(0, 2.0, -115),      // 8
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
