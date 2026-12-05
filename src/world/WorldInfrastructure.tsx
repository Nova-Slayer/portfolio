import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { worldMotion } from '../state/worldStore';

interface WorldInfrastructureProps {
  particleCount: number;
  monolithCount?: number;
  reducedMotion: boolean;
}

const ZONE_HORIZON_COLORS = [
  new THREE.Color('#2563eb'),
  new THREE.Color('#3b82f6'),
  new THREE.Color('#6366f1'),
  new THREE.Color('#0ea5e9'),
  new THREE.Color('#2563eb'),
  new THREE.Color('#7c3aed'),
  new THREE.Color('#4f46e5'),
  new THREE.Color('#6d28d9'),
];

const SKY_VERTEX = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uHorizonColor;
  varying vec3 vLocalPos;

  void main() {
    vec3 dir = normalize(vLocalPos);
    float y = clamp(dir.y, -0.45, 1.0);

    vec3 zenith = vec3(0.015, 0.024, 0.062);
    vec3 midSky = vec3(0.042, 0.075, 0.175);
    vec3 ground = vec3(0.018, 0.028, 0.065);

    vec3 sky = mix(midSky, zenith, smoothstep(0.02, 0.68, y));
    sky = mix(ground, sky, smoothstep(-0.22, 0.04, y));

    float horizonBand = exp(-abs(y - 0.04) * 5.8);
    vec3 finalCol = sky + uHorizonColor * horizonBand * 0.42;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

/**
 * Natural, ultra-lightweight 3D cosmic night landscape:
 * - Smooth atmospheric twilight sky dome (1 draw call, adaptive horizon hue)
 * - Organic rolling obsidian valley & mountain ridges (1 smooth mesh, zero blocky grids)
 * - Distant serene moon sphere & horizon ring
 * - Velvety radial-glow CanvasTexture starfield (no jagged pixel squares)
 */
export const WorldInfrastructure: React.FC<WorldInfrastructureProps> = ({
  particleCount,
  reducedMotion,
}) => {
  const particlesRef = useRef<THREE.Points>(null);
  const scratchA = useMemo(() => new THREE.Color(), []);
  const scratchB = useMemo(() => new THREE.Color(), []);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uHorizonColor: { value: new THREE.Color('#2563eb') },
      },
    });
  }, []);

  // Organic rolling mountain ridges flanking a smooth central valley
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(150, 290, 56, 108);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.max(0, Math.abs(x) - 5.2);
      const valleySlope = Math.min(1, distFromCenter / 18);
      const ridgeProfile = valleySlope * valleySlope;

      const waveA = Math.sin(x * 0.14 + z * 0.045) * 0.55 + 0.55;
      const waveB = Math.cos(x * 0.27 - z * 0.08) * 0.35 + 0.35;
      const elevation = (waveA * 7.5 + waveB * 4.5 + distFromCenter * 0.22) * ridgeProfile;

      // Gentle ground depression right beside path transitioning naturally into hills
      pos.setY(i, elevation - 0.18);
    }

    geo.computeVertexNormals();
    return geo;
  }, []);

  // Soft circular bokeh sprite so stars look crisp & photographic, never square pixels
  const starSprite = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(219, 234, 254, 0.85)');
      grad.addColorStop(0.7, 'rgba(147, 197, 253, 0.22)');
      grad.addColorStop(1, 'rgba(147, 197, 253, 0)');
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
    const cIce = new THREE.Color('#e0f2fe');
    const cBlue = new THREE.Color('#93c5fd');
    const cViolet = new THREE.Color('#ddd6fe');

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 29481.112;
      const s3 = Math.sin(i * 37.719) * 19582.731;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i3] = (r1 - 0.5) * 56;
      positions[i3 + 1] = 2.0 + r2 * 18;
      positions[i3 + 2] = 18 - r3 * 270;

      const palette = i % 4 === 0 ? cIce : i % 2 === 0 ? cBlue : cViolet;
      colors[i3] = palette.r;
      colors[i3 + 1] = palette.g;
      colors[i3 + 2] = palette.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      particleGeo.dispose();
      starSprite?.dispose();
      skyMaterial.dispose();
    };
  }, [particleGeo, skyMaterial, starSprite, terrainGeo]);

  useFrame((state) => {
    const cursor = THREE.MathUtils.clamp(worldMotion.zoneCursor, 0, ZONE_HORIZON_COLORS.length - 1);
    const idxA = Math.floor(cursor);
    const idxB = Math.min(ZONE_HORIZON_COLORS.length - 1, idxA + 1);
    scratchA.copy(ZONE_HORIZON_COLORS[idxA]);
    scratchB.copy(ZONE_HORIZON_COLORS[idxB]);
    skyMaterial.uniforms.uHorizonColor.value.lerpColors(scratchA, scratchB, cursor - idxA);

    if (reducedMotion || !particlesRef.current) return;
    particlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.25;
  });

  return (
    <group>
      {/* Seamless Cosmic Twilight Horizon Dome */}
      <mesh position={[0, 0, -105]} material={skyMaterial}>
        <sphereGeometry args={[320, 24, 16]} />
      </mesh>

      {/* Natural Sculpted Rolling Valley & Mountain Terrain */}
      <mesh position={[0, 0, -105]} geometry={terrainGeo}>
        <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.22} />
      </mesh>

      {/* Sleek Serene Valley Pathway (no harsh grids or boxy rails) */}
      <mesh position={[0, -0.14, -105]}>
        <boxGeometry args={[5.4, 0.04, 275]} />
        <meshLambertMaterial color="#0b1224" />
      </mesh>
      <mesh position={[-2.75, -0.11, -105]}>
        <boxGeometry args={[0.04, 0.02, 275]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.42} />
      </mesh>
      <mesh position={[2.75, -0.11, -105]}>
        <boxGeometry args={[0.04, 0.02, 275]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.42} />
      </mesh>

      {/* Distant Celestial Moon & Horizon Orbital Halo */}
      <group position={[18, 22, -268]}>
        <mesh>
          <sphereGeometry args={[8.5, 28, 24]} />
          <meshStandardMaterial
            color="#dbeafe"
            emissive="#1e40af"
            emissiveIntensity={0.45}
            roughness={0.55}
            fog={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.7, 0.25, 0]}>
          <torusGeometry args={[14.5, 0.09, 10, 48]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.35} fog={false} />
        </mesh>
      </group>

      {/* Soft Bokeh Starfield */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          map={starSprite}
          vertexColors
          size={0.48}
          transparent
          opacity={0.9}
          alphaTest={0.01}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};
