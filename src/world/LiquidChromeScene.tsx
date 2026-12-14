import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createLiquidChromeMaterial } from './shaders/liquidChromeShader';
import { worldMotion } from '../state/worldStore';

interface LiquidChromeSceneProps {
  particleCount: number;
  subdivisions: number;
  reducedMotion: boolean;
}

const LOBE_SEEDS: Array<{
  radius: number;
  dir: [number, number, number];
  orbitSpeed: number;
  phase: number;
}> = [
  { radius: 0.56, dir: [-1.0, 0.45, 0.35], orbitSpeed: 0.42, phase: 0.0 },
  { radius: 0.48, dir: [1.0, -0.32, 0.45], orbitSpeed: -0.36, phase: 1.5 },
  { radius: 0.44, dir: [-0.45, -0.85, -0.6], orbitSpeed: 0.3, phase: 3.1 },
  { radius: 0.52, dir: [0.55, 0.82, -0.4], orbitSpeed: -0.28, phase: 4.4 },
];

/**
 * Centerpiece Liquid Chrome sculpture assembly:
 * - Monumental organic fluid chrome core + separating/recombining mercury lobes
 * - Twin liquid silver concentric arcs that open into a fly-through portal mid-scroll
 * - Drifting soft metallic dust motes in pure black #030305 negative space
 */
export const LiquidChromeScene: React.FC<LiquidChromeSceneProps> = ({
  particleCount,
  subdivisions,
  reducedMotion,
}) => {
  const assemblyRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const lobeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const particlesRef = useRef<THREE.Points>(null);

  const coreMat = useMemo(() => createLiquidChromeMaterial(0.24), []);
  const lobeMat = useMemo(() => createLiquidChromeMaterial(0.14), []);
  const ringMat = useMemo(() => createLiquidChromeMaterial(0), []);

  const isLow = subdivisions <= 40;
  const widthSeg = isLow ? 36 : 52;
  const heightSeg = isLow ? 26 : 38;
  const torusSeg = isLow ? 48 : 72;
  const tubeSeg = isLow ? 12 : 18;

  const coreGeo = useMemo(() => new THREE.SphereGeometry(1.52, widthSeg, heightSeg), [widthSeg, heightSeg]);
  const lobeGeo = useMemo(
    () => new THREE.SphereGeometry(1.0, isLow ? 18 : 26, isLow ? 14 : 20),
    [isLow]
  );
  const ringAGeo = useMemo(() => new THREE.TorusGeometry(2.55, 0.058, tubeSeg, torusSeg), [tubeSeg, torusSeg]);
  const ringBGeo = useMemo(() => new THREE.TorusGeometry(3.15, 0.042, tubeSeg, torusSeg), [tubeSeg, torusSeg]);

  const moteSprite = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.4, 'rgba(226, 232, 240, 0.72)');
      grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cSilver = new THREE.Color('#e4e4e7');
    const cCool = new THREE.Color('#b4c8ff');
    const cIris = new THREE.Color('#c7beff');

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const s1 = Math.sin(i * 19.317) * 43758.5453;
      const s2 = Math.sin(i * 73.913) * 29481.112;
      const s3 = Math.sin(i * 41.219) * 19582.731;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i3] = (r1 - 0.5) * 20;
      positions[i3 + 1] = (r2 - 0.5) * 14;
      positions[i3 + 2] = (r3 - 0.5) * 20;

      const c = i % 6 === 0 ? cCool : i % 9 === 0 ? cIris : cSilver;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => () => coreGeo.dispose(), [coreGeo]);
  useEffect(() => () => lobeGeo.dispose(), [lobeGeo]);
  useEffect(() => () => ringAGeo.dispose(), [ringAGeo]);
  useEffect(() => () => ringBGeo.dispose(), [ringBGeo]);
  useEffect(() => () => particleGeo.dispose(), [particleGeo]);
  useEffect(() => () => { moteSprite?.dispose(); }, [moteSprite]);
  useEffect(() => () => coreMat.dispose(), [coreMat]);
  useEffect(() => () => lobeMat.dispose(), [lobeMat]);
  useEffect(() => () => ringMat.dispose(), [ringMat]);

  const smoothedProgress = useRef(0);
  const smoothedSplit = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const targetP = worldMotion.progress;

    smoothedProgress.current = reducedMotion
      ? targetP
      : THREE.MathUtils.damp(smoothedProgress.current, targetP, 6, dt);

    const p = smoothedProgress.current;

    // Chrome separation curve: coalesced at Hero (0), open aperture mid-scroll (0.35..0.68), recombine at Contact (1.0)
    const splitCurve = Math.sin(THREE.MathUtils.clamp((p - 0.14) / 0.74, 0, 1) * Math.PI);
    smoothedSplit.current = reducedMotion
      ? splitCurve
      : THREE.MathUtils.damp(smoothedSplit.current, splitCurve, 6, dt);
    const split = smoothedSplit.current;

    // Fly-through portal dilation when camera passes straight through z=0 around progress 0.45..0.68
    const portalAperture = Math.exp(-Math.pow((p - 0.56) * 5.2, 2));

    // Update Liquid Chrome uniforms smoothly across all parts
    worldMotion.velocity = THREE.MathUtils.damp(worldMotion.velocity, 0, 4, dt);
    const velocityRipple = reducedMotion ? 0 : Math.min(0.14, Math.abs(worldMotion.velocity) * 0.08);
    const lightAngle = 0.35 + p * 3.4;
    const accentMix = 0.25 + Math.sin(p * Math.PI * 1.5) * 0.45;

    for (const mat of [coreMat, lobeMat, ringMat]) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uSplit.value = split;
      mat.uniforms.uLightAngle.value = lightAngle;
      mat.uniforms.uAccentMix.value = THREE.MathUtils.clamp(accentMix, 0, 1);
      mat.uniforms.uPointer.value.set(worldMotion.pointerX, worldMotion.pointerY);
    }
    coreMat.uniforms.uMorph.value = 0.24 + split * 0.12 + velocityRipple;
    lobeMat.uniforms.uMorph.value = 0.14 + split * 0.08;

    if (coreRef.current) {
      // Gently part & expand core slightly as fly-through portal opens
      const coreScale = 1 - portalAperture * 0.58 + (worldMotion.hoveredProjectId ? 0.06 : 0);
      coreRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreRef.current.scale.x, coreScale, 7, dt)
      );
      if (!reducedMotion) {
        coreRef.current.rotation.y = p * 2.4 + t * 0.18 + worldMotion.pointerX * 0.22;
        coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.14 - worldMotion.pointerY * 0.18;
      }
      // Subtle lateral shift as camera passes directly through the chrome ring tunnel
      coreRef.current.position.x = THREE.MathUtils.damp(
        coreRef.current.position.x,
        portalAperture * 2.6,
        6,
        dt
      );
    }

    // Separate and recombine the 4 surrounding chrome lobes
    LOBE_SEEDS.forEach((seed, idx) => {
      const lobe = lobeRefs.current[idx];
      if (!lobe) return;
      const angleOffset = t * seed.orbitSpeed + seed.phase + p * 2.2;
      const spread = 1.05 + split * 2.55 + portalAperture * 1.25;
      const dx = seed.dir[0] * spread + Math.cos(angleOffset) * 0.45 * split;
      const dy = seed.dir[1] * spread + Math.sin(angleOffset * 0.8) * 0.35 * split;
      const dz = seed.dir[2] * spread * 0.85;

      lobe.position.x = THREE.MathUtils.damp(lobe.position.x, dx, 6, dt);
      lobe.position.y = THREE.MathUtils.damp(lobe.position.y, dy, 6, dt);
      lobe.position.z = THREE.MathUtils.damp(lobe.position.z, dz, 6, dt);
      lobe.scale.setScalar(seed.radius * (0.65 + split * 0.42));
      if (!reducedMotion) {
        lobe.rotation.y += dt * (0.3 + split * 0.5);
        lobe.rotation.x += dt * 0.2;
      }
    });

    if (ringARef.current) {
      const sA = 1 + split * 0.38 + portalAperture * 0.45;
      ringARef.current.scale.setScalar(THREE.MathUtils.damp(ringARef.current.scale.x, sA, 6, dt));
      if (!reducedMotion) {
        ringARef.current.rotation.x = Math.PI * 0.32 + p * 1.2 + Math.sin(t * 0.35) * 0.1;
        ringARef.current.rotation.y = t * 0.14 + p * 0.8;
      }
    }

    if (ringBRef.current) {
      const sB = 1 + split * 0.5 + portalAperture * 0.55;
      ringBRef.current.scale.setScalar(THREE.MathUtils.damp(ringBRef.current.scale.x, sB, 6, dt));
      if (!reducedMotion) {
        ringBRef.current.rotation.y = -t * 0.18 - p * 1.1;
        ringBRef.current.rotation.z = -Math.PI * 0.24 + p * 0.9;
      }
    }

    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y = t * 0.02 + p * 0.35;
    }
  });

  return (
    <group ref={assemblyRef}>
      {/* Primary Organic Liquid Chrome Core */}
      <mesh ref={coreRef} geometry={coreGeo} material={coreMat} />

      {/* Separating & Recombining Chrome Lobes */}
      {LOBE_SEEDS.map((seed, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            lobeRefs.current[idx] = el;
          }}
          geometry={lobeGeo}
          material={lobeMat}
          scale={seed.radius * 0.65}
        />
      ))}

      {/* Concentric Brushed Chrome Kinetic Rings */}
      <mesh ref={ringARef} geometry={ringAGeo} material={ringMat} rotation={[Math.PI * 0.32, 0.2, 0]} />
      <mesh ref={ringBRef} geometry={ringBGeo} material={ringMat} rotation={[-0.3, 0.4, -Math.PI * 0.24]} />

      {/* Fine Metallic Micro-Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          map={moteSprite}
          vertexColors
          size={0.22}
          transparent
          opacity={0.7}
          alphaTest={0.01}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};
