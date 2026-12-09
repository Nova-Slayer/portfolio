import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  JOURNEY_STEPS,
  PROJECTS,
  SERVICES,
  SKILL_NODES,
  SOCIAL_CHANNELS,
  TECH_NODES,
  type ProjectItem,
  type SocialChannel,
} from '../data/portfolioData';
import {
  worldMotion,
  type AboutSpatialTab,
  type ProjectFilterKey,
  type SkillsSpatialTab,
} from '../state/worldStore';
import { createLiquidChromeMaterial } from './shaders/liquidChromeShader';
import {
  createSpatialCanvas,
  drawAboutBioPlate,
  drawAboutProfilePlate,
  drawChannelTagPlate,
  drawContactTotemPlate,
  drawHomeIdentityPlate,
  drawJourneyStagePlate,
  drawProjectPlate,
  drawSkillDetailPlate,
  getSocialById,
} from './spatialTextCanvas';

// Identical spline anchor coordinates to CameraRig so spatial elements align effortlessly
const CAMERA_STOPS = [
  new THREE.Vector3(-1.85, 0.25, 6.2),
  new THREE.Vector3(2.8, 0.75, 4.1),
  new THREE.Vector3(-1.45, 0.35, 3.1),
  new THREE.Vector3(0.0, 0.08, -1.8),
  new THREE.Vector3(2.4, -0.35, -6.4),
  new THREE.Vector3(-1.4, 0.25, -7.2),
];

const LOOKAT_STOPS = [
  new THREE.Vector3(-0.95, 0.0, 0.0),
  new THREE.Vector3(0.15, 0.05, 0.0),
  new THREE.Vector3(-0.35, 0.0, 0.0),
  new THREE.Vector3(0.0, 0.0, -4.8),
  new THREE.Vector3(0.1, 0.0, 0.0),
  new THREE.Vector3(-0.35, 0.05, 0.0),
];

const cameraSpline = new THREE.CatmullRomCurve3(CAMERA_STOPS, false, 'catmullrom', 0.5);
const lookAtSpline = new THREE.CatmullRomCurve3(LOOKAT_STOPS, false, 'catmullrom', 0.5);

const ZONE_CENTERS = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
const ZONE_HALF_SPANS = [0.18, 0.18, 0.18, 0.18, 0.18, 0.18];

function smoothstep01(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

function getZoneWeightAndDelta(progress: number, idx: number): { weight: number; delta: number } {
  const center = ZONE_CENTERS[idx];
  const half = ZONE_HALF_SPANS[idx];
  const dist = Math.abs(progress - center);
  const weight = 1 - smoothstep01(dist / half);
  const delta = THREE.MathUtils.clamp((progress - center) / half, -1, 1);
  return { weight, delta };
}

interface ZoneTransform {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  basisRight: THREE.Vector3;
  basisUp: THREE.Vector3;
  basisForward: THREE.Vector3;
}

function computeZoneBasis(
  progressT: number,
  isMobile: boolean,
  distFromCam: number,
  rightOffset: number,
  upOffset: number,
  yawBias = 0
): ZoneTransform {
  const camP = cameraSpline.getPointAt(progressT);
  const lookP = lookAtSpline.getPointAt(progressT);

  if (isMobile) {
    camP.x *= 0.2;
    lookP.x *= 0.15;
    camP.z += camP.z >= 0 ? 1.2 : -1.2;
    const heroLift = Math.max(0, 1 - progressT * 4.5);
    lookP.y -= 0.22 + heroLift * 0.45;
  }

  const forward = lookP.clone().sub(camP).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  const position = camP
    .clone()
    .addScaledVector(forward, distFromCam)
    .addScaledVector(right, rightOffset)
    .addScaledVector(up, upOffset);

  const lookMatrix = new THREE.Matrix4().lookAt(camP, position, up);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(lookMatrix);
  if (yawBias !== 0) {
    const yawQ = new THREE.Quaternion().setFromAxisAngle(up, yawBias);
    quaternion.premultiply(yawQ);
  }

  return {
    position,
    quaternion,
    basisRight: right,
    basisUp: up,
    basisForward: forward,
  };
}

export interface SpatialSelectionState {
  aboutTab: AboutSpatialTab;
  skillsTab: SkillsSpatialTab;
  selectedSkillIndex: number;
  selectedTechIndex: number;
  selectedServiceIndex: number;
  projectFilter: ProjectFilterKey;
  selectedProjectIndex: number;
  selectedJourneyIndex: number;
  selectedContactId: string;
  istTime: string;
}

export interface SpatialWorldHandlers {
  onSelectSkillIndex: (idx: number) => void;
  onSelectProject: (project: ProjectItem, openModal?: boolean) => void;
  onSelectJourneyIndex: (idx: number) => void;
  onSelectContact: (social: SocialChannel) => void;
  onSelectAboutTab: (tab: AboutSpatialTab) => void;
}

interface SpatialInfoWorldProps {
  isMobile: boolean;
  selection: SpatialSelectionState;
  handlers: SpatialWorldHandlers;
}

function setCursorPointer(active: boolean): void {
  if (typeof document === 'undefined') return;
  document.body.style.cursor = active ? 'pointer' : '';
}

export const SpatialInfoWorld: React.FC<SpatialInfoWorldProps> = ({
  isMobile,
  selection,
  handlers,
}) => {
  const { viewport } = useThree();
  const aspect = viewport.aspect || 1;
  const compact = isMobile || aspect < 0.95;

  const zoneGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const zoneWeightsRef = useRef<number[]>([1, 0, 0, 0, 0, 0]);
  const smoothedProgress = useRef(worldMotion.progress);

  // Materials list per zone for smooth scroll-driven fade
  const zonePlateMats = useRef<Array<THREE.MeshBasicMaterial[]>>([[], [], [], [], [], []]);
  const zoneLineMats = useRef<Array<THREE.LineBasicMaterial[]>>([[], [], [], [], [], []]);
  const zoneChromeGroups = useRef<Array<THREE.Object3D[]>>([[], [], [], [], [], []]);

  // Individual animated sculpture refs
  const homeOrbRef = useRef<THREE.Mesh>(null);
  const skillNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const projectSculptureRefs = useRef<Array<THREE.Group | null>>([]);
  const projectCardRefs = useRef<Array<THREE.Group | null>>([]);
  const journeyNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const contactNodeRefs = useRef<Array<THREE.Group | null>>([]);
  const aboutBioRef = useRef<THREE.Group>(null);
  const aboutProfileRef = useRef<THREE.Group>(null);

  // Shared monochrome metallic chrome shader material (reused sparingly for sculptures)
  const accentChromeMat = useMemo(() => createLiquidChromeMaterial(0.08), []);
  const crispChromeMat = useMemo(() => createLiquidChromeMaterial(0.0), []);

  // Generate crisp CanvasTexture bundles for all 6 experiences
  const bundles = useMemo(() => {
    const home = createSpatialCanvas(960, 480);
    const aboutBio = createSpatialCanvas(840, 520);
    const aboutProfile = createSpatialCanvas(760, 500);
    const skillDetail = createSpatialCanvas(860, 500);
    const projectCards = PROJECTS.map(() => createSpatialCanvas(760, 440));
    const journeyStage = createSpatialCanvas(860, 420);
    const contactTotem = createSpatialCanvas(860, 450);
    const channelTags = SOCIAL_CHANNELS.map(() => createSpatialCanvas(320, 108));

    return {
      home,
      aboutBio,
      aboutProfile,
      skillDetail,
      projectCards,
      journeyStage,
      contactTotem,
      channelTags,
    };
  }, []);

  // Edge line geometries helper for delicate 3D framing around plates
  const plateFrameGeos = useMemo(() => {
    const makeFrame = (w: number, h: number) => new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h));
    return {
      home: makeFrame(2.55, 1.28),
      aboutBio: makeFrame(2.15, 1.33),
      aboutProfile: makeFrame(1.95, 1.28),
      skill: makeFrame(2.25, 1.31),
      project: makeFrame(1.95, 1.13),
      journey: makeFrame(2.25, 1.1),
      contact: makeFrame(2.25, 1.18),
      channel: makeFrame(0.86, 0.29),
    };
  }, []);

  // Journey curved 3D spine tube geometry
  const journeyCurveGeo = useMemo(() => {
    const pts = JOURNEY_STEPS.map((_, idx) => {
      const t = idx / (JOURNEY_STEPS.length - 1);
      return new THREE.Vector3(Math.sin(t * Math.PI * 1.4) * 0.42, -0.78 + t * 1.56, Math.cos(t * Math.PI) * 0.25);
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      tube: new THREE.TubeGeometry(curve, 48, 0.016, 10, false),
      points: pts,
    };
  }, []);

  // Skills orbital node 3D coordinates (5 vertices around an inclined spatial ring)
  const skillLocalCoords = useMemo(() => {
    return SKILL_NODES.map((_, idx) => {
      const angle = (idx / SKILL_NODES.length) * Math.PI * 2 - Math.PI / 2;
      return new THREE.Vector3(Math.cos(angle) * 0.78, Math.sin(angle) * 0.62, Math.sin(angle * 2) * 0.16);
    });
  }, []);

  // Skills connection lines geometry (updates smoothly when active skill changes)
  const skillConnLineGeo = useMemo(() => {
    const activeSkill = SKILL_NODES[selection.selectedSkillIndex] ?? SKILL_NODES[0];
    const fromIdx = selection.selectedSkillIndex;
    const fromPos = skillLocalCoords[fromIdx] ?? skillLocalCoords[0];
    const verts: number[] = [];

    activeSkill.connections.forEach((connId) => {
      const targetIdx = SKILL_NODES.findIndex((s) => s.id === connId);
      if (targetIdx >= 0 && skillLocalCoords[targetIdx]) {
        const toPos = skillLocalCoords[targetIdx];
        verts.push(fromPos.x, fromPos.y, fromPos.z, toPos.x, toPos.y, toPos.z);
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }, [selection.selectedSkillIndex, skillLocalCoords]);

  useEffect(() => {
    return () => {
      skillConnLineGeo.dispose();
    };
  }, [skillConnLineGeo]);

  // Draw static plates initially + refresh once web fonts finish loading
  useEffect(() => {
    const paintStatic = () => {
      drawHomeIdentityPlate(bundles.home);
      drawAboutBioPlate(bundles.aboutBio, selection.aboutTab === 'bio');
      drawAboutProfilePlate(bundles.aboutProfile, selection.aboutTab === 'profile');
      PROJECTS.forEach((p, idx) => {
        drawProjectPlate(bundles.projectCards[idx], p, idx === selection.selectedProjectIndex);
      });
    };

    paintStatic();
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) paintStatic();
      }).catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [bundles, selection.aboutTab, selection.selectedProjectIndex]);

  // Repaint Skills plate whenever selected Skill/Tech/Service changes
  useEffect(() => {
    const skill = SKILL_NODES[selection.selectedSkillIndex] ?? SKILL_NODES[0];
    const tech = TECH_NODES[selection.selectedTechIndex] ?? TECH_NODES[0];
    const service = SERVICES[selection.selectedServiceIndex] ?? SERVICES[0];
    drawSkillDetailPlate(bundles.skillDetail, skill, selection.skillsTab, tech, service);
  }, [
    bundles.skillDetail,
    selection.selectedSkillIndex,
    selection.selectedTechIndex,
    selection.selectedServiceIndex,
    selection.skillsTab,
  ]);

  // Repaint Journey plate whenever stage changes
  useEffect(() => {
    const idx = THREE.MathUtils.clamp(selection.selectedJourneyIndex, 0, JOURNEY_STEPS.length - 1);
    drawJourneyStagePlate(bundles.journeyStage, JOURNEY_STEPS[idx], idx);
  }, [bundles.journeyStage, selection.selectedJourneyIndex]);

  // Repaint Contact totem + 6 channel tags whenever selected contact or IST updates
  useEffect(() => {
    const social = getSocialById(selection.selectedContactId);
    drawContactTotemPlate(bundles.contactTotem, selection.istTime, social);
    SOCIAL_CHANNELS.forEach((ch, idx) => {
      drawChannelTagPlate(bundles.channelTags[idx], ch, ch.id === social.id);
    });
  }, [bundles.contactTotem, bundles.channelTags, selection.selectedContactId, selection.istTime]);

  // Dispose GPU geometries, textures & materials on unmount
  useEffect(() => {
    return () => {
      accentChromeMat.dispose();
      crispChromeMat.dispose();
      journeyCurveGeo.tube.dispose();
      Object.values(plateFrameGeos).forEach((g) => g.dispose());
      bundles.home.texture.dispose();
      bundles.aboutBio.texture.dispose();
      bundles.aboutProfile.texture.dispose();
      bundles.skillDetail.texture.dispose();
      bundles.projectCards.forEach((b) => b.texture.dispose());
      bundles.journeyStage.texture.dispose();
      bundles.contactTotem.texture.dispose();
      bundles.channelTags.forEach((b) => b.texture.dispose());
    };
  }, [accentChromeMat, crispChromeMat, journeyCurveGeo, plateFrameGeos, bundles]);

  // Precompute fixed spatial bases aligned cleanly along CameraRig stops
  const zoneBases = useMemo(() => {
    const narrowScale = compact
      ? THREE.MathUtils.clamp(aspect * 0.88, 0.46, 0.78)
      : THREE.MathUtils.clamp(aspect / 1.56, 0.76, 1.0);
    const dist = compact ? 4.45 : 4.55;
    const xMul = compact ? 0 : narrowScale;
    const yOff = compact ? -0.74 : 0.02;

    return [
      // 0: HOME — Left flank on desktop, lower space below elevated chrome planet on mobile
      {
        base: computeZoneBasis(0.02, isMobile, dist, -0.92 * xMul, compact ? -0.82 : -0.02, compact ? 0 : 0.14),
        scale: narrowScale,
      },
      // 1: ABOUT — Symmetrical left/right wings flanking the orbiting chrome core
      {
        base: computeZoneBasis(0.21, isMobile, dist, 0, yOff, 0),
        scale: narrowScale * 0.94,
      },
      // 2: SKILLS — Orbital constellation left + spec panel right cleanly inside desktop bounds
      {
        base: computeZoneBasis(0.40, isMobile, dist, 0, yOff, 0),
        scale: narrowScale * 0.94,
      },
      // 3: PROJECTS — Compact 2x2 architectural arc in the chrome ring corridor
      {
        base: computeZoneBasis(0.60, isMobile, compact ? 4.35 : 4.75, 0, compact ? -0.66 : 0.04, 0),
        scale: narrowScale * 0.95,
      },
      // 4: JOURNEY — Chrome spiral spine left + milestone stage detail right
      {
        base: computeZoneBasis(0.80, isMobile, dist, 0, yOff, 0),
        scale: narrowScale * 0.94,
      },
      // 5: CONTACT — Serene outreach totem & orbiting 6 channel halo
      {
        base: computeZoneBasis(0.98, isMobile, dist, 0, compact ? -0.74 : 0.0, 0),
        scale: narrowScale * 0.96,
      },
    ];
  }, [aspect, compact, isMobile]);

  // Materials map cleanly created once
  const materials = useMemo(() => {
    const mkPlateMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
    const mkLineMat = (color: string, baseOpacity = 0.45) => {
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 });
      m.userData.baseOpacity = baseOpacity;
      return m;
    };

    const m = {
      home: mkPlateMat(bundles.home.texture),
      aboutBio: mkPlateMat(bundles.aboutBio.texture),
      aboutProfile: mkPlateMat(bundles.aboutProfile.texture),
      skillDetail: mkPlateMat(bundles.skillDetail.texture),
      projects: bundles.projectCards.map((b) => mkPlateMat(b.texture)),
      journeyStage: mkPlateMat(bundles.journeyStage.texture),
      contactTotem: mkPlateMat(bundles.contactTotem.texture),
      channelTags: bundles.channelTags.map((b) => mkPlateMat(b.texture)),
      lines: [
        mkLineMat('#ffffff', 0.35),
        mkLineMat('#9bb4ff', 0.4),
        mkLineMat('#9bb4ff', 0.5),
        mkLineMat('#d4d4d8', 0.35),
        mkLineMat('#9bb4ff', 0.42),
        mkLineMat('#9bb4ff', 0.4),
      ],
    };

    zonePlateMats.current = [
      [m.home],
      [m.aboutBio, m.aboutProfile],
      [m.skillDetail],
      m.projects,
      [m.journeyStage],
      [m.contactTotem, ...m.channelTags],
    ];
    zoneLineMats.current = m.lines.map((line) => [line]);

    return m;
  }, [bundles]);

  useEffect(() => {
    return () => {
      materials.home.dispose();
      materials.aboutBio.dispose();
      materials.aboutProfile.dispose();
      materials.skillDetail.dispose();
      materials.projects.forEach((m) => m.dispose());
      materials.journeyStage.dispose();
      materials.contactTotem.dispose();
      materials.channelTags.forEach((m) => m.dispose());
      materials.lines.forEach((m) => m.dispose());
    };
  }, [materials]);

  // Smooth frame-synchronized scroll morph transitions (zero React re-renders!)
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = THREE.MathUtils.damp(smoothedProgress.current, THREE.MathUtils.clamp(worldMotion.progress, 0, 1), 6.2, dt);
    smoothedProgress.current = p;

    // Drive shared liquid chrome shader uniforms on miniature information sculptures
    accentChromeMat.uniforms.uTime.value = t;
    accentChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;
    accentChromeMat.uniforms.uPointer.value.set(worldMotion.pointerX, worldMotion.pointerY);
    crispChromeMat.uniforms.uTime.value = t;
    crispChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;

    const enteredScale = worldMotion.entered ? 1 : 0.88;

    zoneGroupRefs.current.forEach((group, idx) => {
      if (!group) return;
      const { base, scale } = zoneBases[idx];
      const { weight, delta: signedDelta } = getZoneWeightAndDelta(p, idx);

      if (weight <= 0.005 || !worldMotion.entered) {
        zoneWeightsRef.current[idx] = 0;
        group.visible = false;
        return;
      }
      zoneWeightsRef.current[idx] = weight;
      group.visible = true;

      // Morph offset: approaching enters smoothly from deeper Z & subtle below; departing rises & separates
      const depthShift = signedDelta * 0.85;
      const vertShift = -Math.abs(signedDelta) * 0.28;
      const pointerSlideX = compact ? 0 : worldMotion.pointerX * 0.08;
      const pointerSlideY = compact ? 0 : worldMotion.pointerY * 0.05;

      group.position
        .copy(base.position)
        .addScaledVector(base.basisForward, depthShift)
        .addScaledVector(base.basisUp, vertShift + pointerSlideY + Math.sin(t * 0.8 + idx) * 0.022)
        .addScaledVector(base.basisRight, pointerSlideX);

      group.quaternion.copy(base.quaternion);
      const morphYaw = signedDelta * -0.22;
      group.rotateY(morphYaw);

      const activeScale = scale * enteredScale * (0.78 + weight * 0.22);
      group.scale.setScalar(activeScale);

      // Smooth fade on typographic plates & metallic edge frames
      const plates = zonePlateMats.current[idx] ?? [];
      for (const pm of plates) {
        pm.opacity = weight * 0.96;
      }
      const lines = zoneLineMats.current[idx] ?? [];
      for (const lm of lines) {
        const baseOp = (lm.userData.baseOpacity as number | undefined) ?? 0.4;
        lm.opacity = weight * baseOp;
      }
      const chromeObjs = zoneChromeGroups.current[idx] ?? [];
      for (const ch of chromeObjs) {
        ch.scale.setScalar(weight);
      }
    });

    // Subtle micro-animations inside currently visible zones
    if (homeOrbRef.current && zoneGroupRefs.current[0]?.visible) {
      homeOrbRef.current.rotation.y = t * 0.35;
      homeOrbRef.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    }

    if (aboutBioRef.current && aboutProfileRef.current && zoneGroupRefs.current[1]?.visible) {
      const bioFocus = worldMotion.aboutTab === 'bio' ? 0.16 : worldMotion.aboutTab === 'profile' ? -0.14 : 0;
      const profFocus = worldMotion.aboutTab === 'profile' ? 0.24 : -0.06;
      aboutBioRef.current.position.z = THREE.MathUtils.damp(aboutBioRef.current.position.z, bioFocus, 6, dt);
      aboutProfileRef.current.position.z = THREE.MathUtils.damp(aboutProfileRef.current.position.z, profFocus, 6, dt);
    }

    if (zoneGroupRefs.current[2]?.visible) {
      skillNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const selected = idx === worldMotion.selectedSkillIndex;
        const targetS = selected ? 1.38 : 0.88;
        const s = THREE.MathUtils.damp(node.scale.x, targetS, 7, dt);
        node.scale.setScalar(s);
        node.rotation.y += dt * (selected ? 0.85 : 0.32);
        node.rotation.x += dt * 0.2;
      });
    }

    if (zoneGroupRefs.current[3]?.visible) {
      const activeIdx = worldMotion.selectedProjectIndex;
      const zWeight = zoneWeightsRef.current[3] ?? 1;
      PROJECTS.forEach((proj, idx) => {
        const card = projectCardRefs.current[idx];
        const sculpt = projectSculptureRefs.current[idx];
        const matchesFilter = worldMotion.projectFilter === 'all' || proj.group === worldMotion.projectFilter;
        const isFocus = idx === activeIdx;

        if (card) {
          const col = idx % 2 === 0 ? -1 : 1;
          const row = idx < 2 ? 1 : -1;
          const targetX = compact ? (idx - activeIdx) * 2.25 : col * 1.16;
          const targetY = compact ? (isFocus ? -0.04 : -0.26) : row * 0.64;
          const targetZ = isFocus ? 0.3 : -0.16;
          const targetS = !matchesFilter ? 0.55 : isFocus ? 1.04 : 0.88;
          card.position.x = THREE.MathUtils.damp(card.position.x, targetX, 6.5, dt);
          card.position.y = THREE.MathUtils.damp(card.position.y, targetY, 6.5, dt);
          card.position.z = THREE.MathUtils.damp(card.position.z, targetZ, 6, dt);
          const curS = THREE.MathUtils.damp(card.scale.x, targetS, 6, dt);
          card.scale.setScalar(curS);
          const mat = materials.projects[idx];
          if (mat) {
            const filterFade = matchesFilter ? 0.96 : 0.2;
            mat.opacity = zWeight * filterFade;
          }
        }
        if (sculpt) {
          sculpt.rotation.y += dt * (isFocus ? 0.72 : 0.32);
          sculpt.rotation.x = Math.sin(t * 0.6 + idx) * 0.16;
        }
      });
    }

    if (zoneGroupRefs.current[4]?.visible) {
      journeyNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const isCurrent = idx === worldMotion.selectedJourneyIndex;
        const targetS = isCurrent ? 1.45 : 0.9;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetS, 7, dt));
        node.rotation.y += dt * (isCurrent ? 0.9 : 0.3);
      });
    }

    if (zoneGroupRefs.current[5]?.visible) {
      contactNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const ch = SOCIAL_CHANNELS[idx];
        const angle = ch.angle + t * 0.14;
        const radius = compact ? 1.15 : 1.38;
        const nx = Math.cos(angle) * radius;
        const ny = Math.sin(angle) * (compact ? 0.42 : 0.54) + 0.82;
        const nz = Math.sin(angle) * 0.28;
        node.position.set(nx, ny, nz);
      });
    }
  });

  return (
    <group>
      {/* ============================================================
          01 HOME — Monumental Identity Plate & Flanking Chrome Beacon
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[0] = el;
        }}
      >
        <mesh material={materials.home}>
          <planeGeometry args={[2.55, 1.28]} />
        </mesh>
        <lineSegments geometry={plateFrameGeos.home} material={materials.lines[0]} position={[0, 0, 0.01]} />

        {/* Orbital Liquid Chrome Accent Monolith */}
        <group
          ref={(el) => {
            if (el) zoneChromeGroups.current[0] = [el];
          }}
          position={[compact ? 0.96 : 1.36, compact ? 0.78 : 0.48, -0.18]}
        >
          <mesh ref={homeOrbRef} material={accentChromeMat}>
            <octahedronGeometry args={[0.16, 1]} />
          </mesh>
          <mesh material={crispChromeMat} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.25, 0.014, 12, 42]} />
          </mesh>
        </group>
      </group>

      {/* ============================================================
          02 ABOUT — Dual Layered Spatial Narrative & Profile Matrix
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[1] = el;
        }}
      >
        {/* Bio Narrative Plane */}
        <group
          ref={aboutBioRef}
          position={[compact ? 0 : -1.36, compact ? 0.44 : 0.08, 0]}
          rotation={[0, compact ? 0 : 0.16, 0]}
          onClick={(e) => {
            e.stopPropagation();
            handlers.onSelectAboutTab('bio');
          }}
          onPointerOver={() => setCursorPointer(true)}
          onPointerOut={() => setCursorPointer(false)}
        >
          <mesh material={materials.aboutBio}>
            <planeGeometry args={[2.15, 1.33]} />
          </mesh>
          <lineSegments geometry={plateFrameGeos.aboutBio} material={materials.lines[1]} position={[0, 0, 0.01]} />
        </group>

        {/* Quick Profile Matrix Plane */}
        <group
          ref={aboutProfileRef}
          position={[compact ? 0 : 1.38, compact ? -0.92 : -0.06, compact ? 0.05 : -0.14]}
          rotation={[0, compact ? 0 : -0.16, 0]}
          onClick={(e) => {
            e.stopPropagation();
            handlers.onSelectAboutTab('profile');
          }}
          onPointerOver={() => setCursorPointer(true)}
          onPointerOut={() => setCursorPointer(false)}
        >
          <mesh material={materials.aboutProfile}>
            <planeGeometry args={[1.95, 1.28]} />
          </mesh>
          <lineSegments geometry={plateFrameGeos.aboutProfile} material={materials.lines[1]} position={[0, 0, 0.01]} />
        </group>
      </group>

      {/* ============================================================
          03 SKILLS — Interactive 3D Orbital Constellation + Spec Plate
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[2] = el;
        }}
      >
        {/* Left/Upper 3D Orbital Skill Constellation */}
        <group position={[compact ? 0 : -1.16, compact ? 0.72 : 0.02, 0.1]}>
          <lineSegments geometry={skillConnLineGeo} material={materials.lines[2]} />
          <mesh material={crispChromeMat} rotation={[0.18, 0.12, 0]}>
            <torusGeometry args={[0.82, 0.012, 10, 56]} />
          </mesh>

          {SKILL_NODES.map((skill, idx) => {
            const pos = skillLocalCoords[idx];
            return (
              <mesh
                key={skill.id}
                ref={(el) => {
                  skillNodeRefs.current[idx] = el;
                }}
                position={[pos.x, pos.y, pos.z]}
                material={accentChromeMat}
                onClick={(e) => {
                  e.stopPropagation();
                  handlers.onSelectSkillIndex(idx);
                }}
                onPointerOver={() => setCursorPointer(true)}
                onPointerOut={() => setCursorPointer(false)}
              >
                {skill.shape === 'helix' && <torusKnotGeometry args={[0.12, 0.036, 48, 12]} />}
                {skill.shape === 'prism' && <octahedronGeometry args={[0.16, 0]} />}
                {skill.shape === 'layers' && <boxGeometry args={[0.2, 0.2, 0.2]} />}
                {skill.shape === 'gyro' && <torusGeometry args={[0.13, 0.038, 14, 36]} />}
                {skill.shape === 'hex' && <cylinderGeometry args={[0.14, 0.14, 0.2, 6]} />}
              </mesh>
            );
          })}
        </group>

        {/* Right/Lower Spatial Detail Plate */}
        <group position={[compact ? 0 : 1.04, compact ? -0.68 : 0.0, -0.06]}>
          <mesh material={materials.skillDetail}>
            <planeGeometry args={[2.25, 1.31]} />
          </mesh>
          <lineSegments geometry={plateFrameGeos.skill} material={materials.lines[2]} position={[0, 0, 0.01]} />
        </group>
      </group>

      {/* ============================================================
          04 PROJECTS — Spatial Project Monoliths Along Fly-Through Corridor
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[3] = el;
        }}
      >
        {PROJECTS.map((project, idx) => {
          const isFocus = idx === selection.selectedProjectIndex;
          const col = idx % 2 === 0 ? -1 : 1;
          const row = idx < 2 ? 1 : -1;
          const desktopX = col * 1.16;
          const desktopY = row * 0.64;
          const mobileX = (idx - selection.selectedProjectIndex) * 2.25;
          const cardX = compact ? mobileX : desktopX;
          const cardY = compact ? (isFocus ? -0.04 : -0.26) : desktopY;

          return (
            <group
              key={project.id}
              ref={(el) => {
                projectCardRefs.current[idx] = el;
              }}
              position={[cardX, cardY, isFocus ? 0.3 : -0.16]}
              rotation={[0, compact ? 0 : -col * 0.12, 0]}
              onClick={(e) => {
                e.stopPropagation();
                handlers.onSelectProject(project, isFocus);
              }}
              onPointerOver={() => setCursorPointer(true)}
              onPointerOut={() => setCursorPointer(false)}
            >
              <mesh material={materials.projects[idx]}>
                <planeGeometry args={[1.95, 1.13]} />
              </mesh>
              <lineSegments geometry={plateFrameGeos.project} material={materials.lines[3]} position={[0, 0, 0.01]} />

              {/* Matching 3D Chrome Mini-Sculpture floating above corner */}
              <group
                ref={(el) => {
                  projectSculptureRefs.current[idx] = el;
                }}
                position={[0.78, 0.56, 0.16]}
              >
                <mesh material={accentChromeMat} scale={0.18}>
                  {project.sculpture === 'pocket-cubes' && <boxGeometry args={[1.2, 1.2, 1.2]} />}
                  {project.sculpture === 'cyber-shield' && <octahedronGeometry args={[1.1, 0]} />}
                  {project.sculpture === 'spatial-frame' && <torusGeometry args={[0.85, 0.24, 14, 36]} />}
                  {project.sculpture === 'store-towers' && <cylinderGeometry args={[0.75, 0.92, 1.4, 16]} />}
                  {(project.sculpture === 'bot-core' || project.sculpture === 'builder-forge') && (
                    <sphereGeometry args={[1.0, 24, 18]} />
                  )}
                </mesh>
              </group>
            </group>
          );
        })}
      </group>

      {/* ============================================================
          05 JOURNEY — Ascending 3D Chrome Spiral Spine + Stage Detail Plate
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[4] = el;
        }}
      >
        {/* Ascending Spiral Timeline Spine + 6 Clickable Milestone Nodes */}
        <group position={[compact ? 0 : -1.25, compact ? 0.64 : 0.0, 0.1]}>
          <mesh geometry={journeyCurveGeo.tube} material={crispChromeMat} />
          {JOURNEY_STEPS.map((step, idx) => {
            const pt = journeyCurveGeo.points[idx];
            return (
              <mesh
                key={step.id}
                ref={(el) => {
                  journeyNodeRefs.current[idx] = el;
                }}
                position={[pt.x, pt.y, pt.z]}
                material={accentChromeMat}
                onClick={(e) => {
                  e.stopPropagation();
                  handlers.onSelectJourneyIndex(idx);
                }}
                onPointerOver={() => setCursorPointer(true)}
                onPointerOut={() => setCursorPointer(false)}
              >
                <octahedronGeometry args={[0.11, 1]} />
              </mesh>
            );
          })}
        </group>

        {/* Active Milestone 3D Detail Plate */}
        <group position={[compact ? 0 : 0.86, compact ? -0.68 : 0.0, -0.08]}>
          <mesh material={materials.journeyStage}>
            <planeGeometry args={[2.25, 1.1]} />
          </mesh>
          <lineSegments geometry={plateFrameGeos.journey} material={materials.lines[4]} position={[0, 0, 0.01]} />
        </group>
      </group>

      {/* ============================================================
          06 CONTACT — Spatial Outreach Totem + Orbiting 6 Channel Nodes
         ============================================================ */}
      <group
        ref={(el) => {
          zoneGroupRefs.current[5] = el;
        }}
      >
        <group position={[0, compact ? -0.35 : -0.18, 0]}>
          <mesh material={materials.contactTotem}>
            <planeGeometry args={[2.25, 1.18]} />
          </mesh>
          <lineSegments geometry={plateFrameGeos.contact} material={materials.lines[5]} position={[0, 0, 0.01]} />
        </group>

        {/* Orbiting 6 Channel Nodes along chrome equator ring */}
        <mesh material={crispChromeMat} position={[0, 0.82, 0]} rotation={[Math.PI * 0.44, 0, 0]}>
          <torusGeometry args={[compact ? 1.15 : 1.38, 0.012, 10, 56]} />
        </mesh>

        {SOCIAL_CHANNELS.map((social, idx) => (
          <group
            key={social.id}
            ref={(el) => {
              contactNodeRefs.current[idx] = el;
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlers.onSelectContact(social);
            }}
            onPointerOver={() => setCursorPointer(true)}
            onPointerOut={() => setCursorPointer(false)}
          >
            <mesh material={materials.channelTags[idx]}>
              <planeGeometry args={[0.86, 0.29]} />
            </mesh>
            <lineSegments geometry={plateFrameGeos.channel} material={materials.lines[5]} position={[0, 0, 0.01]} />
          </group>
        ))}
      </group>
    </group>
  );
};
