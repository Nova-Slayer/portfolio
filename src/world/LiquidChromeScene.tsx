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
  { radius: 0.54, dir: [-1.05, 0.45, 0.36], orbitSpeed: 0.42, phase: 0.0 },
  { radius: 0.46, dir: [1.05, -0.34, 0.44], orbitSpeed: -0.36, phase: 1.4 },
  { radius: 0.42, dir: [-0.46, -0.88, -0.58], orbitSpeed: 0.31, phase: 2.7 },
  { radius: 0.50, dir: [0.58, 0.84, -0.42], orbitSpeed: -0.28, phase: 3.9 },
  { radius: 0.36, dir: [0.22, -0.62, 0.92], orbitSpeed: 0.48, phase: 5.0 },
  { radius: 0.38, dir: [-0.74, 0.72, -0.55], orbitSpeed: -0.44, phase: 5.8 },
];

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aScale;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;
    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase) * 0.24;
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.16;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.6 + aPhase * 3.0);
    vAlpha = twinkle * clamp(1.2 - (-mvPos.z / 26.0), 0.15, 0.92);
    gl_PointSize = clamp(aScale * (120.0 / max(1.0, -mvPos.z)), 1.5, 16.0);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.04, d);
    float glint = pow(max(0.0, 1.0 - d * 2.4), 3.0);
    gl_FragColor = vec4(vColor + vec3(glint * 0.4), (core * 0.72 + glint * 0.28) * vAlpha);
  }
`;

/**
 * Centerpiece Liquid Chrome Universe:
 * - Organic fluid chrome core + 6 separating/recombining mercury satellite lobes
 * - 3 concentric machined kinetic gimbal rings + subtle atmospheric outer halo ring
 * - Custom shader twinkling metallic micro-particle depth field
 */
export const LiquidChromeScene: React.FC<LiquidChromeSceneProps> = ({
  particleCount,
  subdivisions,
}) => {
  const assemblyRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const haloWireRef = useRef<THREE.LineSegments>(null);
  const emitterHaloRef = useRef<THREE.Mesh>(null);
  const beltRef = useRef<THREE.Points>(null);
  const lobeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const particlesRef = useRef<THREE.Points>(null);

  const coreMat = useMemo(() => createLiquidChromeMaterial(0.25), []);
  const lobeMat = useMemo(() => createLiquidChromeMaterial(0.15), []);
  const ringMat = useMemo(() => createLiquidChromeMaterial(0.0), []);
  const haloWireMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#9bb4ff', transparent: true, opacity: 0.18 }),
    []
  );
  const emitterHaloMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#9bb4ff', transparent: true, opacity: 0.55 }),
    []
  );

  const particleMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const isLow = subdivisions <= 44;
  const widthSeg = isLow ? 40 : 60;
  const heightSeg = isLow ? 28 : 44;
  const torusSeg = isLow ? 52 : 84;
  const tubeSeg = isLow ? 14 : 20;

  const coreGeo = useMemo(() => new THREE.SphereGeometry(1.52, widthSeg, heightSeg), [widthSeg, heightSeg]);
  const lobeGeo = useMemo(
    () => new THREE.SphereGeometry(1.0, isLow ? 20 : 28, isLow ? 16 : 22),
    [isLow]
  );
  const ringAGeo = useMemo(() => new THREE.TorusGeometry(2.55, 0.056, tubeSeg, torusSeg), [tubeSeg, torusSeg]);
  const ringBGeo = useMemo(() => new THREE.TorusGeometry(3.18, 0.04, tubeSeg, torusSeg), [tubeSeg, torusSeg]);
  const ringCGeo = useMemo(() => new THREE.TorusGeometry(2.12, 0.022, 12, torusSeg), [torusSeg]);
  const haloWireGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.85, 1)), []);
  const emitterHaloGeo = useMemo(() => new THREE.TorusGeometry(0.74, 0.018, 10, 48), []);

  const beltGeo = useMemo(() => {
    const count = isLow ? 64 : 110;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const cSilver = new THREE.Color('#e4e4e7');
    const cAccent = new THREE.Color('#9bb4ff');

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const a = (i / count) * Math.PI * 2;
      const s = Math.sin(i * 47.17) * 19381.4;
      const jitter = s - Math.floor(s);
      const radius = 3.45 + jitter * 0.55;
      positions[i3] = Math.cos(a) * radius;
      positions[i3 + 1] = (jitter - 0.5) * 0.22;
      positions[i3 + 2] = Math.sin(a) * radius;
      const col = i % 3 === 0 ? cAccent : cSilver;
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
      scales[i] = 1.0 + jitter * 1.4;
      phases[i] = a;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [isLow]);

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    const cSilver = new THREE.Color('#f4f4f5');
    const cCool = new THREE.Color('#9bb4ff');
    const cIris = new THREE.Color('#c4b5fd');

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const s1 = Math.sin(i * 19.317) * 43758.5453;
      const s2 = Math.sin(i * 73.913) * 29481.112;
      const s3 = Math.sin(i * 41.219) * 19582.731;
      const s4 = Math.sin(i * 11.731) * 15923.412;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const r4 = s4 - Math.floor(s4);

      positions[i3] = (r1 - 0.5) * 22;
      positions[i3 + 1] = (r2 - 0.5) * 15;
      positions[i3 + 2] = (r3 - 0.5) * 22;

      const c = i % 5 === 0 ? cCool : i % 8 === 0 ? cIris : cSilver;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      scales[i] = 1.1 + r4 * 2.2;
      phases[i] = r1 * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      lobeGeo.dispose();
      ringAGeo.dispose();
      ringBGeo.dispose();
      ringCGeo.dispose();
      haloWireGeo.dispose();
      emitterHaloGeo.dispose();
      beltGeo.dispose();
      particleGeo.dispose();
      coreMat.dispose();
      lobeMat.dispose();
      ringMat.dispose();
      haloWireMat.dispose();
      emitterHaloMat.dispose();
      particleMat.dispose();
    };
  }, [
    coreGeo,
    lobeGeo,
    ringAGeo,
    ringBGeo,
    ringCGeo,
    haloWireGeo,
    emitterHaloGeo,
    beltGeo,
    particleGeo,
    coreMat,
    lobeMat,
    ringMat,
    haloWireMat,
    emitterHaloMat,
    particleMat,
  ]);

  const smoothedProgress = useRef(0);
  const smoothedSplit = useRef(0);
  const smoothedVel = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = worldMotion.progress;

    smoothedProgress.current = THREE.MathUtils.damp(smoothedProgress.current, targetP, 6.2, dt);
    const p = smoothedProgress.current;

    const splitCurve = Math.sin(THREE.MathUtils.clamp((p - 0.12) / 0.76, 0, 1) * Math.PI);
    smoothedSplit.current = THREE.MathUtils.damp(smoothedSplit.current, splitCurve, 6.2, dt);
    const split = smoothedSplit.current;

    smoothedVel.current = THREE.MathUtils.damp(smoothedVel.current, Math.abs(worldMotion.velocity), 6, dt);

    const portalAperture = Math.exp(-Math.pow((p - 0.56) * 5.0, 2));
    const velocityRipple = Math.min(0.16, smoothedVel.current * 0.085);
    const lightAngle = 0.35 + p * 3.6;
    const accentMix = 0.25 + Math.sin(p * Math.PI * 1.5) * 0.45;

    for (const mat of [coreMat, lobeMat, ringMat]) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uSplit.value = split;
      mat.uniforms.uLightAngle.value = lightAngle;
      mat.uniforms.uAccentMix.value = THREE.MathUtils.clamp(accentMix, 0, 1);
      mat.uniforms.uPointer.value.set(worldMotion.pointerX, worldMotion.pointerY);
    }
    coreMat.uniforms.uMorph.value = 0.25 + split * 0.13 + velocityRipple;
    lobeMat.uniforms.uMorph.value = 0.15 + split * 0.09;
    particleMat.uniforms.uTime.value = t;

    if (coreRef.current) {
      const coreScale = 1 - portalAperture * 0.56 + (worldMotion.hoveredProjectId ? 0.06 : 0);
      coreRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreRef.current.scale.x, coreScale, 7, dt)
      );
      coreRef.current.rotation.y = p * Math.PI * 2.5 + t * 0.18 + worldMotion.pointerX * 0.24;
      coreRef.current.rotation.x = Math.sin(p * Math.PI * 2 + t * 0.4) * 0.2 - worldMotion.pointerY * 0.2;
      coreRef.current.position.x = THREE.MathUtils.damp(
        coreRef.current.position.x,
        portalAperture * 2.55,
        6,
        dt
      );
      coreRef.current.getWorldPosition(worldMotion.planetCoreWorldPos);
    }

    LOBE_SEEDS.forEach((seed, idx) => {
      const lobe = lobeRefs.current[idx];
      if (!lobe) return;
      const isZoneLobe = worldMotion.activeZone === idx;
      const planetAngle = p * Math.PI * 2.5;
      const angleOffset = t * seed.orbitSpeed + seed.phase + planetAngle;
      const spread = 1.08 + split * 2.5 + portalAperture * 1.25;
      const dx = seed.dir[0] * spread + Math.cos(angleOffset) * (0.48 + split * 0.36);
      const dy = seed.dir[1] * spread + Math.sin(angleOffset * 0.85) * (0.36 + split * 0.28);
      const dz = seed.dir[2] * spread * 0.88 + Math.sin(angleOffset) * 0.24;

      lobe.position.x = THREE.MathUtils.damp(lobe.position.x, dx, 6, dt);
      lobe.position.y = THREE.MathUtils.damp(lobe.position.y, dy, 6, dt);
      lobe.position.z = THREE.MathUtils.damp(lobe.position.z, dz, 6, dt);
      const targetLobeScale = seed.radius * (0.64 + split * 0.42) * (isZoneLobe ? 1.16 : 1.0);
      lobe.scale.setScalar(THREE.MathUtils.damp(lobe.scale.x, targetLobeScale, 7, dt));
      lobe.rotation.y += dt * (0.32 + split * 0.52);
      lobe.rotation.x += dt * 0.22;
      lobe.getWorldPosition(worldMotion.lobeWorldPositions[idx]);
    });

    if (ringARef.current) {
      const sA = 1 + split * 0.4 + portalAperture * 0.48;
      ringARef.current.scale.setScalar(THREE.MathUtils.damp(ringARef.current.scale.x, sA, 6, dt));
      ringARef.current.rotation.x = Math.PI * 0.32 + p * 1.2 + Math.sin(t * 0.35) * 0.1;
      ringARef.current.rotation.y = t * 0.14 + p * 0.8;
    }

    if (ringBRef.current) {
      const sB = 1 + split * 0.52 + portalAperture * 0.58;
      ringBRef.current.scale.setScalar(THREE.MathUtils.damp(ringBRef.current.scale.x, sB, 6, dt));
      ringBRef.current.rotation.y = -t * 0.18 - p * 1.1;
      ringBRef.current.rotation.z = -Math.PI * 0.24 + p * 0.9;
    }

    if (ringCRef.current) {
      const sC = 1 + split * 0.28 + portalAperture * 0.35;
      ringCRef.current.scale.setScalar(THREE.MathUtils.damp(ringCRef.current.scale.x, sC, 6, dt));
      ringCRef.current.rotation.x = -Math.PI * 0.18 + t * 0.22 + p * 0.9;
      ringCRef.current.rotation.z = t * 0.16 - p * 0.7;
    }

    if (haloWireRef.current) {
      haloWireRef.current.rotation.y = t * 0.04 + p * 0.5;
      haloWireRef.current.rotation.x = Math.sin(t * 0.15) * 0.08;
      haloWireMat.opacity = 0.09 + split * 0.12;
    }

    if (emitterHaloRef.current) {
      const activeLobe = lobeRefs.current[worldMotion.activeZone] ?? lobeRefs.current[0];
      if (activeLobe) {
        emitterHaloRef.current.position.lerp(activeLobe.position, Math.min(1, dt * 8));
        const pulseScale = (activeLobe.scale.x * 1.45) * (1 + Math.sin(t * 2.4) * 0.08);
        emitterHaloRef.current.scale.setScalar(
          THREE.MathUtils.damp(emitterHaloRef.current.scale.x, pulseScale, 8, dt)
        );
      }
      emitterHaloRef.current.rotation.x = t * 0.85 + p * Math.PI;
      emitterHaloRef.current.rotation.y = t * 1.1;
      emitterHaloMat.opacity = 0.32 + Math.sin(t * 2.6) * 0.14 + velocityRipple * 1.2;
    }

    if (beltRef.current) {
      beltRef.current.rotation.y = t * 0.065 + p * 1.35;
      beltRef.current.rotation.z = Math.sin(t * 0.18 + p) * 0.12;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.025 + p * 0.4;
    }
  });

  return (
    <group ref={assemblyRef}>
      {/* Primary Organic Liquid Chrome Core */}
      <mesh ref={coreRef} geometry={coreGeo} material={coreMat} />

      {/* 6 Separating & Recombining Chrome Lobes */}
      {LOBE_SEEDS.map((seed, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            lobeRefs.current[idx] = el;
          }}
          geometry={lobeGeo}
          material={lobeMat}
          scale={seed.radius * 0.64}
        />
      ))}

      {/* Active Lobe Emitter Halo Ring */}
      <mesh ref={emitterHaloRef} geometry={emitterHaloGeo} material={emitterHaloMat} />

      {/* 3 Concentric Brushed Chrome Kinetic Gimbal Rings */}
      <mesh ref={ringARef} geometry={ringAGeo} material={ringMat} rotation={[Math.PI * 0.32, 0.2, 0]} />
      <mesh ref={ringBRef} geometry={ringBGeo} material={ringMat} rotation={[-0.3, 0.4, -Math.PI * 0.24]} />
      <mesh ref={ringCRef} geometry={ringCGeo} material={ringMat} rotation={[-0.56, 0, 0.25]} />

      {/* Equatorial Chrome Orbital Dust Belt */}
      <points ref={beltRef} geometry={beltGeo} material={particleMat} rotation={[0.38, 0, -0.22]} />

      {/* Subtle Outer Geodesic Wireframe Atmospheric Ring */}
      <lineSegments ref={haloWireRef} geometry={haloWireGeo} material={haloWireMat} />

      {/* Twinkling Depth Particle Field */}
      <points ref={particlesRef} geometry={particleGeo} material={particleMat} />
    </group>
  );
};
