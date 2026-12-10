import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { worldMotion } from '../state/worldStore';

interface CameraRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

const CAMERA_STOPS = [
  new THREE.Vector3(-1.85, 0.25, 6.2),   // 0.00 Home: Liquid Chrome framed heroically on right-center
  new THREE.Vector3(2.85, 0.75, 4.1),    // 0.20 About: Camera sweeps smoothly around right flank
  new THREE.Vector3(-1.45, 0.38, 3.15),  // 0.40 Skills: Approaches kinetic gimbal constellation
  new THREE.Vector3(0.0, 0.08, -1.8),    // 0.60 Projects: Flies straight through parted chrome rings
  new THREE.Vector3(2.45, -0.35, -6.4),  // 0.80 Journey: Exits tunnel, satellites recombine
  new THREE.Vector3(-1.4, 0.25, -7.2),   // 1.00 Contact: Serene re-coalesced horizon view
];

const LOOKAT_STOPS = [
  new THREE.Vector3(-0.92, 0.0, 0.0),    // Frames Chrome Planet cleanly right of left Hero monolith
  new THREE.Vector3(0.15, 0.05, 0.0),
  new THREE.Vector3(-0.35, 0.0, 0.0),
  new THREE.Vector3(0.0, 0.0, -4.8),
  new THREE.Vector3(0.1, 0.0, 0.0),
  new THREE.Vector3(-0.35, 0.05, 0.0),
];

const cameraSpline = new THREE.CatmullRomCurve3(CAMERA_STOPS, false, 'catmullrom', 0.5);
const lookAtSpline = new THREE.CatmullRomCurve3(LOOKAT_STOPS, false, 'catmullrom', 0.5);
const ZERO_VEC = new THREE.Vector3(0, 0, 0);

/**
 * Coordinated Smooth Scroll-Driven 3D Camera Rig:
 * Orbits, breathes FOV subtly on fast scroll, flies through the chrome portal,
 * and steps back smoothly matching `worldMotion.progress` in both directions.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ isMobile }) => {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(-1.85, 0.25, 6.2));
  const desiredLook = useRef(new THREE.Vector3(-0.92, 0.0, 0.0));
  const currentLook = useRef(new THREE.Vector3(-0.92, 0.0, 0.0));
  const smoothedFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedTargetFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedProgress = useRef(0);
  const smoothedVel = useRef(0);
  const entryBlend = useRef(1);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = isMobile ? 52 : 40;
    cam.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = THREE.MathUtils.clamp(worldMotion.progress, 0, 1);

    smoothedProgress.current = THREE.MathUtils.damp(smoothedProgress.current, targetP, 6.5, dt);
    const targetEntry = worldMotion.entered ? 0 : 1;
    entryBlend.current = THREE.MathUtils.damp(entryBlend.current, targetEntry, 2.8, dt);
    smoothedVel.current = THREE.MathUtils.damp(smoothedVel.current, worldMotion.velocity, 7, dt);

    cameraSpline.getPointAt(smoothedProgress.current, desiredPos.current);
    lookAtSpline.getPointAt(smoothedProgress.current, desiredLook.current);

    if (entryBlend.current > 0.002) {
      desiredPos.current.z += entryBlend.current * 4.4;
      desiredPos.current.y += entryBlend.current * 1.15;
    }

    if (isMobile) {
      desiredPos.current.x *= 0.2;
      desiredLook.current.x *= 0.15;
      desiredPos.current.z += desiredPos.current.z >= 0 ? 1.2 : -1.2;
      const heroLift = Math.max(0, 1 - smoothedProgress.current * 4.5);
      desiredLook.current.y -= 0.22 + heroLift * 0.48;
    } else {
      desiredPos.current.x += worldMotion.pointerX * 0.46;
      desiredPos.current.y += worldMotion.pointerY * 0.24;
    }

    const fTarget = worldMotion.focusActive ? worldMotion.focusOffset : ZERO_VEC;
    const tTarget = worldMotion.focusActive ? worldMotion.focusTargetOffset : ZERO_VEC;
    smoothedFocus.current.lerp(fTarget, Math.min(1, dt * 6));
    smoothedTargetFocus.current.lerp(tTarget, Math.min(1, dt * 6));

    desiredPos.current.add(smoothedFocus.current);
    desiredLook.current.add(smoothedTargetFocus.current);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 7, dt);

    currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, desiredLook.current.x, 7, dt);
    currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, desiredLook.current.y, 7, dt);
    currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, desiredLook.current.z, 7, dt);

    camera.lookAt(currentLook.current);

    // Subtle cinematic FOV speed breathing when scrubbing quickly through portals
    const cam = camera as THREE.PerspectiveCamera;
    const baseFov = isMobile ? 52 : 40;
    const targetFov = baseFov + Math.min(2.2, Math.abs(smoothedVel.current) * 1.15);
    if (Math.abs(cam.fov - targetFov) > 0.02) {
      cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 7, dt);
      cam.updateProjectionMatrix();
    }
  });

  return null;
};
