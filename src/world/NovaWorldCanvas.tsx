import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { ProjectItem, ServiceItem, SkillNode, TechNode } from '../data/portfolioData';
import type { DeviceCapabilities } from '../lib/utils';
import { CameraRig } from './CameraRig';
import { WorldInfrastructure } from './WorldInfrastructure';
import { Zone01Hero } from './zones/Zone01Hero';
import { Zone02About } from './zones/Zone02About';
import { Zone03Skills } from './zones/Zone03Skills';
import { Zone04TechLab } from './zones/Zone04TechLab';
import { Zone05Projects } from './zones/Zone05Projects';
import { Zone06Services } from './zones/Zone06Services';
import { Zone07Journey } from './zones/Zone07Journey';
import { Zone08Contact } from './zones/Zone08Contact';

interface NovaWorldCanvasProps {
  capabilities: DeviceCapabilities;
  selectedSkillId: string;
  onSelectSkill: (skill: SkillNode) => void;
  selectedTechId: string;
  onSelectTech: (tech: TechNode) => void;
  activeProjectId: string | null;
  onInspectProject: (project: ProjectItem) => void;
  activeServiceId: string;
  onSelectService: (service: ServiceItem) => void;
  onWorldReady: () => void;
  onContextLost: () => void;
}

/**
 * Single continuous 3D universe hosting all 8 interconnected zones
 * inside one shared WebGL scene with just 3 lightweight global lights.
 */
const NovaWorldCanvas: React.FC<NovaWorldCanvasProps> = ({
  capabilities,
  selectedSkillId,
  onSelectSkill,
  selectedTechId,
  onSelectTech,
  activeProjectId,
  onInspectProject,
  activeServiceId,
  onSelectService,
  onWorldReady,
  onContextLost,
}) => {
  const [hidden, setHidden] = useState(false);
  const unmountedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    unmountedRef.current = false;
    const onVisibility = () => {
      setHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      unmountedRef.current = true;
      cleanupRef.current?.();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div className="pointer-events-auto fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={capabilities.dpr}
        frameloop={hidden ? 'never' : 'always'}
        shadows={false}
        camera={{
          position: [0, 2.5, 14.5],
          fov: capabilities.isMobileViewport ? 50 : 38,
          near: 0.2,
          far: 240,
        }}
        gl={{
          antialias: capabilities.antialias,
          powerPreference: 'default',
          alpha: true,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            if (unmountedRef.current) return;
            e.preventDefault();
            onContextLost();
          };
          canvas.addEventListener('webglcontextlost', handleLost);
          cleanupRef.current = () => {
            canvas.removeEventListener('webglcontextlost', handleLost);
          };
          onWorldReady();
        }}
      >
        <fogExp2 attach="fog" args={['#050814', capabilities.isMobileViewport ? 0.0095 : 0.0075]} />

        {/* Strictly 3 global lights across the entire scene for smooth Android GPU performance */}
        <ambientLight intensity={0.95} color="#cbd5e1" />
        <hemisphereLight args={['#93c5fd', '#0b1021', 1.25]} />
        <directionalLight position={[14, 24, 18]} intensity={2.2} color="#f8fafc" />

        <CameraRig
          isMobile={capabilities.isMobileViewport}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <WorldInfrastructure
          particleCount={capabilities.particleCount}
          monolithCount={capabilities.monolithCount}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <Zone01Hero
          detail={capabilities.geometryDetail}
          reducedMotion={capabilities.prefersReducedMotion}
        />
        <Zone02About reducedMotion={capabilities.prefersReducedMotion} />
        <Zone03Skills
          selectedSkillId={selectedSkillId}
          onSelectSkill={onSelectSkill}
          reducedMotion={capabilities.prefersReducedMotion}
        />
        <Zone04TechLab
          selectedTechId={selectedTechId}
          onSelectTech={onSelectTech}
          reducedMotion={capabilities.prefersReducedMotion}
        />
        <Zone05Projects
          activeProjectId={activeProjectId}
          onInspectProject={onInspectProject}
          reducedMotion={capabilities.prefersReducedMotion}
        />
        <Zone06Services
          activeServiceId={activeServiceId}
          onSelectService={onSelectService}
          reducedMotion={capabilities.prefersReducedMotion}
        />
        <Zone07Journey reducedMotion={capabilities.prefersReducedMotion} />
        <Zone08Contact
          detail={capabilities.geometryDetail}
          reducedMotion={capabilities.prefersReducedMotion}
        />
      </Canvas>
    </div>
  );
};

export default NovaWorldCanvas;
