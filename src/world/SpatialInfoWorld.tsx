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
  drawAboutUnifiedPlate,
  drawChannelTagPlate,
  drawContactTotemPlate,
  drawHomeIdentityPlate,
  drawJourneyStagePlate,
  drawProjectPlate,
  drawSkillDetailPlate,
  getSocialById,
} from './spatialTextCanvas';

const ZONE_CENTERS = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
const ZONE_HALF_SPANS = [0.19, 0.19, 0.19, 0.19, 0.19, 0.19];

// Base dimensions of our 16:10 sculptural chamfered slabs
const CARD_W = 2.08;
const CARD_H = 1.3;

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
    // Top-left L
    -hw, hh - arm, 0, -hw, hh, 0, -hw, hh, 0, -hw + arm, hh, 0,
    // Bottom-right L
    hw - arm, -hh, 0, hw, -hh, 0, hw, -hh, 0, hw, -hh + arm, 0,
    // Top-right diagonal bevel tick
    hw - arm * 1.4, hh, 0, hw, hh - arm * 1.4, 0,
    // Bottom-left diagonal bevel tick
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
 * Coordinates directly in the live camera's 3D view frustum (after CameraRig updates)
 * so all 6 information zones are oversized, razor-sharp, follow an unmistakable
 * vertical depth conveyor on scroll, and never clip or vanish behind camera turns.
 */
export const SpatialInfoWorld: React.FC<SpatialInfoWorldProps> = ({
  isMobile,
  textureWidth,
  textureHeight,
  selection,
  handlers,
}) => {
  const { camera, viewport, gl } = useThree();
  const maxAnisotropy = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);

  const stageRootRef = useRef<THREE.Group>(null);
  const zoneGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const zoneWeightsRef = useRef<number[]>([1, 0, 0, 0, 0, 0]);
  const smoothedProgress = useRef(worldMotion.progress);
  const smoothedEntry = useRef(worldMotion.entered ? 1 : 0);
  const smoothedVelRef = useRef(0);
  const selectionPulseRef = useRef(0);

  // Per-zone material arrays & 3-layer parallax layer refs
  const zonePlateMats = useRef<Array<THREE.MeshBasicMaterial[]>>([[], [], [], [], [], []]);
  const zoneLineMats = useRef<Array<THREE.LineBasicMaterial[]>>([[], [], [], [], [], []]);
  const frontLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const backLayerRefs = useRef<Array<THREE.Group | null>>([]);
  const tetherRefs = useRef<Array<THREE.Line | null>>([]);
  const lobeBeaconRefs = useRef<Array<THREE.Mesh | null>>([]);
  const railGroupRef = useRef<THREE.Group>(null);
  const trackDotRef = useRef<THREE.Mesh>(null);

  // Animated 3D sculpture refs
  const homeOrbRef = useRef<THREE.Mesh>(null);
  const aboutTwinRef = useRef<THREE.Group>(null);
  const skillNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const projectSculptRef = useRef<THREE.Mesh>(null);
  const journeyNodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const contactRingGroupRef = useRef<THREE.Group>(null);
  const contactNodeRefs = useRef<Array<THREE.Group | null>>([]);

  // Reusable math scratch objects (zero per-frame allocations)
  const scratchForward = useMemo(() => new THREE.Vector3(), []);
  const scratchAnchor = useMemo(() => new THREE.Vector3(), []);
  const scratchInvCamQuat = useMemo(() => new THREE.Quaternion(), []);
  const scratchLobeLocal = useMemo(() => new THREE.Vector3(), []);
  const scratchCoreLocal = useMemo(() => new THREE.Vector3(), []);

  // Chrome shaders matching the existing Liquid Chrome world
  const accentChromeMat = useMemo(() => createLiquidChromeMaterial(0.08), []);
  const crispChromeMat = useMemo(() => createLiquidChromeMaterial(0.0), []);

  // FHD 1920x1200 (desktop) / 1536x960 (mobile) CanvasTexture bundles with max anisotropy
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

  // 3-layer geometric frames & track geometries
  const geos = useMemo(() => {
    return {
      cardPlane: new THREE.PlaneGeometry(CARD_W, CARD_H),
      channelPlane: new THREE.PlaneGeometry(0.66, 0.22),
      frontBrackets: buildCornerBracketGeometry(CARD_W, CARD_H),
      backBlueprint: buildBackBlueprintGeometry(CARD_W, CARD_H),
      channelFrame: new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.66, 0.22)),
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

  // Persistent 3D vertical spatial rail line geometry + per-zone optical tether lines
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

  useEffect(() => () => skillConnLineGeo.dispose(), [skillConnLineGeo]);

  // Repaint Home plate cleanly on font readiness
  useEffect(() => {
    const paint = () => drawHomeIdentityPlate(bundles.home);
    paint();
    let active = true;
    document.fonts?.ready?.then(() => active && paint()).catch(() => {});
    return () => {
      active = false;
    };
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

  // Repaint About plate whenever tab (bio/profile) toggles
  useEffect(() => {
    const tab = selection.aboutTab === 'profile' ? 'profile' : 'bio';
    const paint = () => drawAboutUnifiedPlate(bundles.about, tab);
    paint();
    let active = true;
    document.fonts?.ready?.then(() => active && paint()).catch(() => {});
    return () => {
      active = false;
    };
  }, [bundles.about, selection.aboutTab]);

  // Repaint Skills plate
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

  // Repaint featured Project card
  useEffect(() => {
    const proj = PROJECTS[selection.selectedProjectIndex] ?? PROJECTS[0];
    const paint = () => drawProjectPlate(bundles.projectHero, proj, true);
    paint();
    let active = true;
    document.fonts?.ready?.then(() => active && paint()).catch(() => {});
    return () => {
      active = false;
    };
  }, [bundles.projectHero, selection.selectedProjectIndex]);

  // Repaint Journey plate
  useEffect(() => {
    const idx = THREE.MathUtils.clamp(selection.selectedJourneyIndex, 0, JOURNEY_STEPS.length - 1);
    drawJourneyStagePlate(bundles.journeyStage, JOURNEY_STEPS[idx], idx);
  }, [bundles.journeyStage, selection.selectedJourneyIndex]);

  // Repaint Contact plate + channel tags
  useEffect(() => {
    const social = getSocialById(selection.selectedContactId);
    drawContactTotemPlate(bundles.contactTotem, selection.istTime, social);
    SOCIAL_CHANNELS.forEach((ch, idx) => {
      drawChannelTagPlate(bundles.channelTags[idx], ch, ch.id === social.id);
    });
  }, [bundles.contactTotem, bundles.channelTags, selection.selectedContactId, selection.istTime]);

  // Dispose GPU assets cleanly
  useEffect(() => {
    return () => {
      accentChromeMat.dispose();
      crispChromeMat.dispose();
      journeyCurveGeo.tube.dispose();
      railLineGeo.dispose();
      lobeBeaconGeo.dispose();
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
  }, [accentChromeMat, crispChromeMat, journeyCurveGeo, railLineGeo, geos, bundles]);

  // Materials setup cleanly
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
    };
  }, [materials]);

  // Synchronize Spatial Information Stage after CameraRig (priority 0 preserves R3F auto-render!)
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(worldMotion.progress, 0, 1);
    const p = THREE.MathUtils.damp(smoothedProgress.current, targetP, 6.8, dt);
    smoothedProgress.current = p;

    const entryTarget = worldMotion.entered ? 1 : 0;
    const entry = THREE.MathUtils.damp(smoothedEntry.current, entryTarget, 4.8, dt);
    smoothedEntry.current = entry;

    const vel = THREE.MathUtils.damp(smoothedVelRef.current, worldMotion.velocity, 7.5, dt);
    smoothedVelRef.current = vel;

    const pulse = THREE.MathUtils.damp(selectionPulseRef.current, 0, 7.2, dt);
    selectionPulseRef.current = pulse;

    // Drive shared liquid chrome shader uniforms smoothly
    accentChromeMat.uniforms.uTime.value = t;
    accentChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;
    accentChromeMat.uniforms.uPointer.value.set(worldMotion.pointerX, worldMotion.pointerY);
    crispChromeMat.uniforms.uTime.value = t;
    crispChromeMat.uniforms.uLightAngle.value = 0.35 + p * 3.4;

    const root = stageRootRef.current;
    if (!root) return;

    // Compute exact camera-locked stage basis at safe depth in front of camera
    const persp = camera as THREE.PerspectiveCamera;
    const dist = 3.25;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 40);
    const halfH = dist * Math.tan(fovRad / 2);
    const aspect = viewport.aspect || 1;
    const halfW = halfH * aspect;
    const narrow = isMobile || aspect < 0.92;

    scratchForward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    scratchAnchor.copy(camera.position).addScaledVector(scratchForward, dist);
    root.position.copy(scratchAnchor);
    root.quaternion.copy(camera.quaternion);
    scratchInvCamQuat.copy(camera.quaternion).invert();

    // Responsive card sizing: crisp FHD on both portrait phones (90% width) and desktops (~46% width)
    const targetWidth = narrow ? halfW * 1.82 : Math.min(halfW * 0.96, 2.25);
    const baseScale = targetWidth / CARD_W;
    const restX = narrow ? 0 : -halfW * 0.36;
    const restY = narrow ? -halfH * 0.17 : 0.04;

    // Live Planet Heart in stage-local coordinates (destination during exit shrink)
    scratchCoreLocal
      .copy(worldMotion.planetCoreWorldPos)
      .sub(camera.position)
      .applyQuaternion(scratchInvCamQuat);
    const coreX = THREE.MathUtils.clamp(scratchCoreLocal.x, -halfW * 0.92, halfW * 0.92);
    const coreY = THREE.MathUtils.clamp(scratchCoreLocal.y, -halfH * 0.85, halfH * 0.85);
    const coreZ = THREE.MathUtils.clamp(scratchCoreLocal.z + dist, -3.2, 0.4);

    // Update persistent left vertical spatial progress rail & diamond cleanly inside viewport edge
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

      if (weight <= 0.004 || entry <= 0.01) {
        zoneWeightsRef.current[idx] = 0;
        group.visible = false;
        if (tetherObj) tetherObj.visible = false;
        if (beaconObj) beaconObj.visible = false;
        return;
      }
      zoneWeightsRef.current[idx] = weight;
      group.visible = true;
      if (tetherObj) tetherObj.visible = true;
      if (beaconObj) beaconObj.visible = true;

      // Live rotating Chrome Lobe origin in camera-stage coordinates
      const lobeWorld = worldMotion.lobeWorldPositions[idx] ?? worldMotion.planetCoreWorldPos;
      scratchLobeLocal.copy(lobeWorld).sub(camera.position).applyQuaternion(scratchInvCamQuat);
      const lx = THREE.MathUtils.clamp(scratchLobeLocal.x, -halfW * 0.9, halfW * 0.9);
      const ly = THREE.MathUtils.clamp(scratchLobeLocal.y, -halfH * 0.84, halfH * 0.84);
      const lz = THREE.MathUtils.clamp(scratchLobeLocal.z + dist, -3.0, 0.5);

      // Smooth bidirectional scroll curve:
      // Approaching (signedDelta < 0): emerges from rotating Planet Lobe (scale 0.06 -> 1.00)
      // Departing (signedDelta > 0): shrinks gracefully back toward Planet Heart (scale 1.00 -> 0.08)
      // Reversing scroll up reverses every step identically!
      const isEntering = signedDelta <= 0;
      const morphT = isEntering
        ? smoothstep01(1 + signedDelta)
        : smoothstep01(1 - signedDelta);

      const scaleEase = (0.06 + morphT * 0.94) * (0.1 + entry * 0.9);
      const startX = isEntering ? lx : coreX;
      const startY = isEntering ? ly : coreY;
      const startZ = isEntering ? lz : coreZ;

      const curX = THREE.MathUtils.lerp(startX, restX, morphT * entry);
      const curY =
        THREE.MathUtils.lerp(startY, restY, morphT * entry) +
        Math.sin(morphT * Math.PI) * (isEntering ? -0.14 : 0.14);
      const curZ = THREE.MathUtils.lerp(startZ, 0, morphT * entry);

      const pointerYaw = narrow ? 0 : worldMotion.pointerX * 0.065;
      const pointerPitch = narrow ? 0 : -worldMotion.pointerY * 0.045;
      const velTilt = THREE.MathUtils.clamp(vel * 0.045, -0.1, 0.1);
      const pulseLift = idx === worldMotion.activeZone ? pulse * 0.04 : 0;
      const pulsePitch = idx === worldMotion.activeZone ? pulse * 0.06 : 0;
      const morphSpin = (1 - morphT) * (isEntering ? 0.45 : -0.38);

      group.position.set(
        curX,
        curY + pulseLift + Math.sin(t * 0.85 + idx) * 0.015,
        curZ + pulse * 0.08
      );
      group.rotation.set(
        (1 - morphT) * (isEntering ? 0.28 : -0.24) + pointerPitch + velTilt + pulsePitch,
        (narrow ? 0 : 0.09) + pointerYaw + morphSpin,
        velTilt * -0.35
      );
      group.scale.setScalar(baseScale * scaleEase * (1 + pulse * 0.025));

      // Update live Chrome Lobe Beacon & Glowing Optical Tether directly from rotating lobe -> card notch
      if (beaconObj) {
        beaconObj.position.set(lx, ly, lz);
        beaconObj.rotation.y = t * 1.4 + idx;
        beaconObj.scale.setScalar(weight * entry);
      }
      if (tetherObj) {
        const posAttr = tetherGeos[idx].getAttribute('position') as THREE.BufferAttribute;
        const attachX = curX + (narrow ? 0 : CARD_W * 0.44 * baseScale * scaleEase);
        const attachY = curY + (narrow ? CARD_H * 0.42 * baseScale * scaleEase : 0);
        posAttr.setXYZ(0, lx, ly, lz);
        posAttr.setXYZ(1, attachX, attachY, curZ);
        posAttr.needsUpdate = true;
        materials.tetherMats[idx].opacity = weight * entry * 0.48;
      }

      // Parallax & kinetic Z-layer separation between back blueprint grid, mid text slab & front corner brackets
      const layerSpread = (1 - morphT) * 0.18 + pulse * 0.045;
      const frontL = frontLayerRefs.current[idx];
      const backL = backLayerRefs.current[idx];
      if (frontL) {
        frontL.position.set(worldMotion.pointerX * 0.03, worldMotion.pointerY * 0.02, 0.085 + layerSpread);
      }
      if (backL) {
        backL.position.set(-worldMotion.pointerX * 0.035, -worldMotion.pointerY * 0.025, -0.09 - layerSpread);
      }

      const alpha = Math.min(1, weight * 1.35) * entry;
      for (const pm of zonePlateMats.current[idx] ?? []) {
        pm.opacity = alpha * 0.96;
      }
      for (const lm of zoneLineMats.current[idx] ?? []) {
        const baseOp = (lm.userData.baseOpacity as number | undefined) ?? 0.5;
        lm.opacity = alpha * baseOp;
      }
    });

    // Zone micro-animations on active sculptures
    if (homeOrbRef.current && zoneGroupRefs.current[0]?.visible) {
      homeOrbRef.current.rotation.y = t * 0.55;
      homeOrbRef.current.rotation.x = Math.sin(t * 0.6) * 0.22;
    }

    if (aboutTwinRef.current && zoneGroupRefs.current[1]?.visible) {
      aboutTwinRef.current.rotation.y = t * 0.4 + (worldMotion.aboutTab === 'profile' ? Math.PI : 0);
      aboutTwinRef.current.rotation.z = Math.sin(t * 0.7) * 0.14;
    }

    if (zoneGroupRefs.current[2]?.visible) {
      skillNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const selected = idx === worldMotion.selectedSkillIndex;
        const targetS = selected ? 1.48 : 0.85;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetS, 7, dt));
        node.rotation.y += dt * (selected ? 0.95 : 0.3);
        node.rotation.x += dt * 0.22;
      });
    }

    if (projectSculptRef.current && zoneGroupRefs.current[3]?.visible) {
      projectSculptRef.current.rotation.y += dt * 0.72;
      projectSculptRef.current.rotation.x = Math.sin(t * 0.65) * 0.2;
    }

    if (zoneGroupRefs.current[4]?.visible) {
      journeyNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const isCurrent = idx === worldMotion.selectedJourneyIndex;
        const targetS = isCurrent ? 1.55 : 0.85;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetS, 7, dt));
        node.rotation.y += dt * (isCurrent ? 0.9 : 0.3);
      });
    }

    if (zoneGroupRefs.current[5]?.visible) {
      contactNodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        const ch = SOCIAL_CHANNELS[idx];
        const angle = ch.angle + t * 0.22;
        const r = narrow ? 0.58 : 0.68;
        node.position.set(Math.cos(angle) * r, Math.sin(angle) * 0.34 + 0.84, Math.sin(angle) * 0.18);
      });
    }
  });

  const activeProject = PROJECTS[selection.selectedProjectIndex] ?? PROJECTS[0];
  const compactMode = isMobile || viewport.aspect < 0.92;

  const renderZoneShell = (
    zoneIdx: number,
    plateMat: THREE.MeshBasicMaterial,
    onClick?: () => void,
    children?: React.ReactNode
  ) => (
    <group
      key={zoneIdx}
      ref={(el) => {
        zoneGroupRefs.current[zoneIdx] = el;
      }}
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={onClick ? () => setCursorPointer(true) : undefined}
      onPointerOut={onClick ? () => setCursorPointer(false) : undefined}
    >
      {/* Back Layer: Blueprint CAD Grid & Calibration Frame */}
      <group
        ref={(el) => {
          backLayerRefs.current[zoneIdx] = el;
        }}
        position={[0, 0, -0.09]}
      >
        <lineSegments geometry={geos.backBlueprint} material={materials.backLines[zoneIdx]} />
      </group>

      {/* Mid Layer: Chamfered Translucent Typography Slab */}
      <mesh geometry={geos.cardPlane} material={plateMat} />

      {/* Front Layer: 3D Metallic Corner Brackets & Docked Zone Sculptures */}
      <group
        ref={(el) => {
          frontLayerRefs.current[zoneIdx] = el;
        }}
        position={[0, 0, 0.085]}
      >
        <lineSegments geometry={geos.frontBrackets} material={materials.lines[zoneIdx]} />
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
          <octahedronGeometry args={[0.04, 0]} />
        </mesh>
      </group>

      {/* Per-zone Optical Tether Chord & Chrome Lobe Emission Nodes */}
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
        </React.Fragment>
      ))}

      {/* 01 HOME — Chamfered Monolith + Orbiting Octahedron Beacon */}
      {renderZoneShell(
        0,
        materials.home,
        undefined,
        <group position={[CARD_W / 2 - 0.18, CARD_H / 2 - 0.18, 0.06]}>
          <mesh ref={homeOrbRef} material={accentChromeMat}>
            <octahedronGeometry args={[0.13, 1]} />
          </mesh>
          <mesh material={crispChromeMat} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.21, 0.014, 12, 42]} />
          </mesh>
        </group>
      )}

      {/* 02 ABOUT — Chamfered Dossier + Twin Rotating Profile Prism */}
      {renderZoneShell(
        1,
        materials.about,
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

      {/* 03 SKILLS — Spec Console + Interactive 5-Node Orbital Constellation */}
      {renderZoneShell(
        2,
        materials.skillDetail,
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
                {skill.shape === 'helix' && <torusKnotGeometry args={[0.085, 0.026, 40, 10]} />}
                {skill.shape === 'prism' && <octahedronGeometry args={[0.11, 0]} />}
                {skill.shape === 'layers' && <boxGeometry args={[0.14, 0.14, 0.14]} />}
                {skill.shape === 'gyro' && <torusGeometry args={[0.095, 0.028, 12, 32]} />}
                {skill.shape === 'hex' && <cylinderGeometry args={[0.1, 0.1, 0.15, 6]} />}
              </mesh>
            );
          })}
        </group>
      )}

      {/* 04 PROJECTS — Featured Showcase Slab + Large Morphing Chrome Specimen */}
      {renderZoneShell(
        3,
        materials.projectHero,
        () => handlers.onSelectProject(activeProject, true),
        <group position={[CARD_W / 2 - 0.18, CARD_H / 2 - 0.18, 0.08]}>
          <mesh ref={projectSculptRef} material={accentChromeMat} scale={0.16}>
            {activeProject.sculpture === 'pocket-cubes' && <boxGeometry args={[1.2, 1.2, 1.2]} />}
            {activeProject.sculpture === 'cyber-shield' && <octahedronGeometry args={[1.1, 0]} />}
            {activeProject.sculpture === 'spatial-frame' && <torusGeometry args={[0.85, 0.24, 14, 36]} />}
            {activeProject.sculpture === 'store-towers' && <cylinderGeometry args={[0.75, 0.92, 1.4, 16]} />}
            {(activeProject.sculpture === 'bot-core' || activeProject.sculpture === 'builder-forge') && (
              <sphereGeometry args={[1.0, 24, 18]} />
            )}
          </mesh>
          <mesh material={crispChromeMat} rotation={[0.5, 0.3, 0]}>
            <torusGeometry args={[0.24, 0.012, 10, 36]} />
          </mesh>
        </group>
      )}

      {/* 05 JOURNEY — Stepped Ascension Plate + 3D Spiral Spine & Clickable Nodes */}
      {renderZoneShell(
        4,
        materials.journeyStage,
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
                <octahedronGeometry args={[0.085, 1]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 06 CONTACT — Beacon Totem + Orbiting 6 Channel Badges */}
      {renderZoneShell(
        5,
        materials.contactTotem,
        undefined,
        <group ref={contactRingGroupRef}>
          <mesh material={crispChromeMat} position={[0, 0.84, 0]} rotation={[Math.PI * 0.44, 0, 0]}>
            <torusGeometry args={[0.64, 0.01, 10, 48]} />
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
              <mesh geometry={geos.channelPlane} material={materials.channelTags[idx]} />
              <lineSegments geometry={geos.channelFrame} material={materials.lines[5]} position={[0, 0, 0.01]} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
