import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SKILL_NODES, type SkillNode } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';

interface Zone03SkillsProps {
  selectedSkillId: string;
  onSelectSkill: (skill: SkillNode) => void;
  reducedMotion: boolean;
}

const SkillArtifact: React.FC<{
  skill: SkillNode;
  isSelected: boolean;
  isConnected: boolean;
  onSelect: (skill: SkillNode) => void;
  reducedMotion: boolean;
}> = ({ skill, isSelected, isConnected, onSelect, reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetScale = isSelected ? 1.24 : hovered ? 1.15 : isConnected ? 1.05 : 0.95;

    if (groupRef.current) {
      groupRef.current.scale.x = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, dt);
      groupRef.current.scale.y = THREE.MathUtils.damp(groupRef.current.scale.y, targetScale, 7, dt);
      groupRef.current.scale.z = THREE.MathUtils.damp(groupRef.current.scale.z, targetScale, 7, dt);
      if (!reducedMotion) {
        groupRef.current.position.y =
          skill.position[1] + Math.sin(t * 1.1 + skill.position[0]) * 0.14;
      }
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += dt * (hovered || isSelected ? 0.95 : 0.35);
      meshRef.current.rotation.x = Math.sin(t * 0.7 + skill.position[2]) * 0.16;
    }
  });

  const emissiveBoost = isSelected ? 1.25 : hovered ? 1.0 : isConnected ? 0.75 : 0.5;

  return (
    <group
      ref={groupRef}
      position={skill.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        onSelect(skill);
      }}
    >
      <mesh ref={meshRef}>
        {skill.shape === 'helix' && <torusKnotGeometry args={[0.52, 0.15, 36, 8]} />}
        {skill.shape === 'prism' && <octahedronGeometry args={[0.72, 0]} />}
        {skill.shape === 'layers' && <dodecahedronGeometry args={[0.68, 0]} />}
        {skill.shape === 'gyro' && <icosahedronGeometry args={[0.66, 0]} />}
        {skill.shape === 'hex' && <cylinderGeometry args={[0.68, 0.68, 0.65, 6]} />}
        <meshLambertMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={emissiveBoost}
        />
      </mesh>

      {skill.id === 'python' ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.08, 0.05, 8, 28, Math.PI * 2 * 0.56]} />
          <meshBasicMaterial color="#93c5fd" />
        </mesh>
      ) : (
        <mesh rotation={[Math.PI / 2.3, 0.25, 0]}>
          <torusGeometry args={[1.02, 0.03, 8, 24]} />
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
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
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
      <cylinderGeometry args={[active ? 0.026 : 0.014, active ? 0.026 : 0.014, length, 6]} />
      <meshBasicMaterial
        color={active ? '#93c5fd' : '#334155'}
        transparent
        opacity={active ? 0.92 : 0.5}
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
      const y = THREE.MathUtils.lerp(edge.a[1], edge.b[1], 0.5);
      const z = THREE.MathUtils.lerp(edge.a[2], edge.b[2], 0.5);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(edge.active ? 1.35 : 0.85);
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;
  }, [dummy, edges]);

  useFrame((state) => {
    const pulses = pulseRef.current;
    if (!pulses || reducedMotion) return;
    const t = state.clock.elapsedTime;
    edges.forEach((edge, i) => {
      const u = (t * 0.45 + i * 0.21) % 1;
      const x = THREE.MathUtils.lerp(edge.a[0], edge.b[0], u);
      const y = THREE.MathUtils.lerp(edge.a[1], edge.b[1], u);
      const z = THREE.MathUtils.lerp(edge.a[2], edge.b[2], u);
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(edge.active ? 1.35 : 0.85);
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh position={[0, 0.08, -58.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.4, 5.75, 36]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>

      {edges.map((edge) => (
        <EnergyConduit key={edge.id} a={edge.a} b={edge.b} active={edge.active} />
      ))}

      <instancedMesh ref={pulseRef} args={[undefined, undefined, edges.length]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#93c5fd" />
      </instancedMesh>

      {SKILL_NODES.map((skill) => (
        <SkillArtifact
          key={skill.id}
          skill={skill}
          isSelected={skill.id === selectedSkill.id}
          isConnected={selectedSkill.connections.includes(skill.id)}
          onSelect={onSelectSkill}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
