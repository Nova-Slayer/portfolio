import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { JOURNEY_STEPS } from '../../data/portfolioData';
import { worldMotion } from '../../state/worldStore';

interface Zone07JourneyProps {
  reducedMotion: boolean;
}

/**
 * Zone 07 — Progression Causeway (z = -172..-195).
 * Five ascending chrono-portal monolith gates with centered luminous rings
 * that elevate and ignite sequentially as the visitor climbs the journey timeline.
 */
export const Zone07Journey: React.FC<Zone07JourneyProps> = ({ reducedMotion }) => {
  const matRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const portalMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const gateRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const localProgress = THREE.MathUtils.clamp(worldMotion.zoneCursor - 5.5, 0, 1);

    JOURNEY_STEPS.forEach((_, idx) => {
      const threshold = idx / JOURNEY_STEPS.length;
      const active = localProgress >= threshold;

      const mat = matRefs.current[idx];
      if (mat) {
        mat.opacity = reducedMotion ? 0.9 : active ? 1 : 0.35;
      }

      const portalMat = portalMatRefs.current[idx];
      if (portalMat) {
        portalMat.opacity = reducedMotion ? 0.8 : active ? 0.92 : 0.25;
      }

      const gate = gateRefs.current[idx];
      if (gate && !reducedMotion) {
        const tRaw = THREE.MathUtils.clamp(
          (worldMotion.zoneCursor - (5.15 + idx * 0.16)) / 0.65,
          0,
          1
        );
        const emerge = tRaw * tRaw * (3 - 2 * tRaw);
        gate.position.y = THREE.MathUtils.damp(gate.position.y, -(1 - emerge) * 2.4, 6, dt);
        gate.scale.y = THREE.MathUtils.damp(gate.scale.y, 0.35 + 0.65 * emerge, 6, dt);
      }
    });
  });

  return (
    <group position={[0, 0, -172]}>
      {JOURNEY_STEPS.map((step, idx) => {
        const height = 4.4 + idx * 0.5;
        const width = 7.6 - idx * 0.24;
        const color = idx % 2 === 0 ? '#60a5fa' : '#a78bfa';

        return (
          <group
            key={step.id}
            ref={(el) => {
              gateRefs.current[idx] = el;
            }}
            position={[0, 0, step.zOffset]}
          >
            <mesh position={[-width / 2, height / 2, 0]}>
              <boxGeometry args={[0.4, height, 0.48]} />
              <meshLambertMaterial color="#182340" />
            </mesh>
            <mesh position={[-width / 2 + 0.22, height / 2, 0.1]}>
              <boxGeometry args={[0.06, height * 0.85, 0.08]} />
              <meshBasicMaterial color={color} />
            </mesh>

            <mesh position={[width / 2, height / 2, 0]}>
              <boxGeometry args={[0.4, height, 0.48]} />
              <meshLambertMaterial color="#182340" />
            </mesh>
            <mesh position={[width / 2 - 0.22, height / 2, 0.1]}>
              <boxGeometry args={[0.06, height * 0.85, 0.08]} />
              <meshBasicMaterial color={color} />
            </mesh>

            <mesh position={[0, height, 0]}>
              <boxGeometry args={[width + 0.45, 0.3, 0.5]} />
              <meshBasicMaterial
                ref={(el) => {
                  matRefs.current[idx] = el;
                }}
                color={color}
                transparent
                opacity={0.45}
              />
            </mesh>

            {/* Centered Chrono Portal Halo Ring */}
            <mesh position={[0, height * 0.58, 0]}>
              <torusGeometry args={[1.4 + idx * 0.1, 0.045, 8, 28]} />
              <meshBasicMaterial
                ref={(el) => {
                  portalMatRefs.current[idx] = el;
                }}
                color={color}
                transparent
                opacity={0.4}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
