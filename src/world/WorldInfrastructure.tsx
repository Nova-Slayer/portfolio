import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface WorldInfrastructureProps {
  particleCount: number;
  monolithCount: number;
  reducedMotion: boolean;
}

/**
 * Shared continuous architectural infrastructure spanning the entire universe
 * from z = +30 to z = -245 using instancing and zero-cost basic emissive trims.
 */
export const WorldInfrastructure: React.FC<WorldInfrastructureProps> = ({
  particleCount,
  monolithCount,
  reducedMotion,
}) => {
  const monolithRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const monolithData = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }> = [];
    for (let i = 0; i < monolithCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = i / Math.max(1, monolithCount - 1);
      const z = 14 - t * 250;
      const lane = 11 + ((i * 5) % 16);
      const h = 11 + ((i * 11) % 24);
      const w = 1.6 + ((i * 3) % 3);
      items.push({
        x: side * lane,
        y: h * 0.5 - 1.5,
        z,
        sx: w,
        sy: h,
        sz: w * 1.15,
      });
    }
    return items;
  }, [monolithCount]);

  const beaconPositions = useMemo(() => {
    const count = 42;
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < count; i += 1) {
      const z = 14 - i * 5.6;
      pts.push([-3.65, 0.08, z], [3.65, 0.08, z]);
    }
    return pts;
  }, []);

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 29481.112;
      const s3 = Math.sin(i * 37.719) * 19582.731;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      positions[i3] = (r1 - 0.5) * 38;
      positions[i3 + 1] = r2 * 15 - 0.5;
      positions[i3 + 2] = 22 - r3 * 256;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
    };
  }, [particleGeo]);

  useEffect(() => {
    const mesh = monolithRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    monolithData.forEach((m, i) => {
      dummy.position.set(m.x, m.y, m.z);
      dummy.scale.set(m.sx, m.sy, m.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [monolithData]);

  useEffect(() => {
    const mesh = beaconRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    beaconPositions.forEach((pos, i) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [beaconPositions]);

  useFrame((state) => {
    if (reducedMotion || !particlesRef.current) return;
    particlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.22;
  });

  return (
    <group>
      {/* Continuous dark-navy ground plane */}
      <mesh position={[0, -0.06, -105]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 290, 1, 1]} />
        <meshLambertMaterial color="#0b1020" />
      </mesh>

      {/* Architectural grid helper spanning key zones */}
      <gridHelper args={[240, 48, '#2563eb', '#172554']} position={[0, -0.02, -105]} />

      {/* Central architectural spine causeway */}
      <mesh position={[0, 0.01, -105]}>
        <boxGeometry args={[7.4, 0.08, 270]} />
        <meshLambertMaterial color="#15203b" />
      </mesh>

      {/* Pure emissive electric-blue & violet spine guide rails (zero lighting shader cost) */}
      <mesh position={[-3.68, 0.08, -105]}>
        <boxGeometry args={[0.06, 0.06, 270]} />
        <meshBasicMaterial color="#60a5fa" />
      </mesh>
      <mesh position={[3.68, 0.08, -105]}>
        <boxGeometry args={[0.06, 0.06, 270]} />
        <meshBasicMaterial color="#a78bfa" />
      </mesh>

      {/* Instanced rail beacons */}
      <instancedMesh ref={beaconRef} args={[undefined, undefined, beaconPositions.length]}>
        <boxGeometry args={[0.16, 0.11, 0.52]} />
        <meshBasicMaterial color="#93c5fd" />
      </instancedMesh>

      {/* Distant illuminated architectural skyline monoliths */}
      <instancedMesh ref={monolithRef} args={[undefined, undefined, monolithData.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#192647" emissive="#1e3a8a" emissiveIntensity={0.28} />
      </instancedMesh>

      {/* Crisp space particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          color="#bfdbfe"
          size={0.14}
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};
