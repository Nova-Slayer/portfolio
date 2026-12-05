import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../data/portfolioData';

interface MiniProjectPreviewProps {
  kind: ProjectItem['sculpture'];
  color: string;
  reducedMotion: boolean;
}

const MiniSculpture: React.FC<MiniProjectPreviewProps> = ({
  kind,
  color,
  reducedMotion,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.65;
  });

  return (
    <group ref={ref}>
      <mesh>
        {kind === 'bot-core' && <icosahedronGeometry args={[1.05, 0]} />}
        {kind === 'pocket-cubes' && <boxGeometry args={[1.35, 1.35, 1.35]} />}
        {kind === 'cyber-shield' && <octahedronGeometry args={[1.1, 0]} />}
        {kind === 'spatial-frame' && <torusGeometry args={[0.9, 0.22, 10, 28]} />}
        {kind === 'store-towers' && <cylinderGeometry args={[0.8, 1.0, 1.45, 6]} />}
        {kind === 'builder-forge' && <torusKnotGeometry args={[0.72, 0.22, 36, 8]} />}
        <meshLambertMaterial color={color} emissive={color} emissiveIntensity={0.85} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.5, 0.045, 8, 28]} />
        <meshBasicMaterial color={color} />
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
      dpr={[1, 1.3]}
      camera={{ position: [0, 0.3, 4.1], fov: 40 }}
      gl={{ antialias: false, powerPreference: 'low-power' }}
    >
      <color attach="background" args={['#070913']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 5]} intensity={1.8} />
      <MiniSculpture kind={kind} color={color} reducedMotion={reducedMotion} />
    </Canvas>
  );
};

export default MiniProjectPreview;
