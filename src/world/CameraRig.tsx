import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { worldMotion } from '../state/worldStore';

interface CameraRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

const CAMERA_STOPS = [
  new THREE.Vector3(-1.85, 0.25, 6.2),   // 0.00 Hero: Liquid Chrome prominently framed right-center
  new THREE.Vector3(2.8, 0.75, 4.1),     // 0.20 About: Camera orbits around sculpture flank
  new THREE.Vector3(-1.45, 0.35, 3.1),   // 0.40 Skills: Gradually approaches sculpture
  new THREE.Vector3(0.0, 0.08, -1.8),    // 0.60 Projects: Travels cleanly THROUGH parted chrome rings
  new THREE.Vector3(2.4, -0.35, -6.4),   // 0.80 Journey: Exits tunnel, chrome blobs recombine
  new THREE.Vector3(-1.4, 0.25, -7.2),   // 1.00 Contact: Serene re-coalesced horizon view
];

const LOOKAT_STOPS = [
  new THREE.Vector3(-0.95, 0.0, 0.0),    // Offsets core gracefully right on desktop Hero
  new THREE.Vector3(0.15, 0.05, 0.0),
  new THREE.Vector3(-0.35, 0.0, 0.0),
  new THREE.Vector3(0.0, 0.0, -4.8),     // Looks ahead during fly-through
  new THREE.Vector3(0.1, 0.0, 0.0),
  new THREE.Vector3(-0.35, 0.05, 0.0),
];

const cameraSpline = new THREE.CatmullRomCurve3(CAMERA_STOPS, false, 'catmullrom', 0.5);
const lookAtSpline = new THREE.CatmullRomCurve3(LOOKAT_STOPS, false, 'catmullrom', 0.5);
const ZERO_VEC = new THREE.Vector3(0, 0, 0);

/**
 * Smooth Scroll-Driven 3D Camera Rig:
 * Orbits, approaches, passes through, and steps back from the Liquid Chrome assembly
 * strictly tracking `worldMotion.progress` (0..1) so scroll-up reverses seamlessly.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ isMobile, reducedMotion }) => {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(-1.85, 0.25, 6.2));
  const desiredLook = useRef(new THREE.Vector3(-0.95, 0.0, 0.0));
  const currentLook = useRef(new THREE.Vector3(-0.95, 0.0, 0.0));
  const smoothedFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedTargetFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedProgress = useRef(0);
  const entryBlend = useRef(1);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = isMobile ? 54 : 40;
    cam.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = THREE.MathUtils.clamp(worldMotion.progress, 0, 1);

    if (reducedMotion) {
      smoothedProgress.current = targetP;
      entryBlend.current = 0;
    } else {
      smoothedProgress.current = THREE.MathUtils.damp(smoothedProgress.current, targetP, 6.5, dt);
      const targetEntry = worldMotion.entered ? 0 : 1;
      entryBlend.current = THREE.MathUtils.damp(entryBlend.current, targetEntry, 2.4, dt);
    }

    cameraSpline.getPointAt(smoothedProgress.current, desiredPos.current);
    lookAtSpline.getPointAt(smoothedProgress.current, desiredLook.current);

    if (entryBlend.current > 0.002 && !reducedMotion) {
      desiredPos.current.z += entryBlend.current * 4.2;
      desiredPos.current.y += entryBlend.current * 1.1;
    }

    if (isMobile) {
      // Keep subject horizontally centered and comfortably framed above Hero copy
      desiredPos.current.x *= 0.2;
      desiredLook.current.x *= 0.15;
      desiredPos.current.z += desiredPos.current.z >= 0 ? 1.2 : -1.2;
      const heroLift = Math.max(0, 1 - smoothedProgress.current * 4.5);
      desiredLook.current.y -= 0.22 + heroLift * 0.45;
    } else if (!reducedMotion) {
      desiredPos.current.x += worldMotion.pointerX * 0.42;
      desiredPos.current.y += worldMotion.pointerY * 0.22;
    }

    const fTarget = worldMotion.focusActive ? worldMotion.focusOffset : ZERO_VEC;
    const tTarget = worldMotion.focusActive ? worldMotion.focusTargetOffset : ZERO_VEC;
    smoothedFocus.current.lerp(fTarget, reducedMotion ? 1 : Math.min(1, dt * 6));
    smoothedTargetFocus.current.lerp(tTarget, reducedMotion ? 1 : Math.min(1, dt * 6));

    desiredPos.current.add(smoothedFocus.current);
    desiredLook.current.add(smoothedTargetFocus.current);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      currentLook.current.copy(desiredLook.current);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 7, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 7, dt);

      currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, desiredLook.current.x, 7, dt);
      currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, desiredLook.current.y, 7, dt);
      currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, desiredLook.current.z, 7, dt);
    }

    camera.lookAt(currentLook.current);
  });

  return null;
};
