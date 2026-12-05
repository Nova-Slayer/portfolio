import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  ZONE_CAMERA_STOPS,
  cameraSpline,
  lookAtSpline,
  worldMotion,
} from '../state/worldStore';

interface CameraRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Smoothly drives the single world camera along the continuous Catmull-Rom spine
 * synchronized 1:1 with `worldMotion.zoneCursor` (0..8), plus damped focus offsets.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ isMobile, reducedMotion }) => {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 2.6, 14.5));
  const desiredLook = useRef(new THREE.Vector3(0, 1.8, -2));
  const currentLook = useRef(new THREE.Vector3(0, 1.8, -2));
  const smoothedFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedTargetFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedCursor = useRef(0);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = isMobile ? 50 : 38;
    cam.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const maxStop = ZONE_CAMERA_STOPS.length - 1;
    const targetU = THREE.MathUtils.clamp(worldMotion.zoneCursor / maxStop, 0, 1);

    if (reducedMotion) {
      smoothedCursor.current = targetU;
    } else {
      smoothedCursor.current = THREE.MathUtils.damp(
        smoothedCursor.current,
        targetU,
        6.5,
        dt
      );
    }

    cameraSpline.getPointAt(smoothedCursor.current, desiredPos.current);
    lookAtSpline.getPointAt(smoothedCursor.current, desiredLook.current);

    if (isMobile) {
      desiredPos.current.z += 2.2;
      desiredPos.current.y += 0.55;
      desiredLook.current.y += 0.35;
    }

    if (!reducedMotion) {
      const parallaxScale = isMobile ? 0.25 : 0.65;
      desiredPos.current.x += worldMotion.pointerX * parallaxScale;
      desiredPos.current.y += worldMotion.pointerY * (parallaxScale * 0.45);
    }

    // Smoothly blend inspection/hover camera offsets
    const fTarget = worldMotion.focusActive ? worldMotion.focusOffset : ZERO_VEC;
    const tTarget = worldMotion.focusActive ? worldMotion.focusTargetOffset : ZERO_VEC;
    smoothedFocus.current.lerp(fTarget, reducedMotion ? 1 : Math.min(1, dt * 6));
    smoothedTargetFocus.current.lerp(tTarget, reducedMotion ? 1 : Math.min(1, dt * 6));

    desiredPos.current.add(smoothedFocus.current);
    desiredLook.current.add(smoothedTargetFocus.current);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      currentLook.current.copy(desiredLook.current);
      camera.lookAt(currentLook.current);
      camera.rotation.z = 0;
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 7, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 7, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 7, dt);

      currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, desiredLook.current.x, 7, dt);
      currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, desiredLook.current.y, 7, dt);
      currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, desiredLook.current.z, 7, dt);

      camera.lookAt(currentLook.current);

      // Dynamic velocity FOV & subtle banking roll while traveling along the spine
      const cam = camera as THREE.PerspectiveCamera;
      const baseFov = isMobile ? 50 : 38;
      const travelSpeed = Math.min(1, Math.abs(targetU - smoothedCursor.current) * 18);
      const targetFov = baseFov + travelSpeed * 4.5;
      if (Math.abs(cam.fov - targetFov) > 0.02) {
        cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 6, dt);
        cam.updateProjectionMatrix();
      }
      const targetRoll = -worldMotion.pointerX * 0.014 + (targetU - smoothedCursor.current) * 0.16;
      camera.rotation.z = THREE.MathUtils.damp(
        camera.rotation.z,
        THREE.MathUtils.clamp(targetRoll, -0.032, 0.032),
        6,
        dt
      );
    }
  });

  return null;
};

const ZERO_VEC = new THREE.Vector3(0, 0, 0);
