import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { DeviceCapabilities } from '../lib/utils';
import { CameraRig } from './CameraRig';
import { LiquidChromeScene } from './LiquidChromeScene';

interface NovaWorldCanvasProps {
  capabilities: DeviceCapabilities;
  onWorldReady: () => void;
  onContextLost: () => void;
  onContextRestored?: () => void;
}

const WorldReadyProbe: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const calledRef = useRef(false);
  useFrame(() => {
    if (calledRef.current) return;
    calledRef.current = true;
    onReady();
  });
  return null;
};

const NovaWorldCanvas: React.FC<NovaWorldCanvasProps> = ({
  capabilities,
  onWorldReady,
  onContextLost,
  onContextRestored,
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
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={capabilities.dpr}
        frameloop={hidden ? 'never' : 'always'}
        shadows={false}
        camera={{
          position: [-1.85, 0.25, 6.2],
          fov: capabilities.isMobileViewport ? 54 : 40,
          near: 0.15,
          far: 80,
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
          const handleRestored = () => {
            if (unmountedRef.current) return;
            onContextRestored?.();
          };
          canvas.addEventListener('webglcontextlost', handleLost);
          canvas.addEventListener('webglcontextrestored', handleRestored);
          cleanupRef.current = () => {
            canvas.removeEventListener('webglcontextlost', handleLost);
            canvas.removeEventListener('webglcontextrestored', handleRestored);
          };
        }}
      >
        <WorldReadyProbe onReady={onWorldReady} />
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
      </Canvas>
    </div>
  );
};

export default NovaWorldCanvas;
