import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface Zone02AboutProps {
  reducedMotion: boolean;
}

/**
 * Zone 02 — Identity Pavilion (z = -28).
 */
export const Zone02About: React.FC<Zone02AboutProps> = ({ reducedMotion }) => {
  const monolithRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (monolithRef.current) {
      monolithRef.current.position.y = Math.sin(t * 0.85) * 0.12;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 0.45;
    }
  });

  return (
    <group position={[0, 0, -28]}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[11.2, 0.36, 12.6]} />
        <meshLambertMaterial color="#182442" />
      </mesh>
      <mesh position={[-5.2, 3.2, 0]} rotation={[0, 0.15, 0]}>
        <boxGeometry args={[0.45, 6.2, 7.2]} />
        <meshLambertMaterial color="#1d2a4b" />
      </mesh>
      <mesh position={[5.2, 3.2, 0]} rotation={[0, -0.15, 0]}>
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
  );
};
