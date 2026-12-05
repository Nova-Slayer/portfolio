import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SERVICES, type ServiceItem } from '../../data/portfolioData';
import { ambientAudio } from '../../audio/ambientAudio';

interface Zone06ServicesProps {
  activeServiceId: string;
  onSelectService: (service: ServiceItem) => void;
  reducedMotion: boolean;
}

const ServiceInstallation: React.FC<{
  service: ServiceItem;
  isActive: boolean;
  onSelect: (service: ServiceItem) => void;
  reducedMotion: boolean;
}> = ({ service, isActive, onSelect, reducedMotion }) => {
  const rotorRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!rotorRef.current || reducedMotion) return;
    rotorRef.current.rotation.y += Math.min(delta, 0.05) * (isActive || hovered ? 1.1 : 0.32);
  });

  const [x, , z] = service.position;

  return (
    <group
      position={[x, 0, z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        ambientAudio.playHover();
      }}
      onPointerOut={() => {
        setHovered(false);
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
      {SERVICES.map((service) => (
        <ServiceInstallation
          key={service.id}
          service={service}
          isActive={service.id === activeServiceId}
          onSelect={onSelectService}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};
