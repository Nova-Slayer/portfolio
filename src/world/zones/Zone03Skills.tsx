import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SKILL_NODES, type SkillNode } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { worldMotion } from '../../state/worldStore';

interface Zone03SkillsProps {
  selectedSkillId: string;
  onSelectSkill: (skill: SkillNode) => void;
  reducedMotion: boolean;
}

const SkillArtifact: React.FC<{
  skill: SkillNode;
  index: number;
  isSelected: boolean;
  isConnected: boolean;
  onSelect: (skill: SkillNode) => void;
  reducedMotion: boolean;
}> = ({ skill, index, isSelected, isConnected, onSelect, reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshLambertMaterial>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isDomHovered = worldMotion.hoveredSkillId === skill.id;
    const isHot = isSelected || hovered || isDomHovered;

    let emerge = 1;
    if (!reducedMotion) {
      const stagger = index * 0.09;
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (1.1 + stagger)) / 0.65, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    const baseScale = isHot ? 1.3 : isConnected ? 1.1 : 1.0;
    const targetScale = baseScale * (0.35 + 0.65 * emerge);

    if (groupRef.current) {
      groupRef.current.scale.x = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, dt);
      groupRef.current.scale.y = THREE.MathUtils.damp(groupRef.current.scale.y, targetScale, 7, dt);
      groupRef.current.scale.z = THREE.MathUtils.damp(groupRef.current.scale.z, targetScale, 7, dt);
      if (!reducedMotion) {
        const tx = THREE.MathUtils.lerp(0, skill.position[0], emerge);
        const tz = THREE.MathUtils.lerp(-58.5, skill.position[2], emerge);
        const ty =
          THREE.MathUtils.lerp(1.5, skill.position[1] + 0.35, emerge) +
          Math.sin(t * 1.1 + skill.position[0]) * 0.16 * emerge +
          (isDomHovered ? 0.2 : 0);
        groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, tx, 7, dt);
        groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, ty, 7, dt);
        groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, tz, 7, dt);
      }
    }

    if (matRef.current) {
      const targetEmissive = isHot ? 1.45 : isConnected ? 0.9 : 0.62;
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        8,
        dt
      );
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += dt * (isHot ? 1.1 : 0.38);
      meshRef.current.rotation.x = Math.sin(t * 0.7 + skill.position[2]) * 0.18;
    }
    if (cageRef.current && !reducedMotion) {
      cageRef.current.rotation.y -= dt * 0.3;
    }
  });

  const emissiveBoost = isSelected ? 1.35 : hovered ? 1.1 : isConnected ? 0.85 : 0.6;

  return (
    <group
      ref={groupRef}
      position={[skill.position[0], skill.position[1] + 0.35, skill.position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        worldMotion.hoveredSkillId = skill.id;
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        if (worldMotion.hoveredSkillId === skill.id) {
          worldMotion.hoveredSkillId = null;
        }
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        onSelect(skill);
      }}
    >
      <mesh ref={meshRef}>
        {skill.shape === 'helix' && <torusKnotGeometry args={[0.56, 0.16, 36, 8]} />}
        {skill.shape === 'prism' && <octahedronGeometry args={[0.76, 0]} />}
        {skill.shape === 'layers' && <dodecahedronGeometry args={[0.72, 0]} />}
        {skill.shape === 'gyro' && <icosahedronGeometry args={[0.7, 0]} />}
        {skill.shape === 'hex' && <cylinderGeometry args={[0.7, 0.7, 0.7, 6]} />}
        <meshLambertMaterial
          ref={matRef}
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={emissiveBoost}
        />
      </mesh>

      {/* Outer translucent geometric glass halo */}
      <mesh ref={cageRef} scale={1.36}>
        <octahedronGeometry args={[0.68, 0]} />
        <meshStandardMaterial color={skill.color} transparent opacity={0.14} roughness={0.25} />
      </mesh>

      {skill.id === 'python' ? (
        <group rotation={[Math.PI / 2.2, 0, 0]}>
          <mesh>
            <torusGeometry args={[1.18, 0.065, 8, 32, Math.PI * 2 * 0.56]} />
            <meshBasicMaterial color="#93c5fd" />
          </mesh>
          <mesh>
            <torusGeometry args={[1.34, 0.025, 8, 32]} />
            <meshBasicMaterial color="#60a5fa" transparent opacity={0.45} />
          </mesh>
        </group>
      ) : (
        <mesh rotation={[Math.PI / 2.3, 0.25, 0]}>
          <torusGeometry args={[1.12, 0.036, 8, 28]} />
          <meshBasicMaterial color={skill.color} />
        </mesh>
      )}
    </group>
  );
};

const EnergyConduit: React.FC<{
  a: [number, number, number];
  b: [number, number, number];
  active: boolean;
}> = ({ a, b, active }) => {
  const { midpoint, length, quaternion } = useMemo(() => {
    const va = new THREE.Vector3(a[0], a[1] + 0.35, a[2]);
    const vb = new THREE.Vector3(b[0], b[1] + 0.35, b[2]);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { midpoint: mid, length: len, quaternion: quat };
  }, [a, b]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[active ? 0.034 : 0.018, active ? 0.034 : 0.018, length, 6]} />
      <meshBasicMaterial
        color={active ? '#93c5fd' : '#475569'}
        transparent
        opacity={active ? 0.95 : 0.58}
      />
    </mesh>
  );
};

export const Zone03Skills: React.FC<Zone03SkillsProps> = ({
  selectedSkillId,
  onSelectSkill,
  reducedMotion,
}) => {
  const pulseRef = useRef<THREE.InstancedMesh>(null);
  const celestialRingRef = useRef<THREE.Mesh>(null);

  const selectedSkill = useMemo(
    () => SKILL_NODES.find((s) => s.id === selectedSkillId) ?? SKILL_NODES[0],
    [selectedSkillId]
  );

  const edges = useMemo(() => {
    const pairs: Array<{
      id: string;
      a: [number, number, number];
      b: [number, number, number];
      active: boolean;
    }> = [];
    const seen = new Set<string>();

    for (const node of SKILL_NODES) {
      for (const targetId of node.connections) {
        const key = [node.id, targetId].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        const target = SKILL_NODES.find((s) => s.id === targetId);
        if (!target) continue;
        const active =
          node.id === selectedSkill.id || target.id === selectedSkill.id;
        pairs.push({
          id: key,
          a: node.position,
          b: target.position,
          active,
        });
      }
    }
    return pairs;
  }, [selectedSkill.id]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const pulses = pulseRef.current;
    if (!pulses) return;
    edges.forEach((edge, i) => {
      const x = THREE.MathUtils.lerp(edge.a[0], edge.b[0], 0.5);
      const y = THREE.MathUtils.lerp(edge.a[1] + 0.35, edge.b[1] + 0.35, 0.5);
      const z = THREE.MathUtils.lerp(edge.a[2], edge.b[2], 0.5);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(edge.active ? 1.4 : 0.9);
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;
  }, [dummy, edges]);

  useFrame((state, delta) => {
    const pulses = pulseRef.current;
    if (celestialRingRef.current && !reducedMotion) {
      celestialRingRef.current.rotation.z += Math.min(delta, 0.05) * 0.14;
    }
    if (!pulses || reducedMotion) return;
    const t = state.clock.elapsedTime;
    edges.forEach((edge, i) => {
      const u = (t * 0.48 + i * 0.21) % 1;
      const x = THREE.MathUtils.lerp(edge.a[0], edge.b[0], u);
      const y = THREE.MathUtils.lerp(edge.a[1] + 0.35, edge.b[1] + 0.35, u);
      const z = THREE.MathUtils.lerp(edge.a[2], edge.b[2], u);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(edge.active ? 1.4 : 0.9);
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Illuminated Orbital Sanctuary Ring */}
      <mesh position={[0, 0.08, -58.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.5, 5.9, 40]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.09, -58.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.6, 32]} />
        <meshBasicMaterial color="#a78bfa" side={THREE.DoubleSide} transparent opacity={0.6} />
      </mesh>

      {/* Tilted Celestial Constellation Gyroscope Ring */}
      <mesh ref={celestialRingRef} position={[0, 3.4, -59.5]} rotation={[0.45, 0.18, 0]}>
        <torusGeometry args={[5.8, 0.05, 8, 40]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.55} />
      </mesh>

      {edges.map((edge) => (
        <EnergyConduit key={edge.id} a={edge.a} b={edge.b} active={edge.active} />
      ))}

      <instancedMesh ref={pulseRef} args={[undefined, undefined, edges.length]}>
        <sphereGeometry args={[0.11, 8, 8]} />
        <meshBasicMaterial color="#93c5fd" />
      </instancedMesh>

      {SKILL_NODES.map((skill, index) => (
        <SkillArtifact
          key={skill.id}
          skill={skill}
          index={index}
          isSelected={skill.id === selectedSkill.id}
          isConnected={selectedSkill.connections.includes(skill.id)}
          onSelect={onSelectSkill}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
