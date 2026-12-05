import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SERVICES, type ServiceItem } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';
import { worldMotion } from '../../state/worldStore';

interface Zone06ServicesProps {
  activeServiceId: string;
  onSelectService: (service: ServiceItem) => void;
  reducedMotion: boolean;
}

const ServiceInstallation: React.FC<{
  service: ServiceItem;
  index: number;
  isActive: boolean;
  onSelect: (service: ServiceItem) => void;
  reducedMotion: boolean;
}> = ({ service, index, isActive, onSelect, reducedMotion }) => {
  const towerRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Mesh>(null);
  const rotorMatRef = useRef<THREE.MeshLambertMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const [x, , z] = service.position;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isHot = isActive || hovered || worldMotion.hoveredServiceId === service.id;

    let emerge = 1;
    if (!reducedMotion) {
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (4.15 + index * 0.14)) / 0.65, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    if (towerRef.current && !reducedMotion) {
      towerRef.current.position.y = THREE.MathUtils.damp(
        towerRef.current.position.y,
        -(1 - emerge) * 2.6,
        6,
        dt
      );
    }

    if (rotorRef.current) {
      const targetScale = (isHot ? 1.28 : 1.0) * (0.45 + 0.55 * emerge);
      rotorRef.current.scale.setScalar(
        THREE.MathUtils.damp(rotorRef.current.scale.x, targetScale, 8, dt)
      );
      if (!reducedMotion) {
        rotorRef.current.rotation.y += dt * (isHot ? 1.3 : 0.32);
        rotorRef.current.position.y = THREE.MathUtils.damp(
          rotorRef.current.position.y,
          5.05 + (isHot ? 0.32 : 0),
          8,
          dt
        );
      }
    }

    if (rotorMatRef.current) {
      rotorMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        rotorMatRef.current.emissiveIntensity,
        isHot ? 1.35 : 0.65,
        8,
        dt
      );
    }
  });

  return (
    <group
      ref={towerRef}
      position={[x, 0, z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        worldMotion.hoveredServiceId = service.id;
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
        if (worldMotion.hoveredServiceId === service.id) {
          worldMotion.hoveredServiceId = null;
        }
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        ambientAudio.playSelect();
        onSelect(service);
      }}
    >
      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[1.35, 4.4, 1.35]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, 2.2, 0.7]}>
        <boxGeometry args={[0.16, 3.6, 0.06]} />
        <meshBasicMaterial color={service.color} />
      </mesh>
      <mesh ref={rotorRef} position={[0, 5.05, 0]}>
        <octahedronGeometry args={[0.58, 0]} />
        <meshLambertMaterial
          ref={rotorMatRef}
          color={service.color}
          emissive={service.color}
          emissiveIntensity={isActive || hovered ? 1.25 : 0.65}
        />
      </mesh>
    </group>
  );
};

export const Zone06Services: React.FC<Zone06ServicesProps> = ({
  activeServiceId,
  onSelectService,
  reducedMotion,
}) => {
  return (
    <group>
      {SERVICES.map((service, index) => (
        <ServiceInstallation
          key={service.id}
          service={service}
          index={index}
          isActive={service.id === activeServiceId}
          onSelect={onSelectService}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
