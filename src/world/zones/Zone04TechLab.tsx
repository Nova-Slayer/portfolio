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

const TechSculptureMesh: React.FC<{ shape: TechNode['shape']; color: string; isHot: boolean }> = ({
  shape,
  color,
  isHot,
}) => {
  switch (shape) {
    case 'monolith':
      return (
        <group>
          <mesh>
            <boxGeometry args={[0.66, 0.96, 0.2]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 0.95 : 0.45} />
          </mesh>
          <mesh rotation={[0.45, 0.3, 0]}>
            <torusGeometry args={[0.72, 0.035, 8, 24]} />
            <meshBasicMaterial color="#93c5fd" />
          </mesh>
        </group>
      );
    case 'blade':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.56, 0]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 0.95 : 0.5} />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, 0]} scale={1.32}>
            <octahedronGeometry args={[0.56, 0]} />
            <meshStandardMaterial color={color} transparent opacity={0.2} roughness={0.25} />
          </mesh>
        </group>
      );
    case 'pillar':
      return (
        <group>
          {[-0.28, 0, 0.28].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]}>
              <cylinderGeometry args={[0.46, 0.46, 0.14, 12]} />
              <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 1.0 : 0.55} />
            </mesh>
          ))}
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.85, 8]} />
            <meshBasicMaterial color="#a7f3d0" />
          </mesh>
        </group>
      );
    case 'pyramid':
      return (
        <group>
          <mesh>
            <coneGeometry args={[0.56, 0.92, 4]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 0.95 : 0.5} />
          </mesh>
          <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.035, 8, 20]} />
            <meshBasicMaterial color="#e2e8f0" />
          </mesh>
        </group>
      );
    case 'diamond':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.52, 0]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 1.0 : 0.55} />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[0.78, 0.04, 8, 24]} />
            <meshBasicMaterial color="#5eead4" />
          </mesh>
        </group>
      );
    case 'ring':
      return (
        <group>
          <mesh>
            <torusGeometry args={[0.48, 0.1, 8, 22]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={isHot ? 1.0 : 0.55} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.48, 0.06, 8, 22]} />
            <meshBasicMaterial color="#c4b5fd" />
          </mesh>
        </group>
      );
  }
};

const TechPedestal: React.FC<{
  tech: TechNode;
  index: number;
  isSelected: boolean;
  onSelect: (tech: TechNode) => void;
  reducedMotion: boolean;
}> = ({ tech, index, isSelected, onSelect, reducedMotion }) => {
  const pedestalRef = useRef<THREE.Group>(null);
  const holoRef = useRef<THREE.Group>(null);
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
        -(1 - emerge) * 1.8,
        6,
        dt
      );
    }

    if (ringRef.current) {
      const ringScale = isHot ? 1.32 : 1.0;
      ringRef.current.scale.setScalar(THREE.MathUtils.damp(ringRef.current.scale.x, ringScale, 8, dt));
    }

    if (!holoRef.current) return;
    const targetScale = (isHot ? 1.3 : 1.0) * (0.4 + 0.6 * emerge);
    holoRef.current.scale.setScalar(
      THREE.MathUtils.damp(holoRef.current.scale.x, targetScale, 8, dt)
    );
    if (!reducedMotion) {
      holoRef.current.rotation.y += dt * (isHot ? 1.35 : 0.45);
      const lift = isHot ? 0.25 : 0;
      holoRef.current.position.y = THREE.MathUtils.damp(
        holoRef.current.position.y,
        2.35 + lift + Math.sin(t * 1.4 + tech.position[0]) * 0.12,
        8,
        dt
      );
    }
  });

  const [x, , z] = tech.position;
  const isHot = isSelected || hovered;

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
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.45, 0.62, 1.44, 6]} />
        <meshLambertMaterial color="#1a2645" />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.54, 24]} />
        <meshBasicMaterial color={tech.color} side={THREE.DoubleSide} />
      </mesh>

      <group ref={holoRef} position={[0, 2.35, 0]}>
        <TechSculptureMesh shape={tech.shape} color={tech.color} isHot={isHot} />
      </group>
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
        <ringGeometry args={[3.9, 6.4, 32, 1, Math.PI * 0.08, Math.PI * 0.84]} />
        <meshLambertMaterial color="#182442" side={THREE.DoubleSide} />
      </mesh>

      {/* Dual glowing Holographic Observatory Gantry Arches */}
      <mesh position={[0, 5.5, -86.5]}>
        <torusGeometry args={[6.1, 0.09, 8, 32, Math.PI]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 5.8, -91.5]}>
        <torusGeometry args={[6.4, 0.14, 8, 32, Math.PI]} />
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
