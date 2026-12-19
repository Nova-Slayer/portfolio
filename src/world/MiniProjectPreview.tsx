import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../data/portfolioData';
import { createLiquidChromeMaterial } from './shaders/liquidChromeShader';

interface MiniProjectPreviewProps {
  kind: ProjectItem['sculpture'];
  reducedMotion: boolean;
}

const MiniSculpture: React.FC<MiniProjectPreviewProps> = ({
  kind,
  reducedMotion,
}) => {
  const ref = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.84);
  const curvedMorph = kind === 'bot-core' || kind === 'spatial-frame' || kind === 'builder-forge';
  const targetAccentMix =
    kind === 'builder-forge' || kind === 'spatial-frame' ? 0.65 : 0.2;

  const chromeMat = useMemo(
    () => createLiquidChromeMaterial(curvedMorph ? 0.065 : 0),
    [curvedMorph]
  );
  const ringMat = useMemo(() => createLiquidChromeMaterial(0), []);

  useEffect(() => {
    scaleRef.current = reducedMotion ? 1 : 0.8;
    if (ref.current && !reducedMotion) {
      ref.current.rotation.y += 0.45;
    }
  }, [kind, reducedMotion]);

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
    chromeMat.uniforms.uAccentMix.value = THREE.MathUtils.damp(
      chromeMat.uniforms.uAccentMix.value,
      targetAccentMix,
      5,
      dt
    );

    if (!ref.current) return;
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 7.5, dt);
    ref.current.scale.setScalar(scaleRef.current);

    if (reducedMotion) return;
    ref.current.rotation.y += dt * 0.52;
    ref.current.rotation.x = Math.sin(t * 0.65) * 0.14;
    ref.current.rotation.z = Math.cos(t * 0.45) * 0.06;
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
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0.25, 4.0], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
      >
        <MiniSculpture kind={kind} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};

export default MiniProjectPreview;
