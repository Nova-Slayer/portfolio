import * as THREE from 'three';
import { CONTACT_CFG } from './data.js';
import {
  createAccretionDiskMaterial,
  createCoronaMaterial,
  createSingularityCoreMaterial
} from './shaders.js';

/* ============================================================================
 * SECTOR 06 — JOURNEY (GLACIA: Cinematic 3D Spatial Timeline Path)
 * ============================================================================ */
export function buildJourneyScene(ctx) {
  const { group, isMobile, lite, theme, track, registerInteractable } = ctx;

  // Glacia icy ringed horizon backdrop
  const glaciaGroup = new THREE.Group();
  glaciaGroup.position.set(isMobile ? -2.0 : -4.4, 2.1, -9.0);
  group.add(glaciaGroup);

  const glaciaSphere = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.1, lite ? 18 : 32, lite ? 14 : 24)),
    track(new THREE.MeshStandardMaterial({
      color: 0x6eaee6,
      roughness: 0.45,
      metalness: 0.25,
      emissive: 0x102845,
      emissiveIntensity: 0.55
    }))
  );
  const glaciaRing = new THREE.Mesh(
    track(new THREE.RingGeometry(2.7, 3.8, 64)),
    track(new THREE.MeshBasicMaterial({
      color: 0x99dcff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.26
    }))
  );
  glaciaRing.rotation.set(1.25, -0.35, 0);
  glaciaGroup.add(glaciaSphere, glaciaRing);

  // Spatial 3D Timeline Spline Path
  const pathPoints = [
    new THREE.Vector3(isMobile ? -1.4 : -2.6, -1.1, 2.8),
    new THREE.Vector3(isMobile ? 0.6 : 0.2, -0.1, 0.2),
    new THREE.Vector3(isMobile ? -0.4 : 2.3, 1.0, -3.2),
    new THREE.Vector3(isMobile ? 1.1 : 3.9, 1.85, -6.4)
  ];
  const timelineCurve = new THREE.CatmullRomCurve3(pathPoints);
  const tubeGeo = track(new THREE.TubeGeometry(timelineCurve, 64, 0.045, 8, false));
  const tubeMat = track(new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.a),
    emissive: new THREE.Color(theme.c),
    emissiveIntensity: 0.85,
    roughness: 0.3
  }));
  const splineTube = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(splineTube);

  // Pulse traveler orb moving smoothly along the timeline curve
  const pulseOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.14, 14, 10)),
    track(new THREE.MeshBasicMaterial({ color: 0xffffff }))
  );
  group.add(pulseOrb);

  // 3 Milestone Beacons along the curve (t = 0.14, 0.52, 0.90)
  const milestoneSpecs = [
    { id: '2024', t: 0.14, col: 0x4dc8ff, label: '2024 // CYBERLAB & BOT STORE' },
    { id: '2025', t: 0.52, col: 0x8b5cf6, label: '2025 // AI BOT BUILDER' },
    { id: 'current', t: 0.90, col: 0x4dffb0, label: 'CURRENT // LEVELING UP' }
  ];

  const beacons = milestoneSpecs.map((spec, idx) => {
    const pos = timelineCurve.getPointAt(spec.t);
    const bGroup = new THREE.Group();
    bGroup.position.copy(pos);

    const col = new THREE.Color(spec.col);
    const mat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.75,
      metalness: 0.65,
      roughness: 0.2
    }));

    let mesh;
    if (idx === 0) {
      // Twin monoliths for 2 shipped 2024 builds
      const g = new THREE.Group();
      const boxGeo = track(new THREE.BoxGeometry(0.28, 0.72, 0.28));
      const m1 = new THREE.Mesh(boxGeo, mat);
      m1.position.x = -0.22;
      const m2 = new THREE.Mesh(boxGeo, mat);
      m2.position.x = 0.22;
      m2.position.y = 0.12;
      g.add(m1, m2);
      mesh = g;
    } else if (idx === 1) {
      // Assembling octahedron crystal for 2025 WIP
      mesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.48, 0)), mat);
    } else {
      // Radiant icosahedron star for CURRENT
      mesh = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.54, 1)), mat);
    }

    const haloRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.75, 0.025, 10, 36)),
      track(new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 }))
    );
    haloRing.rotation.x = Math.PI * 0.5;
    bGroup.add(mesh, haloRing);

    const collider = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.85, 8, 8)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    bGroup.add(collider);

    registerInteractable(bGroup, {
      interactId: `journey-${spec.id}`,
      interactType: 'milestone',
      label: spec.label,
      onClick: () => {
        const cards = document.querySelectorAll('#timeline .ev');
        if (cards[idx]) {
          cards[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
          cards[idx].classList.add('on');
        }
      }
    });

    group.add(bGroup);
    return { bGroup, mesh, haloRing, mat, id: `journey-${spec.id}`, idx };
  });

  const orbPos = new THREE.Vector3();

  return {
    update({ dt, t, local, hoveredId }) {
      glaciaSphere.rotation.y += dt * 0.07;
      glaciaRing.rotation.z += dt * 0.05;

      // Traveler orb glides continuously + reacts to scroll progression
      const curvePhase = (t * 0.14 + Math.max(0, local + 0.5) * 0.35) % 1;
      timelineCurve.getPointAt(curvePhase, orbPos);
      pulseOrb.position.copy(orbPos);

      beacons.forEach((b) => {
        const isHov = hoveredId === b.id;
        b.mesh.rotation.y += dt * (isHov ? 1.4 : 0.45);
        b.haloRing.rotation.z += dt * 0.5;
        const sc = isHov ? 1.24 : 1.0;
        b.bGroup.scale.lerp(new THREE.Vector3(sc, sc, sc), Math.min(1, dt * 7));
        b.mat.emissiveIntensity += ((isHov ? 1.5 : 0.75) - b.mat.emissiveIntensity) * Math.min(1, dt * 6);
      });
    },
    onTheme(th) {
      tubeMat.color.set(th.a);
      tubeMat.emissive.set(th.c);
    },
    onResize(mob) {
      glaciaGroup.position.set(mob ? -2.0 : -4.4, 2.1, -9.0);
    }
  };
}

/* ============================================================================
 * SECTOR 07 — FOCUS (THALASSA: Dedicated 3D Visualization for Python / Web / AI)
 * ============================================================================ */
export function buildFocusScene(ctx) {
  const { group, isMobile, theme, track, registerInteractable } = ctx;

  const labRoot = new THREE.Group();
  labRoot.position.set(isMobile ? 0 : 1.8, isMobile ? 1.0 : 0.1, 0);
  group.add(labRoot);

  // Distant Thalassa cyan ocean-world atmosphere ring
  const thalassaOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.75, 24, 18)),
    track(new THREE.MeshStandardMaterial({
      color: 0x0b4c5f,
      emissive: 0x062936,
      emissiveIntensity: 0.75,
      roughness: 0.35,
      metalness: 0.25
    }))
  );
  thalassaOrb.position.set(isMobile ? -2.2 : -4.2, 1.8, -8.5);
  group.add(thalassaOrb);

  let activeMode = 0; // 0 = Python, 1 = Web Dev, 2 = AI Dev

  // Mode 0: Python Hexagonal Automation Matrix + Central Energy Pillar + Orbiting Nodes
  const pyGroup = new THREE.Group();
  const hexMat = track(new THREE.MeshStandardMaterial({
    color: 0x4d7cff,
    emissive: 0x4d7cff,
    emissiveIntensity: 0.9,
    metalness: 0.7,
    roughness: 0.25
  }));
  const pyPillar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.18, 1.9, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0x162244, metalness: 0.85, roughness: 0.2, emissive: 0x2648aa, emissiveIntensity: 0.5 }))
  );
  pyGroup.add(pyPillar);
  const hexLayers = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.05 - i * 0.17, 0.042, 6, 6)), hexMat);
    ring.position.y = (i - 1.5) * 0.46;
    ring.rotation.x = Math.PI * 0.42;
    pyGroup.add(ring);
    hexLayers.push(ring);
  }
  labRoot.add(pyGroup);

  // Mode 1: Web Development Layered Spatial UI Planes
  const webGroup = new THREE.Group();
  webGroup.visible = false;
  const planeMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    emissive: 0x8b5cf6,
    emissiveIntensity: 0.35,
    metalness: 0.4,
    roughness: 0.12,
    transparent: true,
    opacity: 0.82
  }));
  const webPlanes = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(track(new THREE.BoxGeometry(1.75 - i * 0.25, 1.15 - i * 0.16, 0.05)), planeMat);
    p.position.z = (i - 1) * 0.45;
    webGroup.add(p);
    webPlanes.push(p);
  }
  labRoot.add(webGroup);

  // Mode 2: AI Development Synaptic Neural Graph
  const aiGroup = new THREE.Group();
  aiGroup.visible = false;
  const aiMat = track(new THREE.MeshStandardMaterial({
    color: 0x4dc8ff,
    emissive: 0x4dc8ff,
    emissiveIntensity: 1.0,
    roughness: 0.2
  }));
  const aiWire = track(new THREE.MeshBasicMaterial({ color: 0x4dc8ff, wireframe: true, transparent: true, opacity: 0.45 }));
  const aiCore = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.55, 1)), aiMat);
  const aiCage = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.25, 1)), aiWire);
  aiGroup.add(aiCore, aiCage);
  labRoot.add(aiGroup);

  // Interactive click target wrapping the active focus lab
  const hitMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.6, 10, 8)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  labRoot.add(hitMesh);

  registerInteractable(labRoot, {
    interactId: 'focus-lab',
    interactType: 'focus',
    label: 'FOCUS MATRIX // CYCLE MODE',
    onClick: () => {
      const next = (activeMode + 1) % 3;
      const tabs = document.querySelectorAll('.fx-tabs button');
      if (tabs[next]) tabs[next].click();
    }
  });

  const modes = [pyGroup, webGroup, aiGroup];

  return {
    update({ dt, t, pointer, hoveredId }) {
      const isHov = hoveredId === 'focus-lab';
      const targetScale = (isMobile ? 0.85 : 1.05) * (isHov ? 1.12 : 1.0);
      labRoot.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 6));
      labRoot.rotation.y += (pointer.x * 0.45 - labRoot.rotation.y) * Math.min(1, dt * 4);
      labRoot.rotation.x += (-pointer.y * 0.25 - labRoot.rotation.x) * Math.min(1, dt * 4);

      if (activeMode === 0) {
        hexLayers.forEach((r, idx) => {
          r.rotation.z += dt * (0.45 + idx * 0.14) * (idx % 2 ? -1 : 1);
          r.position.y = (idx - 1.5) * 0.4 + Math.sin(t * 1.6 + idx) * 0.08;
        });
      } else if (activeMode === 1) {
        webPlanes.forEach((p, idx) => {
          p.position.z = (idx - 1) * 0.5 + Math.sin(t * 1.4 + idx) * 0.09;
          p.rotation.y = Math.sin(t * 0.7 + idx * 0.5) * 0.18;
        });
      } else {
        aiCore.rotation.y += dt * 0.8;
        aiCage.rotation.y -= dt * 0.35;
        aiCage.rotation.x += dt * 0.2;
      }
    },
    onAction(action, payload) {
      if (action === 'selectFocus' && typeof payload === 'number') {
        activeMode = payload;
        modes.forEach((m, idx) => {
          m.visible = idx === activeMode;
        });
      }
    },
    onTheme(th) {
      hexMat.color.set(th.a);
      hexMat.emissive.set(th.a);
      planeMat.color.set(th.b);
      planeMat.emissive.set(th.b);
      aiMat.color.set(th.c);
      aiMat.emissive.set(th.c);
      aiWire.color.set(th.c);
    },
    onResize(mob) {
      labRoot.position.set(mob ? 0 : 1.8, mob ? 1.2 : 0.1, 0);
    }
  };
}

/* ============================================================================
 * SECTOR 08 — ONLINE (RELAY: Orbital Digital Connection & GitHub Telemetry)
 * ============================================================================ */
export function buildOnlineScene(ctx) {
  const { group, isMobile, theme, track, registerInteractable } = ctx;

  const relayHub = new THREE.Group();
  relayHub.position.set(0, isMobile ? 0.9 : 0.2, 0);
  group.add(relayHub);

  // Central Communication Telemetry Dish/Core
  const coreMat = track(new THREE.MeshStandardMaterial({
    color: 0x161f3d,
    metalness: 0.9,
    roughness: 0.2,
    emissive: new THREE.Color(theme.a),
    emissiveIntensity: 0.35
  }));
  const centralCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.75, 1)), coreMat);
  const orbitRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.6, 0.02, 8, 72)),
    track(new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.c), transparent: true, opacity: 0.32 }))
  );
  orbitRing.rotation.x = Math.PI * 0.44;
  relayHub.add(centralCore, orbitRing);

  const platforms = [
    { id: 'github', name: 'GITHUB // NOVA-SLAYER', url: 'https://github.com/Nova-Slayer', col: 0x4d7cff, angle: -0.35 },
    { id: 'discord', name: 'DISCORD // COMMUNITY', url: 'https://discord.gg/VTU9XYJeqR', col: 0x8b5cf6, angle: 1.75 },
    { id: 'youtube', name: 'YOUTUBE // @NOVASLAYERYT', url: 'https://youtube.com/@novaslayeryt', col: 0xff4d8d, angle: 3.85 }
  ];

  const satellites = platforms.map((pl, idx) => {
    const satGroup = new THREE.Group();
    const col = new THREE.Color(pl.col);
    const mat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.9,
      metalness: 0.6,
      roughness: 0.22
    }));

    const body = new THREE.Mesh(
      idx === 0 ? track(new THREE.IcosahedronGeometry(0.42, 0))
      : idx === 1 ? track(new THREE.OctahedronGeometry(0.42, 0))
      : track(new THREE.ConeGeometry(0.38, 0.68, 4)),
      mat
    );
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.62, 0.022, 8, 32)),
      track(new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 }))
    );
    ring.rotation.x = Math.PI * 0.5;
    satGroup.add(body, ring);

    const collider = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.75, 8, 8)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    satGroup.add(collider);

    registerInteractable(satGroup, {
      interactId: `relay-${pl.id}`,
      interactType: 'social',
      label: pl.name,
      onClick: () => {
        window.open(pl.url, '_blank', 'noopener,noreferrer');
      }
    });

    relayHub.add(satGroup);
    return { satGroup, body, mat, baseAngle: pl.angle, id: `relay-${pl.id}` };
  });

  // Dynamic GitHub repo orbital pips added once live GitHub API succeeds
  const repoBeadsGroup = new THREE.Group();
  relayHub.add(repoBeadsGroup);

  return {
    update({ dt, t, pointer, hoveredId }) {
      centralCore.rotation.y += dt * 0.3;
      orbitRing.rotation.z += dt * 0.14;
      repoBeadsGroup.rotation.y -= dt * 0.25;

      relayHub.rotation.y += (pointer.x * 0.22 - relayHub.rotation.y) * Math.min(1, dt * 4);
      relayHub.rotation.x += (-pointer.y * 0.14 - relayHub.rotation.x) * Math.min(1, dt * 4);

      const radius = isMobile ? 2.15 : 2.65;
      satellites.forEach((sat, idx) => {
        const a = sat.baseAngle + t * 0.18;
        sat.satGroup.position.set(
          Math.cos(a) * radius,
          Math.sin(t * 1.1 + idx * 2) * 0.45,
          Math.sin(a) * radius * 0.65
        );
        const isHov = hoveredId === sat.id;
        sat.body.rotation.y += dt * (isHov ? 1.5 : 0.55);
        const sc = isHov ? 1.25 : 1.0;
        sat.satGroup.scale.lerp(new THREE.Vector3(sc, sc, sc), Math.min(1, dt * 7));
        sat.mat.emissiveIntensity += ((isHov ? 1.6 : 0.9) - sat.mat.emissiveIntensity) * Math.min(1, dt * 6);
      });
    },
    onAction(action, repoCount) {
      if (action === 'githubLoaded' && typeof repoCount === 'number' && !repoBeadsGroup.children.length) {
        const count = Math.min(16, Math.max(4, repoCount));
        const pipGeo = track(new THREE.SphereGeometry(0.065, 8, 6));
        const pipMat = track(new THREE.MeshBasicMaterial({ color: 0x3ddc97 }));
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const pip = new THREE.Mesh(pipGeo, pipMat);
          pip.position.set(Math.cos(a) * 1.45, Math.sin(a * 2) * 0.18, Math.sin(a) * 1.45);
          repoBeadsGroup.add(pip);
        }
      }
    },
    onTheme(th) {
      coreMat.emissive.set(th.a);
      orbitRing.material.color.set(th.c);
    },
    onResize(mob) {
      relayHub.position.set(0, mob ? 0.9 : 0.2, 0);
    }
  };
}

/* ============================================================================
 * SECTOR 09 — CONTACT (VOID: Event Horizon Singularity & Orbiting Channels)
 * ============================================================================ */
export function buildContactScene(ctx) {
  const { group, isMobile, lite, theme, track, registerInteractable } = ctx;

  const voidRoot = new THREE.Group();
  voidRoot.position.set(0, isMobile ? 0.6 : 0.15, 0);
  group.add(voidRoot);

  // Pitch-black Event Horizon Core with Photon Lensing Rim
  const bhMat = track(createSingularityCoreMaterial(theme.c));
  const bhCore = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.22, lite ? 24 : 42, lite ? 18 : 30)),
    bhMat
  );
  voidRoot.add(bhCore);

  let bhImpulse = 0;
  registerInteractable(bhCore, {
    interactId: 'contact-singularity',
    interactType: 'singularity',
    label: 'EVENT HORIZON // SEND SIGNAL',
    onClick: () => {
      bhImpulse = 1.0;
      if (CONTACT_CFG.email && window.__toast) {
        window.__toast('SIGNAL TRANSMITTED // REACH OUT BELOW');
      }
    }
  });

  // Swirling Relativistic Accretion Disk
  const diskGeo = track(new THREE.RingGeometry(1.35, 3.6, isMobile ? 48 : 88, 1));
  diskGeo.rotateX(-Math.PI * 0.5);
  const diskMat = track(createAccretionDiskMaterial(theme.a, theme.b));
  const diskMesh = new THREE.Mesh(diskGeo, diskMat);
  diskMesh.rotation.set(0.32, 0, -0.18);
  voidRoot.add(diskMesh);

  // Gravitational Corona Backdrop
  const haloMat = track(createCoronaMaterial(theme.b, 0.68));
  const haloMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(7.6, 7.6)), haloMat);
  haloMesh.position.z = -0.5;
  voidRoot.add(haloMesh);

  // Orbiting interactive contact satellites
  const channelDefs = [
    { id: 'gh', label: 'CONTACT // GITHUB', col: 0x4d7cff, url: 'https://github.com/Nova-Slayer', angle: 0.4 },
    { id: 'dc', label: 'CONTACT // DISCORD', col: 0x8b5cf6, url: 'https://discord.gg/VTU9XYJeqR', angle: 2.5 },
    { id: 'yt', label: 'CONTACT // YOUTUBE', col: 0xff4d8d, url: 'https://youtube.com/@novaslayeryt', angle: 4.6 }
  ];

  const satellites = channelDefs.map((ch, idx) => {
    const col = new THREE.Color(ch.col);
    const mat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.95,
      metalness: 0.7,
      roughness: 0.2
    }));
    const mesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), mat);
    registerInteractable(mesh, {
      interactId: `contact-sat-${ch.id}`,
      interactType: 'contact-channel',
      label: ch.label,
      onClick: () => window.open(ch.url, '_blank', 'noopener,noreferrer')
    });
    voidRoot.add(mesh);
    return { mesh, mat, baseAngle: ch.angle, id: `contact-sat-${ch.id}`, idx };
  });

  return {
    update({ dt, t, pointer, pulse, hoveredId }) {
      bhImpulse *= Math.exp(-dt * 2.2);
      const totalPulse = Math.min(1.5, pulse + bhImpulse);

      bhMat.uniforms.uTime.value = t;
      bhMat.uniforms.uPulse.value = totalPulse;
      diskMat.uniforms.uTime.value = t;
      diskMat.uniforms.uPulse.value = totalPulse;
      haloMat.uniforms.uTime.value = t;
      haloMat.uniforms.uPulse.value = totalPulse;

      diskMesh.rotation.y += dt * (0.22 + totalPulse * 0.4);
      voidRoot.rotation.y += (pointer.x * 0.25 - voidRoot.rotation.y) * Math.min(1, dt * 3.5);
      voidRoot.rotation.x += (-pointer.y * 0.16 - voidRoot.rotation.x) * Math.min(1, dt * 3.5);

      satellites.forEach((sat) => {
        const a = sat.baseAngle + t * 0.24;
        const rad = isMobile ? 2.5 : 3.1;
        sat.mesh.position.set(
          Math.cos(a) * rad,
          Math.sin(a * 1.4 + sat.idx) * 0.55,
          Math.sin(a) * rad * 0.75
        );
        const isHov = hoveredId === sat.id;
        sat.mesh.rotation.y += dt * (isHov ? 1.8 : 0.7);
        const s = isHov ? 1.45 : 1.0;
        sat.mesh.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 7));
      });
    },
    onTheme(th) {
      bhMat.uniforms.uRim.value.set(th.c);
      diskMat.uniforms.uColA.value.set(th.a);
      diskMat.uniforms.uColB.value.set(th.b);
      haloMat.uniforms.uColor.value.set(th.b);
    },
    onResize(mob) {
      voidRoot.position.set(0, mob ? 0.6 : 0.15, 0);
    }
  };
}
