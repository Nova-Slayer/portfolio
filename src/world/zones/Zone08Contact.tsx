import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SOCIAL_CHANNELS, type SocialChannel } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { worldMotion } from '../../state/worldStore';

interface Zone08ContactProps {
  detail: 'high' | 'low';
  reducedMotion: boolean;
}

const SocialRelayPylon: React.FC<{
  channel: SocialChannel;
  index: number;
  reducedMotion: boolean;
}> = ({ channel, index, reducedMotion }) => {
  const pylonRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshLambertMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const radius = 5.6;
  const x = Math.cos(channel.angle) * radius;
  const z = Math.sin(channel.angle) * radius;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isHot = hovered || worldMotion.hoveredSocialId === channel.id;

    let emerge = 1;
    if (!reducedMotion) {
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (6.15 + index * 0.08)) / 0.65, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    if (pylonRef.current && !reducedMotion) {
      pylonRef.current.position.x = THREE.MathUtils.damp(pylonRef.current.position.x, x * (0.45 + 0.55 * emerge), 6, dt);
      pylonRef.current.position.z = THREE.MathUtils.damp(pylonRef.current.position.z, z * (0.45 + 0.55 * emerge), 6, dt);
      pylonRef.current.position.y = THREE.MathUtils.damp(pylonRef.current.position.y, -(1 - emerge) * 1.5, 6, dt);
    }

    if (crystalRef.current) {
      crystalRef.current.scale.setScalar(
        THREE.MathUtils.damp(crystalRef.current.scale.x, isHot ? 1.4 : 1.0, 8, dt)
      );
      if (!reducedMotion) {
        crystalRef.current.rotation.y += dt * (isHot ? 1.7 : 0.48);
        crystalRef.current.position.y = 2.8 + (isHot ? 0.3 : 0) + Math.sin(t * 1.2 + channel.angle) * 0.14;
      }
    }

    if (haloRef.current && !reducedMotion) {
      haloRef.current.rotation.z += dt * (isHot ? 1.4 : 0.4);
      haloRef.current.position.y = 2.8 + (isHot ? 0.3 : 0) + Math.sin(t * 1.2 + channel.angle) * 0.14;
    }

    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        isHot ? 1.75 : 0.9,
        8,
        dt
      );
    }
  });

  return (
    <group
      ref={pylonRef}
      position={[x, 0, z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        worldMotion.hoveredSocialId = channel.id;
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        if (worldMotion.hoveredSocialId === channel.id) {
          worldMotion.hoveredSocialId = null;
        }
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        window.open(channel.href, channel.kind === 'email' ? '_self' : '_blank', 'noopener,noreferrer');
      }}
    >
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.3, 0.46, 2.1, 6]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, 2.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.24, 0.36, 18]} />
        <meshBasicMaterial color={channel.color} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={crystalRef} position={[0, 2.8, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshLambertMaterial
          ref={matRef}
          color={channel.color}
          emissive={channel.color}
          emissiveIntensity={hovered ? 1.5 : 0.9}
        />
      </mesh>
      <mesh ref={haloRef} position={[0, 2.8, 0]} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[0.66, 0.025, 8, 22]} />
        <meshBasicMaterial color={channel.color} transparent opacity={0.75} />
      </mesh>
    </group>
  );
};

export const Zone08Contact: React.FC<Zone08ContactProps> = ({ detail, reducedMotion }) => {
  const crownRef = useRef<THREE.Mesh>(null);
  const outerCrownRef = useRef<THREE.Mesh>(null);
  const spireRef = useRef<THREE.Mesh>(null);
  const waveRefs = useRef<Array<THREE.Mesh | null>>([]);
  const waveMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const arrive = THREE.MathUtils.clamp((worldMotion.zoneCursor - 6.15) / 0.85, 0, 1);

    if (crownRef.current) {
      crownRef.current.rotation.z += dt * (0.28 + arrive * 0.45);
      crownRef.current.scale.setScalar(THREE.MathUtils.damp(crownRef.current.scale.x, 0.65 + arrive * 0.35, 6, dt));
    }
    if (outerCrownRef.current) {
      outerCrownRef.current.rotation.z -= dt * (0.22 + arrive * 0.35);
    }
    if (spireRef.current) {
      spireRef.current.rotation.y -= dt * (0.38 + arrive * 0.42);
      spireRef.current.position.y = THREE.MathUtils.damp(spireRef.current.position.y, 9.4 + arrive * 1.1, 6, dt);
    }

    // Rising concentric radio signal pulse waves along the Citadel spire
    waveRefs.current.forEach((wave, idx) => {
      const mat = waveMatRefs.current[idx];
      if (!wave || !mat) return;
      const phase = (t * 0.35 + idx / 3) % 1;
      wave.position.y = 2.6 + phase * 7.8;
      const s = 0.6 + phase * 2.2;
      wave.scale.set(s, s, 1);
      mat.opacity = (1 - phase) * 0.65 * (0.3 + 0.7 * arrive);
    });
  });

  const segs = detail === 'high' ? 36 : 22;

  return (
    <group position={[0, 0, -212]}>
      {/* Dual-tier Citadel Plaza Platform */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[7.4, 8.4, 0.28, 28]} />
        <meshLambertMaterial color="#16203a" />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.3, 5.7, segs]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 2.45, segs]} />
        <meshBasicMaterial color="#a78bfa" side={THREE.DoubleSide} />
      </mesh>

      {/* Central Communication Spire + Beacon + Dual Orbital Crowns */}
      <mesh position={[0, 4.6, 0]}>
        <cylinderGeometry args={[0.45, 0.9, 9.2, 6]} />
        <meshLambertMaterial color="#1a2544" />
      </mesh>
      <mesh ref={spireRef} position={[0, 10.5, 0]}>
        <octahedronGeometry args={[1.3, 0]} />
        <meshLambertMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.15} />
      </mesh>
      <mesh ref={crownRef} position={[0, 10.5, 0]} rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[2.45, 0.065, 8, segs]} />
        <meshBasicMaterial color="#c4b5fd" />
      </mesh>
      <mesh ref={outerCrownRef} position={[0, 10.5, 0]} rotation={[-Math.PI / 2.6, -0.35, 0]}>
        <torusGeometry args={[3.2, 0.045, 8, segs]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
      </mesh>

      {/* Rising holographic transmission waves */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            waveRefs.current[idx] = el;
          }}
          position={[0, 3 + idx * 2.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.4, 0.03, 6, segs]} />
          <meshBasicMaterial
            ref={(el) => {
              waveMatRefs.current[idx] = el;
            }}
            color={idx % 2 === 0 ? '#60a5fa' : '#c4b5fd'}
            transparent
            opacity={0.45}
          />
        </mesh>
      ))}

      {SOCIAL_CHANNELS.map((channel, index) => (
        <SocialRelayPylon
          key={channel.id}
          channel={channel}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
