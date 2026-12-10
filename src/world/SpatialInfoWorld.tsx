import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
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
  drawAboutUnifiedPlate,
  drawChannelTagPlate,
  drawContactTotemPlate,
  drawHomeIdentityPlate,
  drawJourneyStagePlate,
  drawProjectPlate,
  drawSkillDetailPlate,
  getSocialById,
} from './spatialTextCanvas';
import {
  AboutZoneTypography,
  CARD_H,
  CARD_W,
  ChannelBadgeTypography,
  ContactZoneTypography,
  FONT_PATHS,
  HomeZoneTypography,
  JourneyZoneTypography,
  ProjectsZoneTypography,
  SkillsZoneTypography,
  type RegisterZoneTextFn,
  type TextEntry,
  type TroikaTextMesh,
} from './SpatialZoneTypography';

const ZONE_CENTERS = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
const ZONE_HALF_SPANS = [0.19, 0.19, 0.19, 0.19, 0.19, 0.19];

interface ZoneChoreographyProfile {
  arcX: number;
  arcY: number;
  extraZ: number;
  enterRot: [number, number, number];
  exitRot: [number, number, number];
}

// Per-section signature 3D entrance & exit choreography (smoothly reversible on scroll-up)
const ZONE_CHOREOGRAPHY: ZoneChoreographyProfile[] = [
  // 01 Home: Helical rise & chrome crown unfold
  { arcX: 0.0, arcY: -0.16, extraZ: 0.0, enterRot: [0.22, -0.44, 0.08], exitRot: [-0.24, 0.36, -0.06] },
  // 02 About: Architectural pitch-hinge turn from right chrome lobe
  { arcX: 0.24, arcY: -0.1, extraZ: -0.25, enterRot: [-0.68, 0.26, 0.04], exitRot: [0.52, -0.34, -0.04] },
  // 03 Skills: Wide horizontal fan-arc sweep with constellation roll
  { arcX: -0.3, arcY: 0.08, extraZ: -0.35, enterRot: [0.14, 0.66, -0.2], exitRot: [-0.16, -0.56, 0.16] },
  // 04 Projects: Deep portal Z-launch out of parted chrome rings
  { arcX: 0.1, arcY: 0.16, extraZ: -1.35, enterRot: [0.42, -0.48, 0.14], exitRot: [-0.36, 0.42, -0.12] },
  // 05 Journey: Diagonal staircase ascension up toward center stage
  { arcX: -0.24, arcY: -0.32, extraZ: -0.45, enterRot: [0.26, 0.38, -0.12], exitRot: [-0.26, -0.32, 0.1] },
  // 06 Contact: Serene zenith Saturn-crown descent from upper space
  { arcX: 0.0, arcY: 0.36, extraZ: -0.4, enterRot: [-0.34, 0.18, 0.0], exitRot: [0.24, -0.22, 0.0] },
];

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
  onCopyEmail: () => void;
}

interface SpatialInfoWorldProps {
  isMobile: boolean;
  textureWidth: number;
  textureHeight: number;
  selection: SpatialSelectionState;
  handlers: SpatialWorldHandlers;
}

function setCursorPointer(active: boolean): void {
  if (typeof document === 'undefined') return;
  document.body.style.cursor = active ? 'pointer' : '';
}

function buildCornerBracketGeometry(w: number, h: number, arm = 0.16): THREE.BufferGeometry {
  const hw = w / 2 + 0.03;
  const hh = h / 2 + 0.03;
  const pts = [
    -hw, hh - arm, 0, -hw, hh, 0, -hw, hh, 0, -hw + arm, hh, 0,
    hw - arm, -hh, 0, hw, -hh, 0, hw, -hh, 0, hw, -hh + arm, 0,
    hw - arm * 1.4, hh, 0, hw, hh - arm * 1.4, 0,
    -hw, -hh + arm * 1.4, 0, -hw + arm * 1.4, -hh, 0,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function buildBackBlueprintGeometry(w: number, h: number): THREE.BufferGeometry {
  const hw = w / 2 - 0.04;
  const hh = h / 2 - 0.04;
  const pts = [
    -hw, hh, 0, hw, hh, 0,
    hw, hh, 0, hw, -hh, 0,
    hw, -hh, 0, -hw, -hh, 0,
    -hw, -hh, 0, -hw, hh, 0,
    -hw * 0.72, -hh, 0, -hw * 0.72, hh, 0,
    -hw, 0, 0, hw, 0, 0,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

/**
 * Spatial 3D Information Presentation:
 * Combines pure high-res architectural obsidian slabs with true multi-depth
 * GPU SDF vector typography (`troika-three-text`), extruded metallic bezel bars,
 * traveling optical tether photons emitted directly from rotating chrome lobes,
 * and clickable 3D zone sculptures.
 */
export const SpatialInfoWorld: React.FC<SpatialInfoWorldProps> = ({
  isMobile,
  textureWidth,
  textureHeight,
  selection,
  handlers,
}) => {
  const { camera, viewport, gl } = useThree();
  const maxAnisotropy = useMemo(() => Math.min(16, gl.capabilities.getMaxAnisotropy()), [gl]);

  const stageRootRef = useRef<THREE.Group>(null);
  const zoneGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const zoneWeightsRef = useRef<number[]>([1, 0, 0, 0, 0, 0]);
  const smoothedProgress = useRef(worldMotion.progress);
  const smoothedEntry = useRef(worldMotion.entered ? 1 : 0.45);
  const smoothedVelRef = useRef(0);
  const selectionPulseRef = useRef(0);
  const aboutFlipPulseRef = useRef(0);
  const projectSwapPulseRef = useRef(0);
  const hasMountedRef = useRef(false);
  const contactHoveredIdxRef = useRef<number | null>(null);
  const orbitSpeedRef = useRef(0.24);
  const contactOrbitPhaseRef = useRef(0);
  const tapOriginRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const tapDedupeRef = useRef<Map<string, number>>(new Map());

  // Per-zone material, layer & SDF text maps (mutated cleanly in useFrame without React renders)
  const zonePlateMats = useRef<Array<THREE.MeshBasicMaterial[]>>([[], [], [], [], [], []]);
  const zoneLineMats = useRef<Array<THREE.LineBasicMaterial[]>>([[], [], [], [], [], []]);
  const zoneTextMaps = useRef<Array<Map<string, TextEntry>>>([
    new Map(),
    new Map(),
    new Map(),
    new Map(),
    new Map(),
    new Map(),
  ]);
  const textRefCallbacks = useRef<Map<string, (el: unknown) => void>>(new Map());

  const frontLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const heroLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const midLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const backLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const tetherRefs = useRef<Array<THREE.Line | null>>([]);
  const lobeBeaconRefs = useRef<Array<THREE.Mesh | null>>([]);
  const tetherBeadRefs = useRef<Array<THREE.Mesh | null>>([]);
  const railGroupRef = useRef<THREE.Group>(null);
  const trackDotRef = useRef<THREE.Mesh>(null);

  // Zone sculpture refs
  const homeOrbRef = useRef<THREE.Mesh>(null);
  const homeRingBRef = useRef<THREE.Mesh>(null);
  const homeMoonRef = useRef<THREE.Mesh>(null);
  const aboutTwinRef = useRef<THREE.Group>(null);
  const skillNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const skillHaloRingRef = useRef<THREE.Mesh>(null);
  const projectSculptRef = useRef<THREE.Mesh>(null);
  const projectGyroRef = useRef<THREE.Mesh>(null);
  const journeyNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const journeyActiveHaloRef = useRef<THREE.Mesh>(null);
  const contactRingGroupRef = useRef<THREE.Group>(null);
  const contactNodeRefs = useRef<Array<THREE.Group | null>>([]);

  // Reusable zero-GC scratch math objects
  const scratchForward = useMemo(() => new THREE.Vector3(), []);
  const scratchAnchor = useMemo(() => new THREE.Vector3(), []);
  const scratchInvCamQuat = useMemo(() => new THREE.Quaternion(), []);
  const scratchLobeLocal = useMemo(() => new THREE.Vector3(), []);
  const scratchCoreLocal = useMemo(() => new THREE.Vector3(), []);

  // Chrome & crisp SDF base material shared across zones
  const accentChromeMat = useMemo(() => createLiquidChromeMaterial(0.08), []);
  const crispChromeMat = useMemo(() => createLiquidChromeMaterial(0.0), []);
  const sdfBaseMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        fog: false,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );
  const hitProxyMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Touch-tolerant tap helper so mobile finger jitter (<=18px) never drops 3D link taps
  // while deduplicating pointerup + click to fire strictly once per tap.
  const makeTapHandlers = useCallback(
    (zoneIdx: number, key: string, action: () => void, hoverSocialIdx?: number) => ({
      onPointerDown: (e: { stopPropagation: () => void; clientX?: number; clientY?: number }) => {
        if (zoneWeightsRef.current[zoneIdx] < 0.35) return;
        e.stopPropagation();
        if (hoverSocialIdx !== undefined) contactHoveredIdxRef.current = hoverSocialIdx;
        tapOriginRef.current.set(key, { x: e.clientX ?? 0, y: e.clientY ?? 0 });
      },
      onPointerUp: (e: { stopPropagation: () => void; clientX?: number; clientY?: number }) => {
        if (zoneWeightsRef.current[zoneIdx] < 0.35) return;
        e.stopPropagation();
        const origin = tapOriginRef.current.get(key);
        tapOriginRef.current.delete(key);
        if (origin) {
          const dx = (e.clientX ?? origin.x) - origin.x;
          const dy = (e.clientY ?? origin.y) - origin.y;
          if (Math.hypot(dx, dy) > 18) return;
        }
        tapDedupeRef.current.set(key, performance.now());
        action();
      },
      onClick: (e: { stopPropagation: () => void }) => {
        if (zoneWeightsRef.current[zoneIdx] < 0.35) return;
        e.stopPropagation();
        const last = tapDedupeRef.current.get(key) ?? 0;
        if (performance.now() - last < 360) return;
        tapDedupeRef.current.set(key, performance.now());
        action();
      },
      onPointerOver: (e: { stopPropagation: () => void }) => {
        if (zoneWeightsRef.current[zoneIdx] < 0.35) return;
        e.stopPropagation();
        if (hoverSocialIdx !== undefined) contactHoveredIdxRef.current = hoverSocialIdx;
        setCursorPointer(true);
      },
      onPointerOut: () => {
        if (hoverSocialIdx !== undefined && contactHoveredIdxRef.current === hoverSocialIdx) {
          contactHoveredIdxRef.current = null;
        }
        setCursorPointer(false);
      },
    }),
    []
  );

  // Cached stable callback ref factory so React never re-detaches refs unnecessarily
  const registerText = useCallback<RegisterZoneTextFn>(
    (zoneIdx, key, baseFill = 0.96, baseOutline = 0) => {
      const cacheKey = `${zoneIdx}:${key}:${baseFill}:${baseOutline}`;
      const existing = textRefCallbacks.current.get(cacheKey);
      if (existing) return existing;

      const cb = (el: unknown) => {
        const map = zoneTextMaps.current[zoneIdx];
        if (!map) return;
        if (!el) {
          map.delete(key);
          return;
        }
        const mesh = el as TroikaTextMesh;
        mesh.renderOrder = 12;
        map.set(key, { mesh, baseFill, baseOutline });
      };
      textRefCallbacks.current.set(cacheKey, cb);
      return cb;
    },
    []
  );

  // High-res chassis CanvasTexture bundles (backdrop shapes & diagrams only; text uses GPU SDF!)
  const bundles = useMemo(() => {
    const home = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const about = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const skillDetail = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const projectHero = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const journeyStage = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const contactTotem = createSpatialCanvas(textureWidth, textureHeight, maxAnisotropy);
    const channelTags = SOCIAL_CHANNELS.map(() => createSpatialCanvas(512, 172, maxAnisotropy));

    return {
      home,
      about,
      skillDetail,
      projectHero,
      journeyStage,
      contactTotem,
      channelTags,
    };
  }, [maxAnisotropy, textureHeight, textureWidth]);

  // 3-layer geometric frames, extruded chrome bezel bars & track geometries
  const geos = useMemo(() => {
    return {
      cardPlane: new THREE.PlaneGeometry(CARD_W, CARD_H),
      channelPlane: new THREE.PlaneGeometry(0.66, 0.22),
      channelHitPlane: new THREE.PlaneGeometry(0.86, 0.34),
      frontBrackets: buildCornerBracketGeometry(CARD_W, CARD_H),
      backBlueprint: buildBackBlueprintGeometry(CARD_W, CARD_H),
      channelFrame: new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.66, 0.22)),
      chromeSpineBar: new THREE.BoxGeometry(0.016, CARD_H * 0.78, 0.022),
      chromeHeaderBar: new THREE.BoxGeometry(0.32, 0.014, 0.022),
    };
  }, []);

  // Journey curved 3D spiral spline geometry
  const journeyCurveGeo = useMemo(() => {
    const pts = JOURNEY_STEPS.map((_, idx) => {
      const t = idx / (JOURNEY_STEPS.length - 1);
      return new THREE.Vector3(Math.sin(t * Math.PI * 1.4) * 0.24, -0.54 + t * 1.08, Math.cos(t * Math.PI) * 0.14);
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      tube: new THREE.TubeGeometry(curve, 44, 0.014, 10, false),
      points: pts,
    };
  }, []);

  // Skills 5-node 3D orbital coordinates
  const skillLocalCoords = useMemo(() => {
    return SKILL_NODES.map((_, idx) => {
      const angle = (idx / SKILL_NODES.length) * Math.PI * 2 - Math.PI / 2;
      return new THREE.Vector3(Math.cos(angle) * 0.48, Math.sin(angle) * 0.42, Math.sin(angle * 2) * 0.12);
    });
  }, []);

  const skillConnLineGeo = useMemo(() => {
    const activeSkill = SKILL_NODES[selection.selectedSkillIndex] ?? SKILL_NODES[0];
    const fromPos = skillLocalCoords[selection.selectedSkillIndex] ?? skillLocalCoords[0];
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

  const railLineGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.85, 0, 0, -0.85, 0], 3));
    return geo;
  }, []);

  const tetherGeos = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map(() => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
        return g;
      }),
    []
  );

  const lobeBeaconGeo = useMemo(() => new THREE.OctahedronGeometry(0.052, 0), []);
  const tetherBeadGeo = useMemo(() => new THREE.OctahedronGeometry(0.032, 0), []);

  useEffect(() => () => skillConnLineGeo.dispose(), [skillConnLineGeo]);

  // Repaint chassis plates cleanly when selection changes
  useEffect(() => {
    drawHomeIdentityPlate(bundles.home);
  }, [bundles.home]);

  useEffect(() => {
    selectionPulseRef.current = 1;
  }, [
    selection.aboutTab,
    selection.skillsTab,
    selection.selectedSkillIndex,
    selection.selectedTechIndex,
    selection.selectedServiceIndex,
    selection.selectedProjectIndex,
    selection.selectedJourneyIndex,
    selection.projectFilter,
  ]);

  useEffect(() => {
    const tab = selection.aboutTab === 'profile' ? 'profile' : 'bio';
    drawAboutUnifiedPlate(bundles.about, tab);
    if (hasMountedRef.current) {
      aboutFlipPulseRef.current = 1;
    }
  }, [bundles.about, selection.aboutTab]);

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

  useEffect(() => {
    const proj = PROJECTS[selection.selectedProjectIndex] ?? PROJECTS[0];
    drawProjectPlate(bundles.projectHero, proj, true);
    if (hasMountedRef.current) {
      projectSwapPulseRef.current = 1;
    }
    hasMountedRef.current = true;
  }, [bundles.projectHero, selection.selectedProjectIndex]);

  useEffect(() => {
    const idx = THREE.MathUtils.clamp(selection.selectedJourneyIndex, 0, JOURNEY_STEPS.length - 1);
    drawJourneyStagePlate(bundles.journeyStage, JOURNEY_STEPS[idx], idx);
  }, [bundles.journeyStage, selection.selectedJourneyIndex]);

  useEffect(() => {
    const social = getSocialById(selection.selectedContactId);
    drawContactTotemPlate(bundles.contactTotem, selection.istTime, social);
    SOCIAL_CHANNELS.forEach((ch, idx) => {
      drawChannelTagPlate(bundles.channelTags[idx], ch, ch.id === social.id);
    });
  }, [bundles.contactTotem, bundles.channelTags, selection.selectedContactId, selection.istTime]);

  useEffect(() => {
    return () => {
      accentChromeMat.dispose();
      crispChromeMat.dispose();
      sdfBaseMat.dispose();
      hitProxyMat.dispose();
      journeyCurveGeo.tube.dispose();
      railLineGeo.dispose();
      lobeBeaconGeo.dispose();
      tetherBeadGeo.dispose();
      tetherGeos.forEach((g) => g.dispose());
      Object.values(geos).forEach((g) => g.dispose());
      bundles.home.texture.dispose();
      bundles.about.texture.dispose();
      bundles.skillDetail.texture.dispose();
      bundles.projectHero.texture.dispose();
      bundles.journeyStage.texture.dispose();
      bundles.contactTotem.texture.dispose();
      bundles.channelTags.forEach((b) => b.texture.dispose());
    };
  }, [
    accentChromeMat,
    crispChromeMat,
    sdfBaseMat,
    hitProxyMat,
    journeyCurveGeo,
    railLineGeo,
    lobeBeaconGeo,
    tetherBeadGeo,
    tetherGeos,
    geos,
    bundles,
  ]);

  // Materials setup with fog: false so cards remain ultra-crisp at any camera depth
  const materials = useMemo(() => {
    const mkPlateMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      });
    const mkLineMat = (color: string, baseOpacity = 0.5) => {
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, fog: false });
      m.userData.baseOpacity = baseOpacity;
      return m;
    };

    const m = {
      home: mkPlateMat(bundles.home.texture),
      about: mkPlateMat(bundles.about.texture),
      skillDetail: mkPlateMat(bundles.skillDetail.texture),
      projectHero: mkPlateMat(bundles.projectHero.texture),
      journeyStage: mkPlateMat(bundles.journeyStage.texture),
      contactTotem: mkPlateMat(bundles.contactTotem.texture),
      channelTags: bundles.channelTags.map((b) => mkPlateMat(b.texture)),
      railLine: new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, fog: false }),
      lines: [
        mkLineMat('#9bb4ff', 0.58),
        mkLineMat('#638cff', 0.55),
        mkLineMat('#9bb4ff', 0.62),
        mkLineMat('#d4d4d8', 0.58),
        mkLineMat('#9bb4ff', 0.58),
        mkLineMat('#9bb4ff', 0.58),
      ],
      backLines: [
        mkLineMat('#ffffff', 0.14),
        mkLineMat('#638cff', 0.14),
        mkLineMat('#8e7cf6', 0.16),
        mkLineMat('#ffffff', 0.14),
        mkLineMat('#9bb4ff', 0.14),
        mkLineMat('#ffffff', 0.14),
      ],
      tetherMats: [0, 1, 2, 3, 4, 5].map(
        () => new THREE.LineBasicMaterial({ color: '#9bb4ff', transparent: true, opacity: 0, fog: false })
      ),
      beadMat: new THREE.MeshBasicMaterial({
        color: '#9bb4ff',
        transparent: true,
        opacity: 0.9,
        fog: false,
      }),
    };

    zonePlateMats.current = [
      [m.home],
      [m.about],
      [m.skillDetail],
      [m.projectHero],
      [m.journeyStage],
      [m.contactTotem, ...m.channelTags],
    ];
    zoneLineMats.current = [0, 1, 2, 3, 4, 5].map((i) => [m.lines[i], m.backLines[i]]);

    return m;
  }, [bundles]);

  const tetherLines = useMemo(
    () => [0, 1, 2, 3, 4, 5].map((i) => new THREE.Line(tetherGeos[i], materials.tetherMats[i])),
    [materials.tetherMats, tetherGeos]
  );

  useEffect(() => {
    return () => {
      materials.home.dispose();
      materials.about.dispose();
      materials.skillDetail.dispose();
      materials.projectHero.dispose();
      materials.journeyStage.dispose();
      materials.contactTotem.dispose();
      materials.channelTags.forEach((m) => m.dispose());
      materials.railLine.dispose();
      materials.lines.forEach((m) => m.dispose());
      materials.backLines.forEach((m) => m.dispose());
      materials.tetherMats.forEach((m) => m.dispose());
      materials.beadMat.dispose();
    };
  }, [materials]);

  // Synchronize Spatial 3D Type & Planet-Lobe Emission Choreography at 60 FPS (priority 0 preserves auto-render!)
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(worldMotion.progress, 0, 1);
    const p = THREE.MathUtils.damp(smoothedProgress.current, targetP, 6.8, dt);
    smoothedProgress.current = p;

    const entryTarget = worldMotion.entered ? 1 : 0.45;
    const entry = THREE.MathUtils.damp(smoothedEntry.current, entryTarget, 5.2, dt);
    smoothedEntry.current = entry;

    const vel = THREE.MathUtils.damp(smoothedVelRef.current, worldMotion.velocity, 7.5, dt);
    smoothedVelRef.current = vel;

    const pulse = THREE.MathUtils.damp(selectionPulseRef.current, 0, 7.2, dt);
    selectionPulseRef.current = pulse;

    const aboutFlip = THREE.MathUtils.damp(aboutFlipPulseRef.current, 0, 6.2, dt);
    aboutFlipPulseRef.current = aboutFlip;

    const projSwap = THREE.MathUtils.damp(projectSwapPulseRef.current, 0, 6.0, dt);
    projectSwapPulseRef.current = projSwap;

    // Drive shared liquid chrome shader uniforms
    accentChromeMat.uniforms.uTime.value = t;
    accentChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;
    accentChromeMat.uniforms.uPointer.value.set(worldMotion.pointerX, worldMotion.pointerY);
    crispChromeMat.uniforms.uTime.value = t;
    crispChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;

    const root = stageRootRef.current;
    if (!root) return;

    // Positioned cleanly ahead of Chrome Gimbal Rings so planet elements never clip through card faces
    const persp = camera as THREE.PerspectiveCamera;
    const narrow = isMobile || (viewport.aspect || 1) < 0.92;
    const dist = narrow ? 2.72 : 2.8;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 40);
    const halfH = dist * Math.tan(fovRad / 2);
    const aspect = viewport.aspect || 1;
    const halfW = halfH * aspect;

    scratchForward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    scratchAnchor.copy(camera.position).addScaledVector(scratchForward, dist);
    root.position.copy(scratchAnchor);
    root.quaternion.copy(camera.quaternion);
    scratchInvCamQuat.copy(camera.quaternion).invert();

    const targetWidth = narrow ? halfW * 1.88 : Math.min(halfW * 1.04, 2.38);
    const baseScale = targetWidth / CARD_W;
    const restX = narrow ? 0 : -halfW * 0.34;
    const restY = narrow ? -halfH * 0.07 : 0.03;

    scratchCoreLocal
      .copy(worldMotion.planetCoreWorldPos)
      .sub(camera.position)
      .applyQuaternion(scratchInvCamQuat);
    const coreX = THREE.MathUtils.clamp(scratchCoreLocal.x, -halfW * 0.92, halfW * 0.92);
    const coreY = THREE.MathUtils.clamp(scratchCoreLocal.y, -halfH * 0.85, halfH * 0.85);
    const coreZ = THREE.MathUtils.clamp(scratchCoreLocal.z + dist, -3.4, 0.4);

    if (railGroupRef.current) {
      railGroupRef.current.position.set(-halfW * 0.93, 0, -0.18);
      railGroupRef.current.scale.setScalar(narrow ? 0.62 : 0.92);
    }
    if (trackDotRef.current) {
      trackDotRef.current.position.y = 0.85 - p * 1.7;
      trackDotRef.current.rotation.z = t * 0.8 + p * Math.PI * 2;
    }

    zoneGroupRefs.current.forEach((group, idx) => {
      if (!group) return;
      const { weight, delta: signedDelta } = getZoneWeightAndDelta(p, idx);
      const tetherObj = tetherRefs.current[idx];
      const beaconObj = lobeBeaconRefs.current[idx];
      const beadObj = tetherBeadRefs.current[idx];

      if (weight <= 0.004 || entry <= 0.01) {
        zoneWeightsRef.current[idx] = 0;
        group.visible = false;
        if (tetherObj) tetherObj.visible = false;
        if (beaconObj) beaconObj.visible = false;
        if (beadObj) beadObj.visible = false;
        return;
      }
      zoneWeightsRef.current[idx] = weight;
      group.visible = true;
      if (tetherObj) tetherObj.visible = true;
      if (beaconObj) beaconObj.visible = true;
      if (beadObj) beadObj.visible = true;

      // Live rotating Chrome Lobe origin in camera-stage coordinates
      const lobeWorld = worldMotion.lobeWorldPositions[idx] ?? worldMotion.planetCoreWorldPos;
      scratchLobeLocal.copy(lobeWorld).sub(camera.position).applyQuaternion(scratchInvCamQuat);
      const lx = THREE.MathUtils.clamp(scratchLobeLocal.x, -halfW * 0.9, halfW * 0.9);
      const ly = THREE.MathUtils.clamp(scratchLobeLocal.y, -halfH * 0.84, halfH * 0.84);
      const lz = THREE.MathUtils.clamp(scratchLobeLocal.z + dist, -3.2, 0.45);

      // Per-zone signature 3D entrance & exit choreography driven deterministically from morphT
      const choreo = ZONE_CHOREOGRAPHY[idx] ?? ZONE_CHOREOGRAPHY[0];
      const isEntering = signedDelta <= 0;
      const morphT = isEntering
        ? smoothstep01(1 + signedDelta)
        : smoothstep01(1 - signedDelta);

      const invT = 1 - morphT;
      const arcSin = Math.sin(morphT * Math.PI);
      const scaleEase = (0.28 + morphT * 0.72) * (0.42 + entry * 0.58);
      const startX = isEntering ? lx : coreX;
      const startY = isEntering ? ly : coreY;
      const startZ = (isEntering ? lz : coreZ) + choreo.extraZ * invT;

      const curX =
        THREE.MathUtils.lerp(startX, restX, morphT * entry) +
        arcSin * choreo.arcX * (isEntering ? 1 : -0.75);
      const curY =
        THREE.MathUtils.lerp(startY, restY, morphT * entry) +
        arcSin * choreo.arcY * (isEntering ? 1 : -0.8);
      const curZ = THREE.MathUtils.lerp(startZ, 0, morphT * entry);

      const rotSet = isEntering ? choreo.enterRot : choreo.exitRot;
      const pointerYaw = narrow ? 0 : worldMotion.pointerX * 0.075;
      const pointerPitch = narrow ? 0 : -worldMotion.pointerY * 0.05;
      const velTilt = THREE.MathUtils.clamp(vel * 0.052, -0.11, 0.11);
      const pulseLift = idx === worldMotion.activeZone ? pulse * 0.042 : 0;
      const pulsePitch = idx === worldMotion.activeZone ? pulse * 0.065 : 0;
      const aboutTurn = idx === 1 ? Math.sin(aboutFlip * Math.PI) * 0.42 : 0;
      const projTurn = idx === 3 ? Math.sin(projSwap * Math.PI) * -0.34 : 0;

      group.position.set(
        curX,
        curY + pulseLift + Math.sin(t * 0.85 + idx) * 0.014,
        curZ + pulse * 0.085 + (idx === 3 ? projSwap * 0.14 : 0)
      );
      group.rotation.set(
        invT * rotSet[0] + pointerPitch + velTilt + pulsePitch,
        (narrow ? 0 : 0.085) + invT * rotSet[1] + pointerYaw + aboutTurn + projTurn,
        invT * rotSet[2] + velTilt * -0.35
      );
      group.scale.setScalar(baseScale * scaleEase * (1 + pulse * 0.025));

      // Update live Chrome Lobe Beacon, Glowing Optical Tether & Traveling Energy Bead
      if (beaconObj) {
        beaconObj.position.set(lx, ly, lz);
        beaconObj.rotation.y = t * 1.5 + idx;
        beaconObj.scale.setScalar(weight * entry * (1 + Math.sin(t * 3 + idx) * 0.12));
      }
      const attachX = curX + (narrow ? 0 : CARD_W * 0.44 * baseScale * scaleEase);
      const attachY = curY + (narrow ? CARD_H * 0.42 * baseScale * scaleEase : 0);
      if (tetherObj) {
        const posAttr = tetherGeos[idx].getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, lx, ly, lz);
        posAttr.setXYZ(1, attachX, attachY, curZ);
        posAttr.needsUpdate = true;
        materials.tetherMats[idx].opacity = weight * entry * 0.52;
      }
      if (beadObj) {
        const streamPhase = (t * 0.72 + idx * 0.27) % 1;
        beadObj.position.set(
          THREE.MathUtils.lerp(lx, attachX, streamPhase),
          THREE.MathUtils.lerp(ly, attachY, streamPhase),
          THREE.MathUtils.lerp(lz, curZ, streamPhase)
        );
        beadObj.rotation.y = t * 2.4;
        beadObj.rotation.x = t * 1.6;
        beadObj.scale.setScalar(weight * entry * (0.55 + Math.sin(streamPhase * Math.PI) * 0.65));
      }

      // Stratified 5-plane 3D typography & geometry depth separation
      const unfoldZ = (1 - morphT) * 0.16;
      const frontL = frontLayerRefs.current[idx];
      const heroL = heroLayerRefs.current[idx];
      const midL = midLayerRefs.current[idx];
      const backL = backLayerRefs.current[idx];
      if (frontL) {
        frontL.position.set(
          worldMotion.pointerX * 0.032,
          worldMotion.pointerY * 0.024,
          0.11 + unfoldZ * 1.25 + pulse * 0.048
        );
      }
      if (heroL) {
        heroL.position.set(
          worldMotion.pointerX * 0.02,
          worldMotion.pointerY * 0.015,
          0.072 + unfoldZ * 0.9 + pulse * 0.032
        );
      }
      if (midL) {
        midL.position.set(
          worldMotion.pointerX * 0.01,
          worldMotion.pointerY * 0.008,
          0.032 + unfoldZ * 0.45 + pulse * 0.016
        );
      }
      if (backL) {
        backL.position.set(
          -worldMotion.pointerX * 0.036,
          -worldMotion.pointerY * 0.026,
          -0.095 - unfoldZ
        );
      }

      const alpha = Math.min(1, weight * 1.55) * entry;
      for (const pm of zonePlateMats.current[idx] ?? []) {
        pm.opacity = alpha * 0.98;
      }
      for (const lm of zoneLineMats.current[idx] ?? []) {
        const baseOp = (lm.userData.baseOpacity as number | undefined) ?? 0.5;
        lm.opacity = alpha * baseOp;
      }
      // Update all GPU SDF typography uniform opacities directly in-frame with zero GC
      const textMap = zoneTextMaps.current[idx];
      if (textMap) {
        const textFade = Math.min(1, weight * 1.65) * entry;
        textMap.forEach((entryObj) => {
          entryObj.mesh.fillOpacity = entryObj.baseFill * textFade;
          if (entryObj.baseOutline > 0) {
            entryObj.mesh.outlineOpacity = entryObj.baseOutline * textFade;
          }
        });
      }
    });

    // Zone micro-animations on active 3D sculptures
    if (homeOrbRef.current && zoneGroupRefs.current[0]?.visible) {
      homeOrbRef.current.rotation.y = t * 0.62;
      homeOrbRef.current.rotation.x = Math.sin(t * 0.6) * 0.24;
    }
    if (homeRingBRef.current && zoneGroupRefs.current[0]?.visible) {
      homeRingBRef.current.rotation.z = -t * 0.72;
      homeRingBRef.current.rotation.y = Math.cos(t * 0.5) * 0.35;
    }
    if (homeMoonRef.current && zoneGroupRefs.current[0]?.visible) {
      const ma = t * 1.45;
      homeMoonRef.current.position.set(Math.cos(ma) * 0.21, Math.sin(ma) * 0.14, Math.sin(ma) * 0.12);
    }

    if (aboutTwinRef.current && zoneGroupRefs.current[1]?.visible) {
      const targetRotY = t * 0.42 + (worldMotion.aboutTab === 'profile' ? Math.PI : 0) + aboutFlip * Math.PI * 1.5;
      aboutTwinRef.current.rotation.y = targetRotY;
      aboutTwinRef.current.rotation.z = Math.sin(t * 0.72) * 0.16;
    }

    if (zoneGroupRefs.current[2]?.visible) {
      skillNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const selected = idx === worldMotion.selectedSkillIndex;
        const targetS = selected ? 1.52 : 0.85;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetS, 7, dt));
        node.position.y = Math.sin(t * 1.45 + idx * 1.25) * 0.028;
        node.rotation.y += dt * (selected ? 1.15 : 0.34);
        node.rotation.x += dt * 0.24;
      });
      if (skillHaloRingRef.current) {
        const targetCoord = skillLocalCoords[worldMotion.selectedSkillIndex] ?? skillLocalCoords[0];
        skillHaloRingRef.current.position.x = THREE.MathUtils.damp(
          skillHaloRingRef.current.position.x,
          targetCoord.x,
          9,
          dt
        );
        skillHaloRingRef.current.position.y = THREE.MathUtils.damp(
          skillHaloRingRef.current.position.y,
          targetCoord.y,
          9,
          dt
        );
        skillHaloRingRef.current.position.z = THREE.MathUtils.damp(
          skillHaloRingRef.current.position.z,
          targetCoord.z,
          9,
          dt
        );
        skillHaloRingRef.current.rotation.z = t * 1.2;
        skillHaloRingRef.current.rotation.x = 0.65 + Math.sin(t * 0.9) * 0.25;
      }
    }

    if (projectSculptRef.current && zoneGroupRefs.current[3]?.visible) {
      projectSculptRef.current.rotation.y += dt * (0.78 + projSwap * 4.2);
      projectSculptRef.current.rotation.x = Math.sin(t * 0.68) * 0.22;
    }
    if (projectGyroRef.current && zoneGroupRefs.current[3]?.visible) {
      projectGyroRef.current.rotation.z -= dt * (0.55 + projSwap * 3.0);
      projectGyroRef.current.rotation.x = 0.52 + Math.cos(t * 0.8) * 0.18;
    }

    if (zoneGroupRefs.current[4]?.visible) {
      journeyNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const isCurrent = idx === worldMotion.selectedJourneyIndex;
        const targetS = isCurrent ? 1.58 : 0.85;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetS, 7, dt));
        node.rotation.y += dt * (isCurrent ? 0.95 : 0.3);
      });
      if (journeyActiveHaloRef.current) {
        const pt =
          journeyCurveGeo.points[worldMotion.selectedJourneyIndex] ?? journeyCurveGeo.points[0];
        journeyActiveHaloRef.current.position.lerp(pt, Math.min(1, dt * 8.5));
        journeyActiveHaloRef.current.rotation.x = t * 1.1;
        journeyActiveHaloRef.current.rotation.y = t * 0.85;
      }
    }

    if (zoneGroupRefs.current[5]?.visible) {
      const targetSpeed = contactHoveredIdxRef.current !== null ? 0 : 0.24;
      orbitSpeedRef.current = THREE.MathUtils.damp(orbitSpeedRef.current, targetSpeed, 7.5, dt);
      contactOrbitPhaseRef.current += dt * orbitSpeedRef.current;

      contactNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const ch = SOCIAL_CHANNELS[idx];
        const angle = ch.angle + contactOrbitPhaseRef.current;
        const rx = narrow ? 0.54 : 0.68;
        const ry = narrow ? 0.16 : 0.2;
        const cy = narrow ? 0.94 : 0.96;
        const isHovered = contactHoveredIdxRef.current === idx;
        const isChosen = idx === worldMotion.selectedContactIndex;
        node.position.set(
          Math.cos(angle) * rx,
          Math.sin(angle) * ry + cy,
          Math.sin(angle) * 0.2 + (isHovered ? 0.08 : isChosen ? 0.04 : 0)
        );
        node.scale.setScalar(
          THREE.MathUtils.damp(node.scale.x, isHovered ? 1.16 : isChosen ? 1.1 : 1.0, 9, dt)
        );
      });
    } else if (contactHoveredIdxRef.current !== null) {
      contactHoveredIdxRef.current = null;
    }
  });

  const activeProject = PROJECTS[selection.selectedProjectIndex] ?? PROJECTS[0];
  const compactMode = isMobile || viewport.aspect < 0.92;

  const renderZoneShell = (
    zoneIdx: number,
    plateMat: THREE.MeshBasicMaterial,
    typographyNode: React.ReactNode,
    onTap?: () => void,
    children?: React.ReactNode
  ) => (
    <group
      key={zoneIdx}
      ref={(el) => {
        zoneGroupRefs.current[zoneIdx] = el;
      }}
      {...(onTap ? makeTapHandlers(zoneIdx, `zone-${zoneIdx}`, onTap) : {})}
    >
      {/* Layer 0: Blueprint CAD Grid & Calibration Frame */}
      <group
        ref={(el) => {
          backLayerRefs.current[zoneIdx] = el;
        }}
        position={[0, 0, -0.095]}
      >
        <lineSegments geometry={geos.backBlueprint} material={materials.backLines[zoneIdx]} renderOrder={8} />
      </group>

      {/* Layer 1: Chamfered Obsidian Chassis + Extruded 3D Metallic Bezel Bars */}
      <mesh geometry={geos.cardPlane} material={plateMat} renderOrder={10} />
      <mesh
        geometry={geos.chromeSpineBar}
        material={crispChromeMat}
        position={[-CARD_W / 2 + 0.048, 0, 0.012]}
        renderOrder={11}
      />
      <mesh
        geometry={geos.chromeHeaderBar}
        material={crispChromeMat}
        position={[CARD_W * 0.2, CARD_H / 2 - 0.016, 0.012]}
        renderOrder={11}
      />

      {/* Layer 2 & 3: Razor-Sharp GPU SDF 3D Typography */}
      {typographyNode}

      {/* Layer 4: 3D Metallic Corner Brackets & Docked Zone Sculptures */}
      <group
        ref={(el) => {
          frontLayerRefs.current[zoneIdx] = el;
        }}
        position={[0, 0, 0.11]}
      >
        <lineSegments geometry={geos.frontBrackets} material={materials.lines[zoneIdx]} renderOrder={14} />
        {children}
      </group>
    </group>
  );

  return (
    <group ref={stageRootRef}>
      {/* Persistent Spatial Scroll Track on Left Edge */}
      <group ref={railGroupRef} position={[-1.8, 0, -0.18]}>
        <lineSegments geometry={railLineGeo} material={materials.railLine} />
        <mesh ref={trackDotRef} material={accentChromeMat}>
          <octahedronGeometry args={[0.042, 0]} />
        </mesh>
      </group>

      {/* Per-zone Optical Tether Chord, Traveling Photon Bead & Chrome Lobe Emission Beacons */}
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <React.Fragment key={`tether-${idx}`}>
          <primitive
            object={tetherLines[idx]}
            ref={(el: THREE.Line | null) => {
              tetherRefs.current[idx] = el;
            }}
          />
          <mesh
            ref={(el) => {
              lobeBeaconRefs.current[idx] = el;
            }}
            geometry={lobeBeaconGeo}
            material={accentChromeMat}
          />
          <mesh
            ref={(el) => {
              tetherBeadRefs.current[idx] = el;
            }}
            geometry={tetherBeadGeo}
            material={materials.beadMat}
          />
        </React.Fragment>
      ))}

      {/* 01 HOME — 3D SDF Identity Monolith + Orbiting Octahedron Beacon & Moonlet */}
      {renderZoneShell(
        0,
        materials.home,
        <HomeZoneTypography
          zoneIdx={0}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[0] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[0] = el;
          }}
        />,
        undefined,
        <group position={[CARD_W / 2 - 0.18, CARD_H / 2 - 0.18, 0.06]}>
          <mesh ref={homeOrbRef} material={accentChromeMat}>
            <octahedronGeometry args={[0.13, 1]} />
          </mesh>
          <mesh material={crispChromeMat} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.21, 0.014, 12, 42]} />
          </mesh>
          <mesh ref={homeRingBRef} material={crispChromeMat} rotation={[-Math.PI / 4, 0.2, 0.6]}>
            <torusGeometry args={[0.175, 0.009, 10, 36]} />
          </mesh>
          <mesh ref={homeMoonRef} material={accentChromeMat}>
            <octahedronGeometry args={[0.028, 0]} />
          </mesh>
        </group>
      )}

      {/* 02 ABOUT — Interactive Bio/Profile 3D SDF Dossier + Twin Rotating Prism */}
      {renderZoneShell(
        1,
        materials.about,
        <AboutZoneTypography
          zoneIdx={1}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[1] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[1] = el;
          }}
          aboutTab={selection.aboutTab}
        />,
        () => handlers.onSelectAboutTab(selection.aboutTab === 'bio' ? 'profile' : 'bio'),
        <group ref={aboutTwinRef} position={[CARD_W / 2 - 0.18, CARD_H / 2 - 0.18, 0.06]}>
          <mesh material={accentChromeMat}>
            <icosahedronGeometry args={[0.13, 0]} />
          </mesh>
          <mesh material={crispChromeMat} rotation={[0.8, 0.3, 0]}>
            <torusGeometry args={[0.2, 0.012, 10, 36]} />
          </mesh>
        </group>
      )}

      {/* 03 SKILLS — 3D SDF Spec Console + Clickable 5-Node Orbital Constellation */}
      {renderZoneShell(
        2,
        materials.skillDetail,
        <SkillsZoneTypography
          zoneIdx={2}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[2] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[2] = el;
          }}
          skillsTab={selection.skillsTab}
          selectedSkillIndex={selection.selectedSkillIndex}
          selectedTechIndex={selection.selectedTechIndex}
          selectedServiceIndex={selection.selectedServiceIndex}
        />,
        undefined,
        <group
          position={
            compactMode
              ? [CARD_W / 2 - 0.28, CARD_H / 2 + 0.14, 0.08]
              : [CARD_W / 2 + 0.12, 0.05, 0.04]
          }
          scale={compactMode ? 0.54 : 1}
        >
          <lineSegments geometry={skillConnLineGeo} material={materials.lines[2]} />
          <mesh material={crispChromeMat} rotation={[0.18, 0.12, 0]}>
            <torusGeometry args={[0.52, 0.012, 10, 48]} />
          </mesh>
          <mesh ref={skillHaloRingRef} material={crispChromeMat}>
            <torusGeometry args={[0.17, 0.01, 8, 32]} />
          </mesh>
          {SKILL_NODES.map((skill, idx) => {
            const pos = skillLocalCoords[idx];
            const isSelected = idx === selection.selectedSkillIndex;
            return (
              <group key={skill.id} position={[pos.x, pos.y, pos.z]}>
                <mesh
                  ref={(el) => {
                    skillNodeRefs.current[idx] = el;
                  }}
                  material={accentChromeMat}
                  {...makeTapHandlers(2, `skill-node-${idx}`, () => handlers.onSelectSkillIndex(idx))}
                >
                  {skill.shape === 'helix' && <torusKnotGeometry args={[0.085, 0.026, 40, 10]} />}
                  {skill.shape === 'prism' && <octahedronGeometry args={[0.11, 0]} />}
                  {skill.shape === 'layers' && <boxGeometry args={[0.14, 0.14, 0.14]} />}
                  {skill.shape === 'gyro' && <torusGeometry args={[0.095, 0.028, 12, 32]} />}
                  {skill.shape === 'hex' && <cylinderGeometry args={[0.1, 0.1, 0.15, 6]} />}
                </mesh>
                {isSelected && (
                  <Text
                    ref={registerText(2, `sk-orb-${skill.id}`, 0.96)}
                    material={sdfBaseMat}
                    font={FONT_PATHS.mono}
                    fontSize={0.042}
                    color="#ffffff"
                    anchorX="center"
                    anchorY="bottom"
                    sdfGlyphSize={64}
                    position={[0, 0.17, 0.04]}
                  >
                    {skill.name.replace(' (Basic)', '').toUpperCase()}
                  </Text>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* 04 PROJECTS — 3D SDF Showcase Slab + Dual-Ring Morphing Chrome Specimen */}
      {renderZoneShell(
        3,
        materials.projectHero,
        <ProjectsZoneTypography
          zoneIdx={3}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[3] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[3] = el;
          }}
          project={activeProject}
        />,
        () => handlers.onSelectProject(activeProject, true),
        <group position={[CARD_W / 2 - 0.18, CARD_H / 2 - 0.18, 0.08]}>
          <mesh ref={projectSculptRef} material={accentChromeMat} scale={0.165}>
            {activeProject.sculpture === 'pocket-cubes' && <boxGeometry args={[1.2, 1.2, 1.2]} />}
            {activeProject.sculpture === 'cyber-shield' && <octahedronGeometry args={[1.1, 0]} />}
            {activeProject.sculpture === 'spatial-frame' && <torusGeometry args={[0.85, 0.24, 14, 36]} />}
            {activeProject.sculpture === 'store-towers' && <cylinderGeometry args={[0.75, 0.92, 1.4, 16]} />}
            {(activeProject.sculpture === 'bot-core' || activeProject.sculpture === 'builder-forge') && (
              <sphereGeometry args={[1.0, 24, 18]} />
            )}
          </mesh>
          <mesh ref={projectGyroRef} material={crispChromeMat} rotation={[0.5, 0.3, 0]}>
            <torusGeometry args={[0.24, 0.013, 10, 40]} />
          </mesh>
        </group>
      )}

      {/* 05 JOURNEY — 3D SDF Ascension Plate + Clickable Spiral Spine Nodes */}
      {renderZoneShell(
        4,
        materials.journeyStage,
        <JourneyZoneTypography
          zoneIdx={4}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[4] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[4] = el;
          }}
          selectedJourneyIndex={selection.selectedJourneyIndex}
        />,
        undefined,
        <group
          position={
            compactMode
              ? [CARD_W / 2 - 0.26, CARD_H / 2 + 0.14, 0.08]
              : [CARD_W / 2 + 0.08, 0.0, 0.04]
          }
          scale={compactMode ? 0.56 : 1}
        >
          <mesh geometry={journeyCurveGeo.tube} material={crispChromeMat} />
          <mesh ref={journeyActiveHaloRef} material={crispChromeMat}>
            <torusGeometry args={[0.155, 0.011, 8, 32]} />
          </mesh>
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
                {...makeTapHandlers(4, `journey-node-${idx}`, () => handlers.onSelectJourneyIndex(idx))}
              >
                <octahedronGeometry args={[0.085, 1]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 06 CONTACT — 3D SDF Beacon Totem + Orbiting 3D Channel Pods */}
      {renderZoneShell(
        5,
        materials.contactTotem,
        <ContactZoneTypography
          zoneIdx={5}
          baseMat={sdfBaseMat}
          registerText={registerText}
          midRef={(el) => {
            midLayerRefs.current[5] = el;
          }}
          heroRef={(el) => {
            heroLayerRefs.current[5] = el;
          }}
          selectedContactId={selection.selectedContactId}
          istTime={selection.istTime}
          onCopyEmail={handlers.onCopyEmail}
        />,
        undefined,
        <group ref={contactRingGroupRef}>
          <mesh material={crispChromeMat} position={[0, compactMode ? 0.94 : 0.96, 0]} rotation={[Math.PI * 0.44, 0, 0]}>
            <torusGeometry args={[compactMode ? 0.54 : 0.64, 0.011, 10, 48]} />
          </mesh>
          {SOCIAL_CHANNELS.map((social, idx) => (
            <group
              key={social.id}
              ref={(el) => {
                contactNodeRefs.current[idx] = el;
              }}
              {...makeTapHandlers(
                5,
                `contact-pod-${social.id}`,
                () => handlers.onSelectContact(social),
                idx
              )}
            >
              {/* Generous invisible hit proxy plane so orbiting links tap reliably on touch screens */}
              <mesh geometry={geos.channelHitPlane} material={hitProxyMat} position={[0, 0, -0.005]} />
              <mesh geometry={geos.channelPlane} material={materials.channelTags[idx]} renderOrder={15} />
              <lineSegments geometry={geos.channelFrame} material={materials.lines[5]} position={[0, 0, 0.01]} renderOrder={15} />
              <ChannelBadgeTypography
                social={social}
                active={selection.selectedContactId === social.id}
                baseMat={sdfBaseMat}
                registerText={registerText}
              />
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
