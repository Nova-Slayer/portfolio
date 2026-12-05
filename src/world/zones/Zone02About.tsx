import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { worldMotion } from '../../state/worldStore';

interface Zone02AboutProps {
  reducedMotion: boolean;
}

/**
 * Zone 02 — Identity Pavilion (z = -28).
 * Features a 3D Android-first mobile development monolith with holographic UI bars,
 * orbiting crest rings, angled architectural studio wings, and floating data slabs.
 */
export const Zone02About: React.FC<Zone02AboutProps> = ({ reducedMotion }) => {
  const monolithRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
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
        -(1 - emerge) * 2.1,
        6,
        dt
      );
      leftWingRef.current.rotation.y = THREE.MathUtils.damp(
        leftWingRef.current.rotation.y,
        (1 - emerge) * 0.25,
        6,
        dt
      );
    }
    if (rightWingRef.current) {
      rightWingRef.current.position.x = THREE.MathUtils.damp(
        rightWingRef.current.position.x,
        (1 - emerge) * 2.1,
        6,
        dt
      );
      rightWingRef.current.rotation.y = THREE.MathUtils.damp(
        rightWingRef.current.rotation.y,
        -(1 - emerge) * 0.25,
        6,
        dt
      );
    }
    if (monolithRef.current) {
      const targetY = -0.95 * (1 - emerge) + Math.sin(t * 0.85) * 0.14;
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
        -(1 - emerge) * 1.15,
        6,
        dt
      );
      slabsRef.current.scale.setScalar(
        THREE.MathUtils.damp(slabsRef.current.scale.x, 0.7 + emerge * 0.3, 6, dt)
      );
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * (0.5 + emerge * 0.35);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.35;
    }
  });

  return (
    <group position={[0, 0, -28]}>
      {/* Circular studio terrace + perimeter glow ring */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[6.4, 7.0, 0.32, 24]} />
        <meshLambertMaterial color="#16223e" />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.5, 5.85, 36]} />
        <meshBasicMaterial color="#3b82f6" side={THREE.DoubleSide} transparent opacity={0.75} />
      </mesh>

      {/* Architectural flanking wings with luminous edge trims */}
      <group ref={leftWingRef}>
        <mesh position={[-5.4, 3.3, 0]} rotation={[0, 0.22, 0]}>
          <boxGeometry args={[0.42, 6.4, 6.8]} />
          <meshLambertMaterial color="#1d2a4b" />
        </mesh>
        <mesh position={[-5.0, 3.3, 3.2]} rotation={[0, 0.22, 0]}>
          <boxGeometry args={[0.08, 6.0, 0.1]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
      </group>
      <group ref={rightWingRef}>
        <mesh position={[5.4, 3.3, 0]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.42, 6.4, 6.8]} />
          <meshLambertMaterial color="#1d2a4b" />
        </mesh>
        <mesh position={[5.0, 3.3, 3.2]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.08, 6.0, 0.1]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
      </group>

      {/* Overhead Identity Crescent Halo */}
      <mesh ref={haloRef} position={[0.25, 2.75, -0.2]} rotation={[0.2, -0.3, 0]}>
        <torusGeometry args={[2.3, 0.045, 8, 36]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.65} />
      </mesh>

      {/* Sculpted Android Development Monolith + Floating Holographic Code Screen */}
      <group ref={monolithRef}>
        <group position={[0.25, 2.65, 0]} rotation={[0.04, -0.34, 0]}>
          <mesh>
            <boxGeometry args={[1.5, 2.75, 0.18]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.04, 0.1]}>
            <planeGeometry args={[1.28, 2.38]} />
            <meshBasicMaterial color="#2563eb" />
          </mesh>
          {/* Holographic UI code modules projecting in front of Android device */}
          <mesh position={[-0.12, 0.65, 0.22]}>
            <boxGeometry args={[0.85, 0.22, 0.04]} />
            <meshBasicMaterial color="#93c5fd" />
          </mesh>
          <mesh position={[0.08, 0.22, 0.26]}>
            <boxGeometry args={[0.92, 0.36, 0.04]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
          </mesh>
          <mesh position={[-0.05, -0.35, 0.24]}>
            <boxGeometry args={[0.78, 0.42, 0.04]} />
            <meshBasicMaterial color="#a78bfa" transparent opacity={0.8} />
          </mesh>
        </group>

        <mesh ref={beaconRef} position={[0.25, 4.65, 0]}>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial color="#c4b5fd" />
        </mesh>
      </group>

      {/* Suspended translucent data panes framing both sides */}
      <group ref={slabsRef}>
        {[
          [-3.1, 2.6, -2.2, 0.25],
          [-2.3, 3.8, 1.4, -0.18],
          [3.9, 3.3, -2.5, 0.3],
          [-3.6, 4.5, -0.6, 0.14],
        ].map(([x, y, z, ry], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[0, ry, 0]}>
            <boxGeometry args={[1.75, 0.96, 0.06]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#60a5fa' : '#a78bfa'}
              transparent
              opacity={0.34}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
