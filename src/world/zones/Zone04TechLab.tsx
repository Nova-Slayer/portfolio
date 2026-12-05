import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TECH_NODES, type TechNode } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';

interface Zone04TechLabProps {
  selectedTechId: string;
  onSelectTech: (tech: TechNode) => void;
  reducedMotion: boolean;
}

const TechPedestal: React.FC<{
  tech: TechNode;
  isSelected: boolean;
  onSelect: (tech: TechNode) => void;
  reducedMotion: boolean;
}> = ({ tech, isSelected, onSelect, reducedMotion }) => {
  const holoRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!holoRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetScale = isSelected ? 1.25 : hovered ? 1.15 : 1.0;
    holoRef.current.scale.setScalar(
      THREE.MathUtils.damp(holoRef.current.scale.x, targetScale, 8, dt)
    );
    if (!reducedMotion) {
      holoRef.current.rotation.y += dt * (hovered || isSelected ? 1.1 : 0.45);
      holoRef.current.position.y = 1.65 + Math.sin(t * 1.4 + tech.position[0]) * 0.1;
    }
  });

  const [x, , z] = tech.position;

  return (
    <group
      position={[x, 0, z]}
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
        onSelect(tech);
      }}
    >
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.42, 0.56, 1.1, 6]} />
        <meshLambertMaterial color="#1a2645" />
      </mesh>
      <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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

      {TECH_NODES.map((tech) => (
        <TechPedestal
          key={tech.id}
          tech={tech}
          isSelected={tech.id === selectedTechId}
          onSelect={onSelectTech}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
