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
  const matRef = useRef<THREE.MeshLambertMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const radius = 5.4;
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
      pylonRef.current.position.y = THREE.MathUtils.damp(pylonRef.current.position.y, -(1 - emerge) * 1.4, 6, dt);
    }

    if (crystalRef.current) {
      crystalRef.current.scale.setScalar(
        THREE.MathUtils.damp(crystalRef.current.scale.x, isHot ? 1.35 : 1.0, 8, dt)
      );
      if (!reducedMotion) {
        crystalRef.current.rotation.y += dt * (isHot ? 1.6 : 0.45);
        crystalRef.current.position.y = 2.6 + (isHot ? 0.25 : 0) + Math.sin(t * 1.2 + channel.angle) * 0.12;
      }
    }

    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        isHot ? 1.65 : 0.85,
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
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 2.0, 6]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh ref={crystalRef} position={[0, 2.6, 0]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshLambertMaterial
          ref={matRef}
          color={channel.color}
          emissive={channel.color}
          emissiveIntensity={hovered ? 1.5 : 0.85}
        />
      </mesh>
    </group>
  );
};

export const Zone08Contact: React.FC<Zone08ContactProps> = ({ detail, reducedMotion }) => {
  const crownRef = useRef<THREE.Mesh>(null);
  const spireRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const arrive = THREE.MathUtils.clamp((worldMotion.zoneCursor - 6.15) / 0.85, 0, 1);
    if (crownRef.current) {
      crownRef.current.rotation.z += dt * (0.25 + arrive * 0.4);
      crownRef.current.scale.setScalar(THREE.MathUtils.damp(crownRef.current.scale.x, 0.65 + arrive * 0.35, 6, dt));
    }
    if (spireRef.current) {
      spireRef.current.rotation.y -= dt * (0.35 + arrive * 0.4);
      spireRef.current.position.y = THREE.MathUtils.damp(spireRef.current.position.y, 9.2 + arrive * 1.0, 6, dt);
    }
  });

  const segs = detail === 'high' ? 36 : 22;

  return (
    <group position={[0, 0, -212]}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[7.2, 8.0, 0.28, 24]} />
        <meshLambertMaterial color="#16203a" />
      </mesh>

      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.1, 5.45, segs]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.45, 0.85, 9.0, 6]} />
        <meshLambertMaterial color="#1a2544" />
      </mesh>
      <mesh ref={spireRef} position={[0, 10.2, 0]}>
        <octahedronGeometry args={[1.25, 0]} />
        <meshLambertMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.0} />
      </mesh>
      <mesh ref={crownRef} position={[0, 10.2, 0]} rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[2.3, 0.06, 8, segs]} />
        <meshBasicMaterial color="#c4b5fd" />
      </mesh>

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
