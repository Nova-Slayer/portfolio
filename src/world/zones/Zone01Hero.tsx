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
 * Monumental twin arrival arches, concentric orbital portal halos, floating geometric
 * satellites, and the nested Nova Slayer containment gimbal identity core.
 */
export const Zone01Hero: React.FC<Zone01HeroProps> = ({ detail, reducedMotion }) => {
  const coreGroupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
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
        -depart * 2.1,
        6,
        dt
      );
    }
    if (rightGateRef.current) {
      rightGateRef.current.position.x = THREE.MathUtils.damp(
        rightGateRef.current.position.x,
        depart * 2.1,
        6,
        dt
      );
    }
    if (lintelRef.current) {
      lintelRef.current.position.y = THREE.MathUtils.damp(
        lintelRef.current.position.y,
        depart * 1.2,
        6,
        dt
      );
      lintelRef.current.scale.x = THREE.MathUtils.damp(
        lintelRef.current.scale.x,
        1 + depart * 0.3,
        6,
        dt
      );
    }

    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y += dt * (0.42 + depart * 0.7);
      coreGroupRef.current.rotation.x = Math.sin(t * 0.55) * 0.2 + depart * 0.25;
      coreGroupRef.current.position.y = 3.15 + depart * 0.5 + Math.sin(t * 1.1) * 0.16;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * (0.3 + depart * 0.9);
      ringARef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.12 + depart * 0.35;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * (0.36 + depart * 0.75);
      ringBRef.current.rotation.z = -Math.PI * 0.28 - depart * 0.2;
    }
    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z += dt * 0.12;
      outerHaloRef.current.scale.setScalar(
        THREE.MathUtils.damp(outerHaloRef.current.scale.x, 1 + depart * 0.18, 6, dt)
      );
    }
    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.z -= dt * 0.18;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = t * 0.18 + depart * 1.3;
    }
  });

  const torusSegs = detail === 'high' ? 40 : 24;

  return (
    <group position={[0, 0, 0]}>
      {/* Monumental twin arrival gateway pillars + stepped fins (part outward on scroll) */}
      <group ref={leftGateRef}>
        <mesh position={[-5.1, 4.9, -3.5]}>
          <boxGeometry args={[1.05, 9.8, 1.35]} />
          <meshStandardMaterial color="#1d2b4d" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[-4.5, 4.9, -3.4]}>
          <boxGeometry args={[0.08, 9.0, 0.1]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
        <mesh position={[-5.9, 3.2, -3.8]}>
          <boxGeometry args={[0.45, 6.4, 0.7]} />
          <meshLambertMaterial color="#15213e" />
        </mesh>
      </group>

      <group ref={rightGateRef}>
        <mesh position={[5.1, 4.9, -3.5]}>
          <boxGeometry args={[1.05, 9.8, 1.35]} />
          <meshStandardMaterial color="#1d2b4d" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[4.5, 4.9, -3.4]}>
          <boxGeometry args={[0.08, 9.0, 0.1]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
        <mesh position={[5.9, 3.2, -3.8]}>
          <boxGeometry args={[0.45, 6.4, 0.7]} />
          <meshLambertMaterial color="#15213e" />
        </mesh>
      </group>

      {/* Overhead architectural lintel */}
      <group ref={lintelRef}>
        <mesh position={[0, 9.8, -3.5]}>
          <boxGeometry args={[11.8, 0.85, 1.55]} />
          <meshStandardMaterial color="#192544" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 9.3, -3.4]}>
          <boxGeometry args={[9.2, 0.1, 0.14]} />
          <meshBasicMaterial color="#93c5fd" />
        </mesh>
      </group>

      {/* Giant concentric orbital portal rings behind core */}
      <mesh ref={outerHaloRef} position={[0, 4.5, -5.8]} rotation={[0.06, 0, 0]}>
        <torusGeometry args={[5.4, 0.065, 10, torusSegs]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.68} />
      </mesh>
      <mesh ref={innerHaloRef} position={[0, 4.5, -5.8]} rotation={[-0.08, 0.12, 0.4]}>
        <torusGeometry args={[4.4, 0.045, 8, torusSegs]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.6} />
      </mesh>

      {/* Secondary receding threshold arch */}
      <mesh position={[-4.5, 4.4, -11.0]}>
        <boxGeometry args={[0.65, 8.8, 0.85]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[4.5, 4.4, -11.0]}>
        <boxGeometry args={[0.65, 8.8, 0.85]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, 8.6, -11.0]}>
        <boxGeometry args={[9.8, 0.55, 0.9]} />
        <meshLambertMaterial color="#182340" />
      </mesh>

      {/* Central Stepped Arrival Dais */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[2.1, 2.6, 0.7, 8]} />
        <meshStandardMaterial color="#192442" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.98, 32]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.05, 32]} />
        <meshBasicMaterial color="#8b5cf6" side={THREE.DoubleSide} transparent opacity={0.6} />
      </mesh>

      {/* Sculptural Nested Nova Slayer Containment Core */}
      <group ref={coreGroupRef} position={[0, 3.15, 0]}>
        <mesh>
          <octahedronGeometry args={[1.02, 0]} />
          <meshStandardMaterial
            color="#2563eb"
            metalness={0.72}
            roughness={0.2}
            emissive="#3b82f6"
            emissiveIntensity={0.95}
          />
        </mesh>
        <mesh scale={1.36}>
          <octahedronGeometry args={[1.02, 0]} />
          <meshStandardMaterial
            color="#60a5fa"
            transparent
            opacity={0.18}
            roughness={0.2}
            metalness={0.5}
          />
        </mesh>
      </group>

      {/* Gimbal rings */}
      <mesh ref={ringARef} position={[0, 3.15, 0]}>
        <torusGeometry args={[1.82, 0.06, 10, torusSegs]} />
        <meshBasicMaterial color="#93c5fd" />
      </mesh>
      <mesh ref={ringBRef} position={[0, 3.15, 0]}>
        <torusGeometry args={[2.3, 0.045, 10, torusSegs]} />
        <meshBasicMaterial color="#c4b5fd" />
      </mesh>

      {/* Orbiting geometric satellites */}
      <group ref={satellitesRef} position={[0, 3.15, 0]}>
        {[
          [-3.2, 1.4, 1.1],
          [3.3, 1.0, 0.9],
          [-2.8, -0.3, -2.2],
          [2.9, 1.8, -2.0],
          [0, 2.5, 2.2],
          [-1.5, 2.1, -2.6],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#60a5fa' : '#c4b5fd'} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
