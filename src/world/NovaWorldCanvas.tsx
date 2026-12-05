import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import type { ProjectItem, ServiceItem, SkillNode, TechNode } from '../data/portfolioData';
import type { DeviceCapabilities } from '../lib/utils';
import { worldMotion } from '../state/worldStore';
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
 * Hides zones more than ~2.1 stops away from the camera so GPU only renders
 * the active landmark & immediate neighbor for lag-free Android performance.
 */
const ZoneVisibilityGate: React.FC<{
  zoneIndex: number;
  children: React.ReactNode;
}> = ({ zoneIndex, children }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.visible = Math.abs(worldMotion.zoneCursor - zoneIndex) < 2.15;
  });
  return <group ref={ref}>{children}</group>;
};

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
          position: [0, 2.8, 15.5],
          fov: capabilities.isMobileViewport ? 48 : 38,
          near: 0.2,
          far: 340,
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
        <fogExp2 attach="fog" args={['#060a18', capabilities.isMobileViewport ? 0.009 : 0.0075]} />

        {/* Strictly 3 global lights across the entire scene for smooth Android GPU performance */}
        <ambientLight intensity={0.9} color="#cbd5e1" />
        <hemisphereLight args={['#93c5fd', '#0b1021', 1.2]} />
        <directionalLight position={[14, 24, 18]} intensity={2.1} color="#f8fafc" />

        <CameraRig
          isMobile={capabilities.isMobileViewport}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <WorldInfrastructure
          particleCount={capabilities.particleCount}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <ZoneVisibilityGate zoneIndex={0}>
          <Zone01Hero
            detail={capabilities.geometryDetail}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={1}>
          <Zone02About reducedMotion={capabilities.prefersReducedMotion} />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={2}>
          <Zone03Skills
            selectedSkillId={selectedSkillId}
            onSelectSkill={onSelectSkill}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={3}>
          <Zone04TechLab
            selectedTechId={selectedTechId}
            onSelectTech={onSelectTech}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={4}>
          <Zone05Projects
            activeProjectId={activeProjectId}
            onInspectProject={onInspectProject}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={5}>
          <Zone06Services
            activeServiceId={activeServiceId}
            onSelectService={onSelectService}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={6}>
          <Zone07Journey reducedMotion={capabilities.prefersReducedMotion} />
        </ZoneVisibilityGate>
        <ZoneVisibilityGate zoneIndex={7}>
          <Zone08Contact
            detail={capabilities.geometryDetail}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        </ZoneVisibilityGate>
      </Canvas>
    </div>
  );
};

export default NovaWorldCanvas;
