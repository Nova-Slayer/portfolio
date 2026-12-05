import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { worldMotion } from '../state/worldStore';

interface WorldInfrastructureProps {
  particleCount: number;
  monolithCount: number;
  reducedMotion: boolean;
}

const ZONE_HORIZON_COLORS = [
  new THREE.Color('#2563eb'), // Zone 01 Hero - Electric Blue
  new THREE.Color('#3b82f6'), // Zone 02 About - Cobalt Glow
  new THREE.Color('#8b5cf6'), // Zone 03 Skills - Cosmic Violet
  new THREE.Color('#0ea5e9'), // Zone 04 Tech Lab - Holographic Cyan
  new THREE.Color('#3b82f6'), // Zone 05 Projects - Royal Blue
  new THREE.Color('#a855f7'), // Zone 06 Services - Violet Atelier
  new THREE.Color('#6366f1'), // Zone 07 Journey - Indigo Causeway
  new THREE.Color('#7c3aed'), // Zone 08 Contact - Citadel Violet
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
  uniform float uZone;
  varying vec3 vLocalPos;

  void main() {
    vec3 dir = normalize(vLocalPos);
    float y = clamp(dir.y, -0.45, 1.0);

    vec3 zenith = vec3(0.015, 0.022, 0.055);
    vec3 midSky = vec3(0.045, 0.085, 0.21);
    vec3 ground = vec3(0.02, 0.03, 0.075);

    vec3 sky = mix(midSky, zenith, smoothstep(0.02, 0.72, y));
    sky = mix(ground, sky, smoothstep(-0.22, 0.04, y));

    float horizonBand = exp(-abs(y - 0.03) * 6.5);
    float auroraWave = 0.55 + 0.45 * sin(dir.x * 3.2 + dir.z * 2.1 + uZone * 0.6);
    vec3 glow = uHorizonColor * horizonBand * (0.42 + 0.28 * auroraWave);

    float upperHalo = exp(-pow((y - 0.24) * 3.8, 2.0)) * 0.22 * auroraWave;
    vec3 finalCol = sky + glow + uHorizonColor * upperHalo;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

/**
 * Shared cosmic universe backdrop, illuminated architectural skyline,
 * overhead corridor portal ribs, runway guide rails, and multi-hue starfield.
 */
export const WorldInfrastructure: React.FC<WorldInfrastructureProps> = ({
  particleCount,
  monolithCount,
  reducedMotion,
}) => {
  const monolithRef = useRef<THREE.InstancedMesh>(null);
  const skylineTrimRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.InstancedMesh>(null);
  const ribTopRef = useRef<THREE.InstancedMesh>(null);
  const ribSideRef = useRef<THREE.InstancedMesh>(null);
  const centerDashRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uHorizonColor: { value: new THREE.Color('#2563eb') },
        uZone: { value: 0 },
      },
    });
  }, []);

  const scratchColorA = useMemo(() => new THREE.Color(), []);
  const scratchColorB = useMemo(() => new THREE.Color(), []);

  const monolithData = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; trimX: number }> = [];
    for (let i = 0; i < monolithCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = i / Math.max(1, monolithCount - 1);
      const z = 14 - t * 250;
      const lane = 12 + ((i * 5) % 18);
      const h = 13 + ((i * 11) % 28);
      const w = 1.8 + ((i * 3) % 3);
      items.push({
        x: side * lane,
        y: h * 0.5 - 1.5,
        z,
        sx: w,
        sy: h,
        sz: w * 1.2,
        trimX: side * (lane - w * 0.5 - 0.04),
      });
    }
    return items;
  }, [monolithCount]);

  const beaconPositions = useMemo(() => {
    const count = 48;
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < count; i += 1) {
      const z = 16 - i * 5.0;
      pts.push([-3.65, 0.08, z], [3.65, 0.08, z]);
    }
    return pts;
  }, []);

  const ribZStops = useMemo(() => {
    const stops: number[] = [];
    for (let z = 6; z >= -222; z -= 14) {
      stops.push(z);
    }
    return stops;
  }, []);

  const dashZStops = useMemo(() => {
    const stops: number[] = [];
    for (let z = 14; z >= -224; z -= 6) {
      stops.push(z);
    }
    return stops;
  }, []);

  const particleGeo = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cBlue = new THREE.Color('#93c5fd');
    const cViolet = new THREE.Color('#c4b5fd');
    const cCyan = new THREE.Color('#67e8f9');

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 29481.112;
      const s3 = Math.sin(i * 37.719) * 19582.731;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      positions[i3] = (r1 - 0.5) * 46;
      positions[i3 + 1] = r2 * 18 - 0.4;
      positions[i3 + 2] = 24 - r3 * 265;

      const palette = i % 5 === 0 ? cCyan : i % 2 === 0 ? cBlue : cViolet;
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
      particleGeo.dispose();
      skyMaterial.dispose();
    };
  }, [particleGeo, skyMaterial]);

  useEffect(() => {
    const mesh = monolithRef.current;
    const trims = skylineTrimRef.current;
    if (!mesh || !trims) return;
    const dummy = new THREE.Object3D();

    monolithData.forEach((m, i) => {
      dummy.position.set(m.x, m.y, m.z);
      dummy.scale.set(m.sx, m.sy, m.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(m.trimX, m.y * 0.92, m.z);
      dummy.scale.set(0.08, m.sy * 0.85, 0.14);
      dummy.updateMatrix();
      trims.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    trims.instanceMatrix.needsUpdate = true;
  }, [monolithData]);

  useEffect(() => {
    const mesh = beaconRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    beaconPositions.forEach((pos, i) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [beaconPositions]);

  useEffect(() => {
    const top = ribTopRef.current;
    const side = ribSideRef.current;
    if (!top || !side) return;
    const dummy = new THREE.Object3D();

    ribZStops.forEach((z, idx) => {
      // Overhead luminous arch beam
      dummy.position.set(0, 8.8, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      top.setMatrixAt(idx, dummy.matrix);

      // Left and right flanking portal columns
      dummy.position.set(-7.2, 4.4, z);
      dummy.rotation.set(0, 0, -0.08);
      dummy.updateMatrix();
      side.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(7.2, 4.4, z);
      dummy.rotation.set(0, 0, 0.08);
      dummy.updateMatrix();
      side.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    top.instanceMatrix.needsUpdate = true;
    side.instanceMatrix.needsUpdate = true;
  }, [ribZStops]);

  useEffect(() => {
    const dashes = centerDashRef.current;
    if (!dashes) return;
    const dummy = new THREE.Object3D();
    dashZStops.forEach((z, i) => {
      dummy.position.set(0, 0.06, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dashes.setMatrixAt(i, dummy.matrix);
    });
    dashes.instanceMatrix.needsUpdate = true;
  }, [dashZStops]);

  useFrame((state) => {
    const cursor = THREE.MathUtils.clamp(worldMotion.zoneCursor, 0, ZONE_HORIZON_COLORS.length - 1);
    const idxA = Math.floor(cursor);
    const idxB = Math.min(ZONE_HORIZON_COLORS.length - 1, idxA + 1);
    const frac = cursor - idxA;

    scratchColorA.copy(ZONE_HORIZON_COLORS[idxA]);
    scratchColorB.copy(ZONE_HORIZON_COLORS[idxB]);
    skyMaterial.uniforms.uHorizonColor.value.lerpColors(scratchColorA, scratchColorB, frac);
    skyMaterial.uniforms.uZone.value = cursor;

    if (reducedMotion || !particlesRef.current) return;
    const t = state.clock.elapsedTime;
    particlesRef.current.position.y = Math.sin(t * 0.25) * 0.28;
    particlesRef.current.rotation.z = Math.sin(t * 0.08) * 0.015;
  });

  return (
    <group>
      {/* Dynamic Cosmic Horizon & Aurora Sky Dome */}
      <mesh position={[0, 0, -105]} material={skyMaterial}>
        <sphereGeometry args={[320, 24, 16]} />
      </mesh>

      {/* Continuous midnight obsidian ground plane */}
      <mesh position={[0, -0.06, -105]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 310, 1, 1]} />
        <meshLambertMaterial color="#090f20" />
      </mesh>

      {/* Architectural horizon grid spanning the spatial corridor */}
      <gridHelper args={[270, 54, '#3b82f6', '#162447']} position={[0, -0.02, -105]} />

      {/* Central architectural spine causeway */}
      <mesh position={[0, 0.01, -105]}>
        <boxGeometry args={[7.4, 0.08, 280]} />
        <meshLambertMaterial color="#131f3a" />
      </mesh>

      {/* Pure emissive electric-blue & violet spine guide rails */}
      <mesh position={[-3.68, 0.08, -105]}>
        <boxGeometry args={[0.07, 0.06, 280]} />
        <meshBasicMaterial color="#60a5fa" />
      </mesh>
      <mesh position={[3.68, 0.08, -105]}>
        <boxGeometry args={[0.07, 0.06, 280]} />
        <meshBasicMaterial color="#a78bfa" />
      </mesh>

      {/* Illuminated center runway chevron dashes */}
      <instancedMesh ref={centerDashRef} args={[undefined, undefined, dashZStops.length]}>
        <boxGeometry args={[0.14, 0.03, 1.4]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} />
      </instancedMesh>

      {/* Instanced rail beacons */}
      <instancedMesh ref={beaconRef} args={[undefined, undefined, beaconPositions.length]}>
        <boxGeometry args={[0.18, 0.12, 0.56]} />
        <meshBasicMaterial color="#93c5fd" />
      </instancedMesh>

      {/* Floating Corridor Portal Ribs spanning the universe */}
      <instancedMesh ref={ribTopRef} args={[undefined, undefined, ribZStops.length]}>
        <boxGeometry args={[13.6, 0.14, 0.22]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.38} />
      </instancedMesh>
      <instancedMesh ref={ribSideRef} args={[undefined, undefined, ribZStops.length * 2]}>
        <boxGeometry args={[0.18, 8.8, 0.26]} />
        <meshLambertMaterial color="#1e2d52" emissive="#1d4ed8" emissiveIntensity={0.22} />
      </instancedMesh>

      {/* Distant illuminated architectural skyline monoliths + vertical light trims */}
      <instancedMesh ref={monolithRef} args={[undefined, undefined, monolithData.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#162242" emissive="#1e3a8a" emissiveIntensity={0.35} />
      </instancedMesh>
      <instancedMesh ref={skylineTrimRef} args={[undefined, undefined, monolithData.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.55} />
      </instancedMesh>

      {/* Multi-hue depth stardust & energy motes */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          vertexColors
          size={0.18}
          transparent
          opacity={0.86}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};
