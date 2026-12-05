import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TECH_NODES, type TechNode } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { worldMotion } from '../../state/worldStore';

interface Zone04TechLabProps {
  selectedTechId: string;
  onSelectTech: (tech: TechNode) => void;
  reducedMotion: boolean;
}

const TechPedestal: React.FC<{
  tech: TechNode;
  index: number;
  isSelected: boolean;
  onSelect: (tech: TechNode) => void;
  reducedMotion: boolean;
}> = ({ tech, index, isSelected, onSelect, reducedMotion }) => {
  const pedestalRef = useRef<THREE.Group>(null);
  const holoRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isDomHovered = worldMotion.hoveredTechId === tech.id;
    const isHot = isSelected || hovered || isDomHovered;

    let emerge = 1;
    if (!reducedMotion) {
      const stagger = index * 0.08;
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (2.1 + stagger)) / 0.58, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    if (pedestalRef.current && !reducedMotion) {
      pedestalRef.current.position.y = THREE.MathUtils.damp(
        pedestalRef.current.position.y,
        -(1 - emerge) * 1.6,
        7,
        dt
      );
    }

    if (ringRef.current) {
      const ringScale = isHot ? 1.24 : 1.0;
      ringRef.current.scale.setScalar(THREE.MathUtils.damp(ringRef.current.scale.x, ringScale, 8, dt));
    }

    if (!holoRef.current) return;
    const targetScale = (isHot ? 1.26 : 1.0) * (0.4 + 0.6 * emerge);
    holoRef.current.scale.setScalar(
      THREE.MathUtils.damp(holoRef.current.scale.x, targetScale, 8, dt)
    );
    if (!reducedMotion) {
      holoRef.current.rotation.y += dt * (isHot ? 1.25 : 0.45);
      const lift = isHot ? 0.18 : 0;
      holoRef.current.position.y = THREE.MathUtils.damp(
        holoRef.current.position.y,
        1.65 + lift + Math.sin(t * 1.4 + tech.position[0]) * 0.1,
        8,
        dt
      );
    }
  });

  const [x, , z] = tech.position;

  return (
    <group
      ref={pedestalRef}
      position={[x, 0, z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        worldMotion.hoveredTechId = tech.id;
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        if (worldMotion.hoveredTechId === tech.id) {
          worldMotion.hoveredTechId = null;
        }
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        onSelect(tech);
      }}
    >
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.42, 0.56, 1.1, 6]} />
        <meshLambertMaterial color="#1a2645" />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.44, 20]} />
        <meshBasicMaterial color={tech.color} side={THREE.DoubleSide} />
      </mesh>

      <mesh ref={holoRef} position={[0, 1.65, 0]}>
        {tech.shape === 'monolith' && <boxGeometry args={[0.62, 0.85, 0.18]} />}
        {tech.shape === 'blade' && <octahedronGeometry args={[0.48, 0]} />}
        {tech.shape === 'pillar' && <cylinderGeometry args={[0.35, 0.35, 0.78, 8]} />}
        {tech.shape === 'pyramid' && <coneGeometry args={[0.48, 0.78, 4]} />}
        {tech.shape === 'diamond' && <octahedronGeometry args={[0.45, 0]} />}
        {tech.shape === 'ring' && <torusGeometry args={[0.38, 0.11, 8, 18]} />}
        <meshBasicMaterial color={tech.color} wireframe={!isSelected} />
      </mesh>
    </group>
  );
};

export const Zone04TechLab: React.FC<Zone04TechLabProps> = ({
  selectedTechId,
  onSelectTech,
  reducedMotion,
}) => {
  return (
    <group>
      <mesh position={[0, 0.14, -88]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.8, 6.2, 28, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshLambertMaterial color="#182442" side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 5.2, -91.5]}>
        <torusGeometry args={[5.8, 0.14, 8, 28, Math.PI]} />
        <meshBasicMaterial color="#3b82f6" />
      </mesh>

      {TECH_NODES.map((tech, index) => (
        <TechPedestal
          key={tech.id}
          tech={tech}
          index={index}
          isSelected={tech.id === selectedTechId}
          onSelect={onSelectTech}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
