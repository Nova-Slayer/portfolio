import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { worldMotion } from '../../state/worldStore';

interface Zone02AboutProps {
  reducedMotion: boolean;
}

/**
 * Zone 02 — Identity Pavilion (z = -28).
 * Architectural wings, Android monolith, and data slabs emerge smoothly into alignment
 * as the camera approaches Zone 02.
 */
export const Zone02About: React.FC<Zone02AboutProps> = ({ reducedMotion }) => {
  const monolithRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const slabsRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const raw = THREE.MathUtils.clamp((worldMotion.zoneCursor - 0.15) / 0.85, 0, 1);
    const emerge = raw * raw * (3 - 2 * raw);

    if (leftWingRef.current) {
      leftWingRef.current.position.x = THREE.MathUtils.damp(
        leftWingRef.current.position.x,
        -5.2 - (1 - emerge) * 1.9,
        6,
        dt
      );
      leftWingRef.current.rotation.y = THREE.MathUtils.damp(
        leftWingRef.current.rotation.y,
        0.15 + (1 - emerge) * 0.28,
        6,
        dt
      );
    }
    if (rightWingRef.current) {
      rightWingRef.current.position.x = THREE.MathUtils.damp(
        rightWingRef.current.position.x,
        5.2 + (1 - emerge) * 1.9,
        6,
        dt
      );
      rightWingRef.current.rotation.y = THREE.MathUtils.damp(
        rightWingRef.current.rotation.y,
        -0.15 - (1 - emerge) * 0.28,
        6,
        dt
      );
    }
    if (monolithRef.current) {
      const targetY = -0.85 * (1 - emerge) + Math.sin(t * 0.85) * 0.12;
      monolithRef.current.position.y = THREE.MathUtils.damp(
        monolithRef.current.position.y,
        targetY,
        6,
        dt
      );
      monolithRef.current.rotation.y = THREE.MathUtils.damp(
        monolithRef.current.rotation.y,
        (1 - emerge) * -0.45,
        6,
        dt
      );
    }
    if (slabsRef.current) {
      slabsRef.current.position.y = THREE.MathUtils.damp(
        slabsRef.current.position.y,
        -(1 - emerge) * 1.0,
        6,
        dt
      );
      const targetScale = 0.72 + emerge * 0.28;
      slabsRef.current.scale.setScalar(
        THREE.MathUtils.damp(slabsRef.current.scale.x, targetScale, 6, dt)
      );
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * (0.45 + emerge * 0.3);
    }
  });

  return (
    <group position={[0, 0, -28]}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[11.2, 0.36, 12.6]} />
        <meshLambertMaterial color="#182442" />
      </mesh>
      <mesh ref={leftWingRef} position={[-5.2, 3.2, 0]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.45, 6.2, 7.2]} />
        <meshLambertMaterial color="#1d2a4b" />
      </mesh>
      <mesh ref={rightWingRef} position={[5.2, 3.2, 0]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[0.45, 6.2, 7.2]} />
        <meshLambertMaterial color="#1d2a4b" />
      </mesh>

      <group ref={monolithRef}>
        <mesh position={[1.8, 2.2, 0]} rotation={[0.04, -0.32, 0]}>
          <boxGeometry args={[1.2, 2.2, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.25} />
        </mesh>
        <mesh position={[1.76, 2.24, 0.09]} rotation={[0.04, -0.32, 0]}>
          <planeGeometry args={[0.96, 1.82]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
        <mesh ref={beaconRef} position={[1.8, 3.75, 0]}>
          <icosahedronGeometry args={[0.36, 0]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
      </group>

      <group ref={slabsRef}>
        {[
          [-2.8, 2.6, -2.2, 0.25],
          [-2.2, 3.5, 1.5, -0.18],
          [3.6, 3.2, -2.6, 0.3],
        ].map(([x, y, z, ry], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[0, ry, 0]}>
            <boxGeometry args={[1.65, 0.92, 0.07]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
