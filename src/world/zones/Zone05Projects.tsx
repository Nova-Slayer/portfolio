import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PROJECTS, type ProjectItem } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { worldMotion } from '../../state/worldStore';

interface Zone05ProjectsProps {
  activeProjectId: string | null;
  onInspectProject: (project: ProjectItem) => void;
  reducedMotion: boolean;
}

const ExhibitionSculpture: React.FC<{
  kind: ProjectItem['sculpture'];
  color: string;
  boost: number;
}> = ({ kind, color, boost }) => {
  switch (kind) {
    case 'bot-core':
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.52, 0]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.3, 0]}>
            <torusGeometry args={[0.85, 0.04, 8, 24]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      );
    case 'pocket-cubes':
      return (
        <group>
          {[
            [-0.42, 0.25, 0],
            [0, -0.1, 0.22],
            [0.42, 0.2, -0.1],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <boxGeometry args={[0.42, 0.42, 0.42]} />
              <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost * (0.6 + idx * 0.2)} />
            </mesh>
          ))}
        </group>
      );
    case 'cyber-shield':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.55, 0]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.88, 0]} />
            <meshBasicMaterial color="#93c5fd" wireframe />
          </mesh>
        </group>
      );
    case 'spatial-frame':
      return (
        <group>
          <mesh>
            <boxGeometry args={[1.15, 1.15, 0.14]} />
            <meshBasicMaterial color={color} wireframe />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.68, 0.68, 0.28]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost} />
          </mesh>
        </group>
      );
    case 'store-towers':
      return (
        <group>
          {[-0.45, 0, 0.45].map((x, idx) => (
            <mesh key={idx} position={[x, idx === 1 ? 0.18 : -0.08, 0]}>
              <boxGeometry args={[0.28, idx === 1 ? 1.1 : 0.72, 0.28]} />
              <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost * (idx === 1 ? 1.0 : 0.55)} />
            </mesh>
          ))}
        </group>
      );
    case 'builder-forge':
      return (
        <group>
          <mesh>
            <torusKnotGeometry args={[0.42, 0.12, 32, 8]} />
            <meshLambertMaterial color={color} emissive={color} emissiveIntensity={boost} />
          </mesh>
        </group>
      );
  }
};

const ExhibitionShowcase: React.FC<{
  project: ProjectItem;
  index: number;
  isActive: boolean;
  onInspect: (project: ProjectItem) => void;
  reducedMotion: boolean;
}> = ({ project, index, isActive, onInspect, reducedMotion }) => {
  const sculptureRef = useRef<THREE.Group>(null);
  const frameRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const [x, , z] = project.position;
  const yaw = x < 0 ? 0.35 : -0.35;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isDomHovered = worldMotion.hoveredProjectId === project.id;
    const isHot = isActive || hovered || isDomHovered;

    let emerge = 1;
    if (!reducedMotion) {
      const stagger = index * 0.2;
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (3.1 + stagger)) / 0.72, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    const targetScale = (isHot ? 1.18 : 1.0) * (0.55 + 0.45 * emerge);

    if (frameRef.current) {
      frameRef.current.scale.setScalar(
        THREE.MathUtils.damp(frameRef.current.scale.x, targetScale, 7, dt)
      );
      if (!reducedMotion) {
        const targetX = x + (x < 0 ? -2.1 : 2.1) * (1 - emerge);
        const targetY = 1.4 - 1.5 * (1 - emerge) + (isDomHovered ? 0.22 : 0);
        const targetYaw =
          yaw * (isDomHovered ? 0.55 : 1) + (x < 0 ? -0.45 : 0.45) * (1 - emerge);
        frameRef.current.position.x = THREE.MathUtils.damp(frameRef.current.position.x, targetX, 6, dt);
        frameRef.current.position.y = THREE.MathUtils.damp(frameRef.current.position.y, targetY, 6, dt);
        frameRef.current.rotation.y = THREE.MathUtils.damp(frameRef.current.rotation.y, targetYaw, 6, dt);
      }
    }
    if (sculptureRef.current && !reducedMotion) {
      sculptureRef.current.rotation.y += dt * (isHot ? 1.15 : 0.28);
      sculptureRef.current.position.y =
        0.55 + Math.sin(t * 1.05 + project.position[2]) * 0.09 + (isHot ? 0.1 : 0);
      sculptureRef.current.scale.setScalar(
        THREE.MathUtils.damp(sculptureRef.current.scale.x, isHot ? 1.15 : 1.0, 8, dt)
      );
    }
  });

  const boost = isActive ? 1.25 : hovered ? 1.0 : 0.65;

  return (
    <group
      ref={frameRef}
      position={[x, 1.4, z]}
      rotation={[0, yaw, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        worldMotion.hoveredProjectId = project.id;
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        if (worldMotion.hoveredProjectId === project.id) {
          worldMotion.hoveredProjectId = null;
        }
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        onInspect(project);
      }}
    >
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[2.2, 0.9, 1.4]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, -0.49, 0]}>
        <boxGeometry args={[2.24, 0.06, 1.44]} />
        <meshBasicMaterial color={project.accentColor} />
      </mesh>
      <mesh position={[-1.02, 0.62, 0]}>
        <boxGeometry args={[0.09, 2.25, 0.12]} />
        <meshLambertMaterial color="#253459" />
      </mesh>
      <mesh position={[1.02, 0.62, 0]}>
        <boxGeometry args={[0.09, 2.25, 0.12]} />
        <meshLambertMaterial color="#253459" />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <boxGeometry args={[2.14, 0.09, 0.14]} />
        <meshBasicMaterial color={project.accentColor} />
      </mesh>

      <group ref={sculptureRef} position={[0, 0.55, 0]}>
        <ExhibitionSculpture
          kind={project.sculpture}
          color={project.accentColor}
          boost={boost}
        />
      </group>
    </group>
  );
};

export const Zone05Projects: React.FC<Zone05ProjectsProps> = ({
  activeProjectId,
  onInspectProject,
  reducedMotion,
}) => {
  return (
    <group>
      {[-115, -121, -127, -133].map((z, idx) => (
        <mesh key={idx} position={[0, 5.4, z]}>
          <boxGeometry args={[12.5, 0.2, 0.38]} />
          <meshBasicMaterial color="#1d4ed8" />
        </mesh>
      ))}

      {PROJECTS.map((project, index) => (
        <ExhibitionShowcase
          key={project.id}
          project={project}
          index={index}
          isActive={project.id === activeProjectId}
          onInspect={onInspectProject}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
