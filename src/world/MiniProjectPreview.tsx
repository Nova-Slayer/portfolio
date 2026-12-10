import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../data/portfolioData';
import { createLiquidChromeMaterial } from './shaders/liquidChromeShader';

interface MiniProjectPreviewProps {
  kind: ProjectItem['sculpture'];
  color?: string;
  reducedMotion: boolean;
}

const MiniSculpture: React.FC<MiniProjectPreviewProps> = ({
  kind,
  reducedMotion,
}) => {
  const ref = useRef<THREE.Group>(null);
  const curvedMorph = kind === 'bot-core' || kind === 'spatial-frame' || kind === 'builder-forge';
  const chromeMat = useMemo(
    () => createLiquidChromeMaterial(curvedMorph ? 0.065 : 0),
    [curvedMorph]
  );
  const ringMat = useMemo(() => createLiquidChromeMaterial(0), []);

  useEffect(() => {
    return () => {
      chromeMat.dispose();
      ringMat.dispose();
    };
  }, [chromeMat, ringMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    chromeMat.uniforms.uTime.value = t;
    ringMat.uniforms.uTime.value = t;
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += dt * 0.55;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.6) * 0.14;
  });

  return (
    <group ref={ref}>
      <mesh material={chromeMat}>
        {kind === 'bot-core' && <sphereGeometry args={[1.05, 32, 24]} />}
        {kind === 'pocket-cubes' && <boxGeometry args={[1.3, 1.3, 1.3]} />}
        {kind === 'cyber-shield' && <octahedronGeometry args={[1.15, 0]} />}
        {kind === 'spatial-frame' && <torusGeometry args={[0.88, 0.24, 18, 48]} />}
        {kind === 'store-towers' && <cylinderGeometry args={[0.78, 0.96, 1.45, 24]} />}
        {kind === 'builder-forge' && <torusKnotGeometry args={[0.68, 0.22, 56, 14]} />}
      </mesh>
      <mesh material={ringMat} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.45, 0.04, 12, 44]} />
      </mesh>
    </group>
  );
};

const MiniProjectPreview: React.FC<MiniProjectPreviewProps> = ({
  kind,
  color,
  reducedMotion,
}) => {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.25, 4.0], fov: 40 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'default' }}
    >
      <MiniSculpture kind={kind} color={color} reducedMotion={reducedMotion} />
    </Canvas>
  );
};

export default MiniProjectPreview;
