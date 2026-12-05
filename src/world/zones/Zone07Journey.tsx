import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { JOURNEY_STEPS } from '../../data/portfolioData';
import { worldMotion } from '../../state/worldStore';

interface Zone07JourneyProps {
  reducedMotion: boolean;
}

export const Zone07Journey: React.FC<Zone07JourneyProps> = ({ reducedMotion }) => {
  const matRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useFrame(() => {
    // Zone 07 corresponds to zoneCursor 6.0 -> 7.0
    const localProgress = THREE.MathUtils.clamp(
      worldMotion.zoneCursor - 5.6,
      0,
      1
    );

    JOURNEY_STEPS.forEach((_, idx) => {
      const mat = matRefs.current[idx];
      if (!mat) return;
      const threshold = idx / JOURNEY_STEPS.length;
      const active = localProgress >= threshold;
      mat.opacity = reducedMotion ? 0.9 : active ? 1 : 0.35;
    });
  });

  return (
    <group position={[0, 0, -172]}>
      {JOURNEY_STEPS.map((step, idx) => {
        const height = 4.2 + idx * 0.42;
        const width = 7.4 - idx * 0.25;
        return (
          <group key={step.id} position={[0, 0, step.zOffset]}>
            <mesh position={[-width / 2, height / 2, 0]}>
              <boxGeometry args={[0.38, height, 0.45]} />
              <meshLambertMaterial color="#182340" />
            </mesh>
            <mesh position={[width / 2, height / 2, 0]}>
              <boxGeometry args={[0.38, height, 0.45]} />
              <meshLambertMaterial color="#182340" />
            </mesh>
            <mesh position={[0, height, 0]}>
              <boxGeometry args={[width + 0.4, 0.28, 0.48]} />
              <meshBasicMaterial
                ref={(el) => {
                  matRefs.current[idx] = el;
                }}
                color={idx % 2 === 0 ? '#60a5fa' : '#a78bfa'}
                transparent
                opacity={0.45}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
