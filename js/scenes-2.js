import * as THREE from 'three';
import { PROJECTS, SKILLS } from './data.js';
import { createSpatialGridMaterial } from './shaders.js';

/* ============================================================================
 * SECTOR 04 — SKILLS (KRONOS: Interactive 3D Skill Constellation)
 * Distinct sculptural 3D identities for HTML, CSS, Python, AI, and JavaScript.
 * ============================================================================ */
export function buildSkillsScene(ctx) {
  const { group, isMobile, lite, theme, track, registerInteractable } = ctx;

  // Distant Kronos Horizon Ring backdrop
  const horizonRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(6.8, 0.04, 12, isMobile ? 48 : 96)),
    track(new THREE.MeshStandardMaterial({
      color: 0x2b2450,
      emissive: new THREE.Color(theme.b),
      emissiveIntensity: 0.45,
      metalness: 0.8,
      roughness: 0.3
    }))
  );
  horizonRing.position.set(0, -1.6, -4.5);
  horizonRing.rotation.set(1.28, 0.15, 0);
  group.add(horizonRing);

  const constellation = new THREE.Group();
  constellation.position.set(0, isMobile ? 0.5 : 0.1, 0);
  group.add(constellation);

  // Spatial layout positions (5 distinct nodes forming a balanced 3D pentagon/arc)
  const coords = isMobile
    ? [
        [-1.75, 1.35, 0.3],
        [1.75, 1.35, 0.2],
        [-1.85, -0.55, 0.5],
        [0.0, -1.4, 0.8],
        [1.85, -0.55, 0.4]
      ]
    : [
        [-3.15, 1.3, 0.35],
        [-1.35, -1.05, 0.95],
        [0.15, 1.45, -0.25],
        [1.75, -0.9, 0.85],
        [3.25, 1.15, 0.1]
      ];

  // Shared dark anodized chassis material
  const metalMat = track(new THREE.MeshStandardMaterial({
    color: 0x161c33,
    metalness: 0.88,
    roughness: 0.22
  }));

  const nodes = [];
  let activeIdx = 0;

  // Helper: build bespoke 3D sculpture for each skill ID
  function createSkillSculpture(skill, colorRGB) {
    const col = new THREE.Color(`rgb(${colorRGB})`);
    const accentMat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.85,
      metalness: 0.55,
      roughness: 0.25
    }));
    const glassMat = track(new THREE.MeshPhysicalMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.25,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86
    }));
    const wireMat = track(new THREE.MeshBasicMaterial({
      color: col,
      wireframe: true,
      transparent: true,
      opacity: 0.65
    }));

    const sculpture = new THREE.Group();

    if (skill.id === 'html') {
      // HTML: Architectural Scaffold Frame + Twin Angular Bracket Prisms (< >)
      const scaffold = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.95, 0.95)), wireMat);
      const innerCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.46, 0.46)), metalMat);
      const barGeo = track(new THREE.BoxGeometry(0.14, 0.58, 0.14));
      const leftTop = new THREE.Mesh(barGeo, accentMat);
      leftTop.position.set(-0.66, 0.16, 0);
      leftTop.rotation.z = 0.62;
      const leftBot = new THREE.Mesh(barGeo, accentMat);
      leftBot.position.set(-0.66, -0.16, 0);
      leftBot.rotation.z = -0.62;
      const rightTop = new THREE.Mesh(barGeo, accentMat);
      rightTop.position.set(0.66, 0.16, 0);
      rightTop.rotation.z = -0.62;
      const rightBot = new THREE.Mesh(barGeo, accentMat);
      rightBot.position.set(0.66, -0.16, 0);
      rightBot.rotation.z = 0.62;
      sculpture.add(scaffold, innerCore, leftTop, leftBot, rightTop, rightBot);
    } else if (skill.id === 'css') {
      // CSS: Refractive Glass Octahedron Prism + Orbital Sweeping Ribbon
      const prism = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.68, 0)), glassMat);
      const core = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.35, 0)), accentMat);
      const ribbon = new THREE.Mesh(track(new THREE.TorusGeometry(0.92, 0.045, 10, 48)), metalMat);
      ribbon.rotation.set(1.05, 0.45, 0);
      sculpture.add(prism, core, ribbon);
    } else if (skill.id === 'python') {
      // PYTHON: Coiled Dual-Helix Spline Tubes orbiting central logic pillar
      const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 12)), metalMat);
      sculpture.add(pillar);
      for (let strand = 0; strand < 2; strand++) {
        const pts = [];
        for (let k = 0; k <= 24; k++) {
          const frac = k / 24;
          const ang = frac * Math.PI * 3.2 + strand * Math.PI;
          pts.push(new THREE.Vector3(Math.cos(ang) * 0.48, (frac - 0.5) * 1.35, Math.sin(ang) * 0.48));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tubeGeo = track(new THREE.TubeGeometry(curve, 32, 0.055, 8, false));
        const mat = strand === 0 ? accentMat : glassMat;
        sculpture.add(new THREE.Mesh(tubeGeo, mat));
      }
    } else if (skill.id === 'ai') {
      // AI PROMPTING: Neural Synaptic Core + Orbiting Synaptic Nodes
      const nucleus = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.46, 1)), accentMat);
      const cage = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.84, 1)), wireMat);
      sculpture.add(nucleus, cage);
      const satGeo = track(new THREE.SphereGeometry(0.085, 10, 8));
      for (let s = 0; s < 6; s++) {
        const phi = Math.acos(1 - (2 * (s + 0.5)) / 6);
        const theta = Math.PI * (1 + Math.sqrt(5)) * s;
        const sat = new THREE.Mesh(satGeo, glassMat);
        sat.position.setFromSphericalCoords(0.84, phi, theta);
        sculpture.add(sat);
      }
    } else {
      // JAVASCRIPT: Kinetic Mechanical Gyro-Gear + Rotor Pins
      const outerGear = new THREE.Mesh(track(new THREE.TorusGeometry(0.62, 0.11, 10, 32)), metalMat);
      const innerRotor = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.05, 8, 24)), accentMat);
      innerRotor.rotation.x = Math.PI * 0.5;
      sculpture.add(outerGear, innerRotor);
      const toothGeo = track(new THREE.BoxGeometry(0.14, 0.22, 0.14));
      for (let g = 0; g < 8; g++) {
        const a = (g / 8) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, accentMat);
        tooth.position.set(Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0);
        tooth.rotation.z = a + Math.PI * 0.5;
        sculpture.add(tooth);
      }
    }

    // Invisible slightly larger collider sphere for effortless clicking/tapping
    const hitSphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.95, 10, 8)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    sculpture.add(hitSphere);
    return { sculpture, accentMat };
  }

  SKILLS.forEach((sk, idx) => {
    const holder = new THREE.Group();
    const pos = coords[idx];
    holder.position.set(pos[0], pos[1], pos[2]);
    const baseScale = (isMobile ? 0.78 : 0.92) * sk.hierarchyWeight;
    holder.scale.setScalar(baseScale);

    const { sculpture, accentMat } = createSkillSculpture(sk, sk.c);
    holder.add(sculpture);

    // Pedestal ring beneath node
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(0.85, 0.9, 36)),
      track(new THREE.MeshBasicMaterial({
        color: new THREE.Color(`rgb(${sk.c})`),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32
      }))
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -0.95;
    holder.add(ring);

    registerInteractable(holder, {
      interactId: `skill-${sk.id}`,
      interactType: 'skill',
      label: `${sk.n.toUpperCase()} // ${sk.tier.toUpperCase()}`,
      skillIndex: idx,
      onClick: () => {
        activeIdx = idx;
        if (window.__selectSkill) window.__selectSkill(idx, true);
      }
    });

    constellation.add(holder);
    nodes.push({
      id: `skill-${sk.id}`,
      holder,
      sculpture,
      accentMat,
      ring,
      basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      baseScale
    });
  });

  // Interconnected constellation filaments linking skills
  const pairs = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [1, 3], [2, 4]
  ];
  const linePositions = new Float32Array(pairs.length * 6);
  pairs.forEach(([a, b], i) => {
    const pa = coords[a];
    const pb = coords[b];
    linePositions[i * 6] = pa[0];
    linePositions[i * 6 + 1] = pa[1];
    linePositions[i * 6 + 2] = pa[2];
    linePositions[i * 6 + 3] = pb[0];
    linePositions[i * 6 + 4] = pb[1];
    linePositions[i * 6 + 5] = pb[2];
  });
  const lineGeo = track(new THREE.BufferGeometry());
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = track(new THREE.LineBasicMaterial({
    color: new THREE.Color(theme.c),
    transparent: true,
    opacity: 0.32
  }));
  const filaments = new THREE.LineSegments(lineGeo, lineMat);
  constellation.add(filaments);

  return {
    update({ dt, t, pointer, hoveredId }) {
      horizonRing.rotation.z += dt * 0.06;

      constellation.rotation.y += (pointer.x * 0.16 - constellation.rotation.y) * Math.min(1, dt * 4);
      constellation.rotation.x += (-pointer.y * 0.1 - constellation.rotation.x) * Math.min(1, dt * 4);

      nodes.forEach((nd, i) => {
        const isHov = hoveredId === nd.id;
        const isSel = i === activeIdx;
        const targetSc = nd.baseScale * (isHov ? 1.24 : isSel ? 1.14 : 0.96);
        nd.holder.scale.lerp(new THREE.Vector3(targetSc, targetSc, targetSc), Math.min(1, dt * 7));
        nd.holder.position.y = nd.basePos.y + Math.sin(t * 1.15 + i * 1.3) * 0.12;
        nd.sculpture.rotation.y += dt * (isHov || isSel ? 0.95 : 0.38);
        nd.sculpture.rotation.x = Math.sin(t * 0.6 + i) * 0.18;
        nd.accentMat.emissiveIntensity += ((isHov ? 1.6 : isSel ? 1.25 : 0.65) - nd.accentMat.emissiveIntensity) * Math.min(1, dt * 6);
        nd.ring.material.opacity += ((isSel || isHov ? 0.85 : 0.25) - nd.ring.material.opacity) * Math.min(1, dt * 6);
      });
    },
    onAction(action, payload) {
      if (action === 'selectSkill' && typeof payload === 'number') {
        activeIdx = payload;
      }
    },
    onTheme(th) {
      horizonRing.material.emissive.set(th.b);
      lineMat.color.set(th.c);
    },
    onResize(mob) {
      constellation.position.set(0, mob ? 0.5 : 0.1, 0);
    }
  };
}

/* ============================================================================
 * SECTOR 05 — PROJECTS (ARES: Immersive 3D Project Gallery)
 * 3 distinct bespoke project environments with smooth camera & stage focus.
 * ============================================================================ */
export function buildProjectsScene(ctx) {
  const { group, isMobile, lite, theme, track, registerInteractable } = ctx;

  // Ares atmospheric backdrop planet + instanced asteroid ring in background
  const aresGroup = new THREE.Group();
  aresGroup.position.set(isMobile ? 2.2 : 4.2, 2.2, -9.5);
  group.add(aresGroup);

  const aresPlanet = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.1, lite ? 20 : 32, lite ? 14 : 24)),
    track(new THREE.MeshStandardMaterial({
      color: 0x8f3d28,
      roughness: 0.85,
      metalness: 0.12,
      emissive: 0x2c0e06,
      emissiveIntensity: 0.45
    }))
  );
  aresGroup.add(aresPlanet);

  // Instanced asteroid belt around Ares
  const rockCount = lite ? 18 : 38;
  const rockGeo = track(new THREE.DodecahedronGeometry(0.11, 0));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x665852, roughness: 0.9 }));
  const asteroids = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const rockData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rockCount; i++) {
    rockData.push({
      ang: (i / rockCount) * Math.PI * 2,
      rad: 2.85 + (i % 5) * 0.25,
      y: ((i % 3) - 1) * 0.22,
      spd: 0.14 + (i % 4) * 0.03,
      sc: 0.6 + (i % 4) * 0.3
    });
  }
  aresGroup.add(asteroids);

  // Subtle Perspective Gallery Floor
  const floorMat = track(createSpatialGridMaterial(theme.a));
  floorMat.uniforms.uOpacity.value = 0.2;
  const floorGrid = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 16)), floorMat);
  floorGrid.rotation.x = -Math.PI * 0.5;
  floorGrid.position.y = -2.2;
  group.add(floorGrid);

  // 3 Project Dioramas arranged in a 3D gallery stage
  const galleryStage = new THREE.Group();
  galleryStage.position.set(0, isMobile ? 0.65 : 0.15, 0);
  group.add(galleryStage);

  let activeProject = 0;
  const dioramas = [];

  const obsidianMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x0c1124,
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 0.9
  }));

  function buildCyberLabDiorama(col) {
    const g = new THREE.Group();
    const emMat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.0,
      metalness: 0.5,
      roughness: 0.25
    }));
    const wireMat = track(new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.45 }));

    // Encrypted Cryptographic Vault Cube
    const vault = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 1.15, 1.15)), obsidianMat);
    const shieldWire = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 1.42, 1.42)), wireMat);
    const cipherRing1 = new THREE.Mesh(track(new THREE.TorusGeometry(1.22, 0.035, 10, 48)), emMat);
    const cipherRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(1.44, 0.024, 10, 48)), obsidianMat);
    cipherRing2.rotation.x = Math.PI * 0.42;

    // Floating laser scan bar
    const laser = new THREE.Mesh(track(new THREE.PlaneGeometry(1.8, 0.04)), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    g.add(vault, shieldWire, cipherRing1, cipherRing2, laser);
    return {
      group: g,
      update: (t, dt, boost) => {
        vault.rotation.y += dt * (0.35 + boost);
        shieldWire.rotation.y -= dt * 0.25;
        cipherRing1.rotation.x += dt * 0.55;
        cipherRing2.rotation.y += dt * 0.42;
        laser.position.y = Math.sin(t * 2.2) * 0.72;
      }
    };
  }

  function buildBotStoreDiorama(col) {
    const g = new THREE.Group();
    const emMat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.95,
      metalness: 0.4,
      roughness: 0.2
    }));
    const cardMat = track(new THREE.MeshPhysicalMaterial({
      color: 0x161436,
      metalness: 0.6,
      roughness: 0.2,
      emissive: col,
      emissiveIntensity: 0.22
    }));

    // Central discovery hub core + 3 layered storefront slate panels
    const hub = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.45, 0)), emMat);
    g.add(hub);

    const panels = [];
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 1.24, 0.06)), cardMat);
      const ang = (i - 1) * 0.72;
      p.position.set(Math.sin(ang) * 1.15, (i === 1 ? 0.16 : -0.1), Math.cos(ang) * 0.7 - 0.3);
      p.rotation.y = -ang * 0.65;
      g.add(p);
      panels.push(p);
    }

    const halo = new THREE.Mesh(track(new THREE.TorusGeometry(1.38, 0.025, 10, 48)), emMat);
    halo.rotation.x = Math.PI * 0.46;
    g.add(halo);

    return {
      group: g,
      update: (t, dt, boost) => {
        hub.rotation.y += dt * (0.65 + boost);
        halo.rotation.z -= dt * 0.32;
        panels.forEach((p, idx) => {
          p.position.y = (idx === 1 ? 0.16 : -0.1) + Math.sin(t * 1.6 + idx * 1.4) * 0.11;
        });
      }
    };
  }

  function buildAiBuilderDiorama(col) {
    const g = new THREE.Group();
    const emMat = track(new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.15,
      metalness: 0.4,
      roughness: 0.2
    }));
    const goldMat = track(new THREE.MeshStandardMaterial({
      color: 0xffcf6b,
      emissive: 0xffcf6b,
      emissiveIntensity: 0.85,
      metalness: 0.5,
      roughness: 0.25
    }));

    // Self-assembling Neural Forge Core
    const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.55, 1)), emMat);
    const wipRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.32, 0.03, 10, 48)), goldMat);
    wipRing.rotation.x = 1.2;
    g.add(core, wipRing);

    const blocks = [];
    const blockGeo = track(new THREE.BoxGeometry(0.28, 0.28, 0.28));
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(blockGeo, i % 2 ? obsidianMat : emMat);
      g.add(b);
      blocks.push(b);
    }

    return {
      group: g,
      update: (t, dt, boost) => {
        core.rotation.y += dt * (0.55 + boost);
        core.rotation.x += dt * 0.3;
        wipRing.rotation.z += dt * 0.55;
        blocks.forEach((b, idx) => {
          const a = t * (0.6 + boost * 0.5) + (idx / 6) * Math.PI * 2;
          const r = 1.0 + Math.sin(t * 2 + idx) * 0.14;
          b.position.set(Math.cos(a) * r, Math.sin(t * 1.5 + idx) * 0.45, Math.sin(a) * r);
          b.rotation.set(t + idx, t * 0.8, 0);
        });
      }
    };
  }

  const slotSpacing = isMobile ? 4.65 : 5.65;

  PROJECTS.forEach((proj, idx) => {
    const col = new THREE.Color(`rgb(${proj.c})`);
    const slotGroup = new THREE.Group();

    const diorama =
      idx === 0 ? buildCyberLabDiorama(col)
      : idx === 1 ? buildBotStoreDiorama(col)
      : buildAiBuilderDiorama(col);

    slotGroup.add(diorama.group);

    // Pedestal base disc
    const baseRing = new THREE.Mesh(
      track(new THREE.RingGeometry(1.25, 1.33, 48)),
      track(new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.4 }))
    );
    baseRing.rotation.x = -Math.PI * 0.5;
    baseRing.position.y = -1.42;
    slotGroup.add(baseRing);

    // Hit proxy collider
    const hitProxy = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.55, 10, 8)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    slotGroup.add(hitProxy);

    registerInteractable(slotGroup, {
      interactId: `proj-${proj.id}`,
      interactType: 'project',
      label: `${proj.n.toUpperCase()} (${proj.y})`,
      projectIndex: idx,
      onClick: () => {
        if (activeProject !== idx) {
          activeProject = idx;
          if (window.__selectProject) window.__selectProject(idx);
        } else if (window.__openProjectQuickView) {
          window.__openProjectQuickView(idx);
        }
      }
    });

    galleryStage.add(slotGroup);
    dioramas.push({
      id: `proj-${proj.id}`,
      slotGroup,
      diorama,
      baseRing,
      idx
    });
  });

  function getSlotTargetTransform(idx, active) {
    const rel = idx - active;
    return {
      x: rel * slotSpacing,
      y: rel === 0 ? 0.1 : 0.85,
      z: rel === 0 ? 1.85 : -3.2,
      scale: (isMobile ? 0.84 : 0.98) * (rel === 0 ? 1.16 : 0.52)
    };
  }

  return {
    update({ dt, t, pointer, hoveredId }) {
      aresPlanet.rotation.y += dt * 0.08;
      floorMat.uniforms.uTime.value = t;

      for (let i = 0; i < rockCount; i++) {
        const rd = rockData[i];
        const a = rd.ang + t * rd.spd;
        dummy.position.set(Math.cos(a) * rd.rad, rd.y, Math.sin(a) * rd.rad);
        dummy.rotation.set(t * 0.6 + i, t * 0.4, 0);
        dummy.scale.setScalar(rd.sc);
        dummy.updateMatrix();
        asteroids.setMatrixAt(i, dummy.matrix);
      }
      asteroids.instanceMatrix.needsUpdate = true;

      const lerpFactor = Math.min(1, dt * 5.5);
      dioramas.forEach((item) => {
        const tgt = getSlotTargetTransform(item.idx, activeProject);
        const isHov = hoveredId === item.id;
        item.slotGroup.position.x += (tgt.x - item.slotGroup.position.x) * lerpFactor;
        item.slotGroup.position.y += (tgt.y + (isHov ? 0.18 : 0) - item.slotGroup.position.y) * lerpFactor;
        item.slotGroup.position.z += (tgt.z + (isHov ? 0.45 : 0) - item.slotGroup.position.z) * lerpFactor;
        const sc = tgt.scale * (isHov ? 1.1 : 1.0);
        item.slotGroup.scale.lerp(new THREE.Vector3(sc, sc, sc), lerpFactor);
        item.baseRing.material.opacity += ((item.idx === activeProject || isHov ? 0.85 : 0.25) - item.baseRing.material.opacity) * lerpFactor;

        if (item.idx === activeProject) {
          item.slotGroup.rotation.y += (pointer.x * 0.35 - item.slotGroup.rotation.y) * Math.min(1, dt * 4);
          item.slotGroup.rotation.x += (-pointer.y * 0.18 - item.slotGroup.rotation.x) * Math.min(1, dt * 4);
        } else {
          item.slotGroup.rotation.y += (0 - item.slotGroup.rotation.y) * lerpFactor;
          item.slotGroup.rotation.x += (0 - item.slotGroup.rotation.x) * lerpFactor;
        }

        item.diorama.update(t, dt, isHov ? 0.8 : 0);
      });
    },
    onAction(action, payload) {
      if (action === 'selectProject' && typeof payload === 'number') {
        activeProject = payload;
      }
    },
    onTheme(th) {
      floorMat.uniforms.uColor.value.set(th.a);
    },
    onResize(mob) {
      galleryStage.position.set(0, mob ? 0.65 : 0.15, 0);
      aresGroup.position.set(mob ? 2.2 : 4.2, 2.2, -9.5);
    }
  };
}
