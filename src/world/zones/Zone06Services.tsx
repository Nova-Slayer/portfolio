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
  const crownRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const barsRef = useRef<Array<THREE.Mesh | null>>([]);
  const [hovered, setHovered] = useState(false);

  const [x, , z] = service.position;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isHot = isActive || hovered || worldMotion.hoveredServiceId === service.id;

    let emerge = 1;
    if (!reducedMotion) {
      const tRaw = THREE.MathUtils.clamp((worldMotion.zoneCursor - (4.15 + index * 0.14)) / 0.65, 0, 1);
      emerge = tRaw * tRaw * (3 - 2 * tRaw);
    }

    if (towerRef.current && !reducedMotion) {
      towerRef.current.position.y = THREE.MathUtils.damp(
        towerRef.current.position.y,
        -(1 - emerge) * 2.8,
        6,
        dt
      );
    }

    if (crownRef.current) {
      const targetScale = (isHot ? 1.24 : 1.0) * (0.45 + 0.55 * emerge);
      crownRef.current.scale.setScalar(
        THREE.MathUtils.damp(crownRef.current.scale.x, targetScale, 8, dt)
      );
      if (!reducedMotion) {
        crownRef.current.rotation.y += dt * (isHot ? 1.1 : 0.32);
        crownRef.current.position.y = THREE.MathUtils.damp(
          crownRef.current.position.y,
          3.45 + (isHot ? 0.35 : 0) + Math.sin(t * 1.1 + index) * 0.1,
          8,
          dt
        );
      }
    }

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += dt * (isHot ? 0.9 : 0.25);
    }

    if (service.id === 'dashboards' && !reducedMotion) {
      barsRef.current.forEach((bar, bIdx) => {
        if (!bar) return;
        bar.scale.y = 0.65 + 0.55 * Math.abs(Math.sin(t * 1.8 + bIdx * 0.9));
      });
    }
  });

  const isHot = isActive || hovered;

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
      {/* Sculpted Hexagonal Studio Plinth + Illuminated Collar */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.92, 1.15, 2.1, 6]} />
        <meshLambertMaterial color="#182340" />
      </mesh>
      <mesh position={[0, 2.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.68, 0.92, 24]} />
        <meshBasicMaterial color={service.color} side={THREE.DoubleSide} />
      </mesh>

      {/* Bespoke 3D Sculpture per Service Domain */}
      <group ref={crownRef} position={[0, 3.45, 0]}>
        {service.id === 'discord-bots' && (
          <group>
            {/* Bot Core Chassis + Glowing Dual Eyes + Dual Signal Antennas + Command Ring */}
            <mesh>
              <boxGeometry args={[1.18, 0.88, 0.85]} />
              <meshLambertMaterial color="#1e293b" emissive={service.color} emissiveIntensity={isHot ? 0.45 : 0.2} />
            </mesh>
            <mesh position={[-0.26, 0.08, 0.45]}>
              <boxGeometry args={[0.24, 0.22, 0.05]} />
              <meshBasicMaterial color={service.color} />
            </mesh>
            <mesh position={[0.26, 0.08, 0.45]}>
              <boxGeometry args={[0.24, 0.22, 0.05]} />
              <meshBasicMaterial color={service.color} />
            </mesh>
            <mesh position={[-0.36, 0.65, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.48, 8]} />
              <meshBasicMaterial color="#93c5fd" />
            </mesh>
            <mesh position={[0.36, 0.65, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.48, 8]} />
              <meshBasicMaterial color="#93c5fd" />
            </mesh>
            <mesh ref={ringRef} rotation={[Math.PI / 2.3, 0.2, 0]}>
              <torusGeometry args={[1.05, 0.04, 8, 28]} />
              <meshBasicMaterial color={service.color} />
            </mesh>
          </group>
        )}

        {service.id === 'websites' && (
          <group>
            {/* 3D Browser Viewport Frame + Nested Glass Grid + Floating Kinetic Cursor */}
            <mesh>
              <boxGeometry args={[1.55, 1.08, 0.1]} />
              <meshLambertMaterial color="#1e293b" emissive={service.color} emissiveIntensity={0.28} />
            </mesh>
            <mesh position={[0, 0.36, 0.08]}>
              <boxGeometry args={[1.38, 0.14, 0.04]} />
              <meshBasicMaterial color={service.color} />
            </mesh>
            <mesh position={[-0.34, -0.08, 0.08]}>
              <boxGeometry args={[0.62, 0.56, 0.04]} />
              <meshBasicMaterial color="#60a5fa" transparent opacity={0.5} />
            </mesh>
            <mesh position={[0.36, -0.08, 0.08]}>
              <boxGeometry args={[0.58, 0.56, 0.04]} />
              <meshBasicMaterial color="#c4b5fd" transparent opacity={0.45} />
            </mesh>
            <mesh ref={ringRef} position={[0, 0, 0.22]} rotation={[0.25, 0.4, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshBasicMaterial color="#93c5fd" />
            </mesh>
          </group>
        )}

        {service.id === 'dashboards' && (
          <group>
            {/* Isometric Telemetry Gauge Bars + Rotating Live Orbit Ring */}
            {[-0.45, -0.15, 0.15, 0.45].map((bx, bIdx) => (
              <mesh
                key={bIdx}
                ref={(el) => {
                  barsRef.current[bIdx] = el;
                }}
                position={[bx, -0.1, 0]}
              >
                <boxGeometry args={[0.18, 0.92, 0.22]} />
                <meshLambertMaterial
                  color={service.color}
                  emissive={service.color}
                  emissiveIntensity={isHot ? 1.15 : 0.65}
                />
              </mesh>
            ))}
            <mesh ref={ringRef} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.92, 0.04, 8, 28]} />
              <meshBasicMaterial color="#a78bfa" />
            </mesh>
          </group>
        )}
      </group>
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
