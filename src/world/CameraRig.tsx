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

const ZERO_VEC = new THREE.Vector3(0, 0, 0);

/**
 * Lightweight 60fps spline camera rig.
 * - On desktop: frames 3D subjects inside the open side of each split section.
 * - On mobile: centers subjects horizontally and raises them cleanly into the upper
 *   38% showcase stage above each section card so UI never obscures the 3D artwork.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ isMobile, reducedMotion }) => {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 2.8, 15.5));
  const desiredLook = useRef(new THREE.Vector3(0, 1.5, -2));
  const currentLook = useRef(new THREE.Vector3(0, 1.5, -2));
  const smoothedFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedTargetFocus = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedCursor = useRef(0);
  const entryBlend = useRef(1);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = isMobile ? 58 : 38;
    cam.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const maxStop = ZONE_CAMERA_STOPS.length - 1;
    const targetU = THREE.MathUtils.clamp(worldMotion.zoneCursor / maxStop, 0, 1);

    if (reducedMotion) {
      smoothedCursor.current = targetU;
      entryBlend.current = 0;
    } else {
      smoothedCursor.current = THREE.MathUtils.damp(smoothedCursor.current, targetU, 7.5, dt);
      const targetEntry = worldMotion.entered ? 0 : 1;
      entryBlend.current = THREE.MathUtils.damp(entryBlend.current, targetEntry, 2.8, dt);
    }

    cameraSpline.getPointAt(smoothedCursor.current, desiredPos.current);
    lookAtSpline.getPointAt(smoothedCursor.current, desiredLook.current);

    if (entryBlend.current > 0.002 && !reducedMotion) {
      desiredPos.current.z += entryBlend.current * 6.5;
      desiredPos.current.y += entryBlend.current * 2.2;
      desiredLook.current.y += entryBlend.current * 0.45;
    }

    if (isMobile) {
      // Wide-angle framing centered horizontally so side wings/satellites never crop on 360px portrait screens
      desiredPos.current.x *= 0.14;
      desiredLook.current.x *= 0.1;
      desiredPos.current.z += 5.4;
      desiredPos.current.y += 0.65;
      desiredLook.current.y -= 0.72;
    } else if (!reducedMotion) {
      desiredPos.current.x += worldMotion.pointerX * 0.55;
      desiredPos.current.y += worldMotion.pointerY * 0.25;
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
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 8, dt);

      currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, desiredLook.current.x, 8, dt);
      currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, desiredLook.current.y, 8, dt);
      currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, desiredLook.current.z, 8, dt);
    }

    camera.lookAt(currentLook.current);
  });

  return null;
};
