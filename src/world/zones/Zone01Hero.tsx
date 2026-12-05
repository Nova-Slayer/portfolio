import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { worldMotion } from '../../state/worldStore';

interface Zone01HeroProps {
  detail: 'high' | 'low';
  reducedMotion: boolean;
}

/**
 * Zone 01 — The Arrival / Hero (z = 0).
 * Monumental twin arrival arches, floating geometric satellites,
 * and the central Nova Slayer containment gimbal identity core.
 * Reacts to scroll departure by parting the threshold pillars and accelerating gimbal rotation.
 */
export const Zone01Hero: React.FC<Zone01HeroProps> = ({ detail, reducedMotion }) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const leftGateRef = useRef<THREE.Group>(null);
  const rightGateRef = useRef<THREE.Group>(null);
  const lintelRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const depart = THREE.MathUtils.clamp(worldMotion.zoneCursor * 1.15, 0, 1);

    if (leftGateRef.current) {
      leftGateRef.current.position.x = THREE.MathUtils.damp(
        leftGateRef.current.position.x,
        -depart * 1.85,
        6,
        dt
      );
    }
    if (rightGateRef.current) {
      rightGateRef.current.position.x = THREE.MathUtils.damp(
        rightGateRef.current.position.x,
        depart * 1.85,
        6,
        dt
      );
    }
    if (lintelRef.current) {
      lintelRef.current.position.y = THREE.MathUtils.damp(
        lintelRef.current.position.y,
        depart * 1.1,
        6,
        dt
      );
      const nextScale = 1 + depart * 0.28;
      lintelRef.current.scale.x = THREE.MathUtils.damp(
        lintelRef.current.scale.x,
        nextScale,
        6,
        dt
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (0.4 + depart * 0.65);
      coreRef.current.rotation.x = Math.sin(t * 0.55) * 0.22 + depart * 0.25;
      coreRef.current.position.y = 3.0 + depart * 0.45 + Math.sin(t * 1.1) * 0.16;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * (0.28 + depart * 0.9);
      ringARef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.12 + depart * 0.35;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * (0.34 + depart * 0.75);
      ringBRef.current.rotation.z = -Math.PI * 0.28 - depart * 0.2;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = t * 0.16 + depart * 1.2;
    }
  });

  const torusSegs = detail === 'high' ? 36 : 22;

  return (
    <group position={[0, 0, 0]}>
      {/* Monumental twin arrival gateway pillars + emissive strips (part outward on scroll) */}
      <group ref={leftGateRef}>
        <mesh position={[-4.8, 4.8, -3.5]}>
          <boxGeometry args={[1.0, 9.6, 1.3]} />
          <meshStandardMaterial color="#1d2b4d" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[-4.25, 4.8, -3.4]}>
          <boxGeometry args={[0.07, 8.8, 0.08]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
      </group>

      <group ref={rightGateRef}>
        <mesh position={[4.8, 4.8, -3.5]}>
          <boxGeometry args={[1.0, 9.6, 1.3]} />
          <meshStandardMaterial color="#1d2b4d" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[4.25, 4.8, -3.4]}>
          <boxGeometry args={[0.07, 8.8, 0.08]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
      </group>

      {/* Overhead architectural lintel */}
      <group ref={lintelRef}>
        <mesh position={[0, 9.6, -3.5]}>
          <boxGeometry args={[11.2, 0.85, 1.5]} />
          <meshStandardMaterial color="#192544" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 9.12, -3.4]}>
          <boxGeometry args={[8.8, 0.1, 0.12]} />
          <meshBasicMaterial color="#93c5fd" />
        </mesh>
      </group>

      {/* Secondary receding threshold arch */}
      <mesh position={[-4.3, 4.2, -10.5]}>
        <boxGeometry args={[0.65, 8.4, 0.85]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[4.3, 4.2, -10.5]}>
        <boxGeometry args={[0.65, 8.4, 0.85]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, 8.3, -10.5]}>
        <boxGeometry args={[9.3, 0.6, 0.9]} />
        <meshLambertMaterial color="#182340" />
      </mesh>

      {/* Central Nova Slayer Containment Core & Pedestal */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[1.95, 2.35, 0.9, 8]} />
        <meshStandardMaterial color="#192442" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.78, 32]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>

      {/* Sculptural Nova Slayer Core */}
      <mesh ref={coreRef} position={[0, 3.0, 0]}>
        <octahedronGeometry args={[1.08, 0]} />
        <meshStandardMaterial
          color="#2563eb"
          metalness={0.68}
          roughness={0.22}
          emissive="#3b82f6"
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Gimbal rings */}
      <mesh ref={ringARef} position={[0, 3.0, 0]}>
        <torusGeometry args={[1.7, 0.055, 10, torusSegs]} />
        <meshBasicMaterial color="#93c5fd" />
      </mesh>
      <mesh ref={ringBRef} position={[0, 3.0, 0]}>
        <torusGeometry args={[2.15, 0.04, 10, torusSegs]} />
        <meshBasicMaterial color="#c4b5fd" />
      </mesh>

      {/* Floating geometric satellites */}
      <group ref={satellitesRef} position={[0, 3.0, 0]}>
        {[
          [-3.0, 1.3, 1.2],
          [3.2, 0.9, 0.8],
          [-2.5, -0.3, -2.2],
          [2.7, 1.6, -2.0],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#60a5fa' : '#a78bfa'} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
