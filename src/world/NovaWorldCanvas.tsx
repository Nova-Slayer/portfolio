import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type { DeviceCapabilities } from '../lib/utils';
import { CameraRig } from './CameraRig';
import { LiquidChromeScene } from './LiquidChromeScene';
import {
  SpatialInfoWorld,
  type SpatialSelectionState,
  type SpatialWorldHandlers,
} from './SpatialInfoWorld';

interface NovaWorldCanvasProps {
  capabilities: DeviceCapabilities;
  onWorldReady: () => void;
  onContextLost: () => void;
  modalOpen: boolean;
  spatialSelection: SpatialSelectionState;
  spatialHandlers: SpatialWorldHandlers;
}

const NovaWorldCanvas: React.FC<NovaWorldCanvasProps> = ({
  capabilities,
  onWorldReady,
  onContextLost,
  modalOpen,
  spatialSelection,
  spatialHandlers,
}) => {
  const [hidden, setHidden] = useState(false);
  const unmountedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    unmountedRef.current = false;
    const onVisibility = () => {
      setHidden(document.hidden);
    };
    const resizeNudge = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 120);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      unmountedRef.current = true;
      window.clearTimeout(resizeNudge);
      cleanupRef.current?.();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      className={`${modalOpen ? 'pointer-events-none' : 'pointer-events-auto'} fixed inset-0 z-0`}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Canvas
        dpr={capabilities.dpr}
        frameloop={hidden ? 'never' : 'always'}
        shadows={false}
        camera={{
          position: [-1.85, 0.25, 6.2],
          fov: capabilities.isMobileViewport ? 52 : 40,
          near: 0.15,
          far: 80,
        }}
        gl={{
          antialias: capabilities.antialias,
          powerPreference: 'default',
          alpha: true,
          preserveDrawingBuffer: true,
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
        <fogExp2 attach="fog" args={['#030305', 0.022]} />

        <CameraRig
          isMobile={capabilities.isMobileViewport}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <LiquidChromeScene
          particleCount={capabilities.particleCount}
          subdivisions={capabilities.meshSubdivisions}
          reducedMotion={capabilities.prefersReducedMotion}
        />

        <Suspense fallback={null}>
          <SpatialInfoWorld
            isMobile={capabilities.isMobileViewport}
            textureWidth={capabilities.textureWidth}
            textureHeight={capabilities.textureHeight}
            selection={spatialSelection}
            handlers={spatialHandlers}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default NovaWorldCanvas;
