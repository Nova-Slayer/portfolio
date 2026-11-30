import * as THREE from 'three';
import { PROJECTS } from './data.js';
import {
  createCorePlasmaMaterial,
  createCoronaMaterial,
  createSpatialGridMaterial,
  createTerraPlanetMaterial
} from './shaders.js';

function makePreviewCanvasTexture(proj, accentHex, track) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 340;
  const ctx = cv.getContext('2d');

  // Deep obsidian panel background
  ctx.fillStyle = '#090d20';
  ctx.fillRect(0, 0, cv.width, cv.height);

  // Subtle top corner glow
  const grad = ctx.createRadialGradient(440, 24, 10, 440, 24, 340);
  grad.addColorStop(0, `rgba(${proj.c}, 0.42)`);
  grad.addColorStop(1, 'rgba(9, 13, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cv.width, cv.height);

  // Frame border
  ctx.strokeStyle = `rgba(${proj.c}, 0.65)`;
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);

  // Header bar dots
  ctx.fillStyle = `rgb(${proj.c})`;
  ctx.beginPath();
  ctx.arc(34, 34, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.arc(52, 34, 5, 0, Math.PI * 2);
  ctx.arc(70, 34, 5, 0, Math.PI * 2);
  ctx.fill();

  // Year / Status tag
  ctx.fillStyle = accentHex;
  ctx.font = '600 18px monospace';
  ctx.fillText(`${proj.y} // ${proj.status}`, 30, 88);

  // Project Title
  ctx.fillStyle = '#f4f6ff';
  ctx.font = '700 40px sans-serif';
  ctx.fillText(proj.n, 30, 145);

  // Geometric blueprint wireframe schematic on panel
  ctx.strokeStyle = `rgba(${proj.c}, 0.55)`;
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 180, 200, 110);
  ctx.fillStyle = `rgba(${proj.c}, 0.14)`;
  ctx.fillRect(30, 180, 200, 110);

  ctx.fillStyle = 'rgba(220, 230, 255, 0.72)';
  ctx.fillRect(46, 204, 110, 8);
  ctx.fillStyle = 'rgba(220, 230, 255, 0.25)';
  ctx.fillRect(46, 226, 150, 8);
  ctx.fillRect(46, 248, 86, 8);

  // Right nodes schematic
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(320 + i * 58, 225 + (i % 2 ? -24 : 20), 14, 0, Math.PI * 2);
    ctx.fillStyle = i === 1 ? `rgb(${proj.c})` : 'rgba(255,255,255,0.2)';
    ctx.fill();
    ctx.strokeStyle = `rgb(${proj.c})`;
    ctx.stroke();
  }

  const tex = track(new THREE.CanvasTexture(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ============================================================================
 * SECTOR 01 — HOME / HERO (SOL: Quantum Energy Core & Astrolabe)
 * ============================================================================ */
export function buildHeroScene(ctx) {
  const { group, isMobile, isPortrait, lite, theme, track, registerInteractable } = ctx;
  const heroX = (mob, port) => (mob ? 0 : port ? 1.25 : 2.35);
  const root = new THREE.Group();
  root.position.set(heroX(isMobile, isPortrait), isMobile ? 1.5 : 0.05, 0);
  group.add(root);

  const seg = isMobile || lite ? 28 : 48;
  const coreGeo = track(new THREE.SphereGeometry(1.52, seg, Math.round(seg * 0.75)));
  const coreMat = track(createCorePlasmaMaterial(theme.a, theme.b, theme.c));
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  root.add(coreMesh);

  let coreImpulse = 0;
  registerInteractable(coreMesh, {
    interactId: 'hero-core',
    interactType: 'core',
    label: 'NOVA ENERGY CORE',
    onClick: () => {
      coreImpulse = 1.0;
      if (window.__toast) window.__toast('ENERGY CORE HARMONIC PULSE');
    }
  });

  // Volumetric Corona Glow Halo
  const coronaGeo = track(new THREE.PlaneGeometry(7.6, 7.6));
  const coronaMat = track(createCoronaMaterial(theme.c, 0.94));
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  coronaMesh.position.z = -0.35;
  root.add(coronaMesh);

  // Counter-rotating machined titanium containment rings
  const ringMat = track(new THREE.MeshStandardMaterial({
    color: 0x161c34,
    metalness: 0.9,
    roughness: 0.22
  }));
  const accentEmissiveMat = track(new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.c),
    emissive: new THREE.Color(theme.c),
    emissiveIntensity: 1.4,
    roughness: 0.25
  }));

  const rings = [];
  const ringConfigs = [
    { r: 2.05, tube: 0.036, tiltX: 0.55, tiltY: 0.2, speed: 0.36 },
    { r: 2.52, tube: 0.028, tiltX: -0.78, tiltY: 0.45, speed: -0.26 },
    { r: 3.05, tube: 0.022, tiltX: 1.18, tiltY: -0.35, speed: 0.18 }
  ];

  ringConfigs.forEach((cfg, idx) => {
    const rGroup = new THREE.Group();
    rGroup.rotation.set(cfg.tiltX, cfg.tiltY, 0);
    const tGeo = track(new THREE.TorusGeometry(cfg.r, cfg.tube, 14, isMobile ? 64 : 112));
    const tMesh = new THREE.Mesh(tGeo, ringMat);
    rGroup.add(tMesh);

    // Precision glowing nodes along ring
    const nodeGeo = track(new THREE.OctahedronGeometry(0.085, 0));
    for (let n = 0; n < 3; n++) {
      const a = (n / 3) * Math.PI * 2 + idx;
      const node = new THREE.Mesh(nodeGeo, accentEmissiveMat);
      node.position.set(Math.cos(a) * cfg.r, Math.sin(a) * cfg.r, 0);
      rGroup.add(node);
    }
    root.add(rGroup);
    rings.push({ group: rGroup, speed: cfg.speed });
  });

  // Instanced floating geometric prism pylons orbiting the core
  const pylonCount = lite ? 12 : (isMobile ? 16 : 28);
  const pylonGeo = track(new THREE.OctahedronGeometry(0.11, 0));
  const pylonMat = track(new THREE.MeshStandardMaterial({
    color: 0x222c4d,
    metalness: 0.85,
    roughness: 0.2,
    emissive: new THREE.Color(theme.a),
    emissiveIntensity: 0.35
  }));
  const pylons = new THREE.InstancedMesh(pylonGeo, pylonMat, pylonCount);
  const pylonData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < pylonCount; i++) {
    const angle = (i / pylonCount) * Math.PI * 2;
    const rad = 3.55 + (i % 3) * 0.55;
    const yOff = ((i % 5) - 2) * 0.42;
    pylonData.push({ angle, rad, yOff, speed: 0.14 + (i % 4) * 0.04, scale: 0.7 + (i % 3) * 0.35 });
  }
  root.add(pylons);

  return {
    update({ dt, t, pointer, pulse, hoveredId }) {
      const isHovered = hoveredId === 'hero-core';
      coreImpulse *= Math.exp(-dt * 2.4);
      const totalPulse = Math.min(1.4, pulse + coreImpulse);

      coreMat.uniforms.uTime.value = t;
      coreMat.uniforms.uPulse.value = totalPulse;
      coreMat.uniforms.uHover.value += ((isHovered ? 1 : 0) - coreMat.uniforms.uHover.value) * Math.min(1, dt * 6);

      coronaMat.uniforms.uTime.value = t;
      coronaMat.uniforms.uPulse.value = totalPulse;
      coronaMesh.lookAt(ctx.scene.position.x + pointer.x * 2, ctx.scene.position.y + pointer.y * 2, 12);

      const spinBoost = 1 + totalPulse * 2.2 + (isHovered ? 0.7 : 0);
      rings.forEach((r, idx) => {
        r.group.rotation.z += dt * r.speed * spinBoost;
        r.group.rotation.x += Math.sin(t * 0.3 + idx) * dt * 0.08;
      });

      for (let i = 0; i < pylonCount; i++) {
        const pd = pylonData[i];
        const a = pd.angle + t * pd.speed;
        const r = pd.rad + totalPulse * 0.45;
        dummy.position.set(Math.cos(a) * r, pd.yOff + Math.sin(t * 0.9 + i) * 0.18, Math.sin(a) * r);
        dummy.rotation.set(t * 0.5 + i, t * 0.7 + i, 0);
        dummy.scale.setScalar(pd.scale);
        dummy.updateMatrix();
        pylons.setMatrixAt(i, dummy.matrix);
      }
      pylons.instanceMatrix.needsUpdate = true;

      root.rotation.y += (pointer.x * 0.28 - root.rotation.y) * Math.min(1, dt * 3.5);
      root.rotation.x += (-pointer.y * 0.18 - root.rotation.x) * Math.min(1, dt * 3.5);
    },
    onTheme(th) {
      coreMat.uniforms.uColA.value.set(th.a);
      coreMat.uniforms.uColB.value.set(th.b);
      coreMat.uniforms.uColC.value.set(th.c);
      coronaMat.uniforms.uColor.value.set(th.c);
      accentEmissiveMat.color.set(th.c);
      accentEmissiveMat.emissive.set(th.c);
      pylonMat.emissive.set(th.a);
    },
    onResize(mob, port) {
      root.position.set(heroX(mob, port), mob ? 1.5 : 0.05, 0);
    }
  };
}

/* ============================================================================
 * SECTOR 02 — PREVIEW (DECK: Floating 3D Portfolio Showcase Rig)
 * ============================================================================ */
export function buildPreviewScene(ctx) {
  const { group, isMobile, theme, track, registerInteractable } = ctx;
  const rig = new THREE.Group();
  rig.position.set(0, isMobile ? 0.7 : 0.15, 0);
  group.add(rig);

  // Perspective spatial floor grid beneath the showcase rig
  const gridGeo = track(new THREE.PlaneGeometry(14, 14));
  const gridMat = track(createSpatialGridMaterial(theme.a));
  const gridMesh = new THREE.Mesh(gridGeo, gridMat);
  gridMesh.rotation.x = -Math.PI * 0.5;
  gridMesh.position.y = -2.35;
  group.add(gridMesh);

  // Precision machined outer slate frame
  const frameW = isMobile ? 4.1 : 6.2;
  const frameH = isMobile ? 2.5 : 3.6;
  const frameMat = track(new THREE.MeshStandardMaterial({
    color: 0x10162b,
    metalness: 0.88,
    roughness: 0.25
  }));
  const trimMat = track(new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.c),
    emissive: new THREE.Color(theme.c),
    emissiveIntensity: 0.7,
    metalness: 0.6,
    roughness: 0.3
  }));

  const backing = new THREE.Mesh(track(new THREE.BoxGeometry(frameW, frameH, 0.14)), frameMat);
  rig.add(backing);

  // Metallic rail bars top and bottom
  const railGeo = track(new THREE.BoxGeometry(frameW + 0.16, 0.05, 0.2));
  const topRail = new THREE.Mesh(railGeo, trimMat);
  topRail.position.y = frameH * 0.5;
  const botRail = new THREE.Mesh(railGeo, trimMat);
  botRail.position.y = -frameH * 0.5;
  rig.add(topRail, botRail);

  // 3 floating holographic project display tablets rising in Z depth
  const tiles = [];
  const cardW = isMobile ? 1.12 : 1.78;
  const cardH = isMobile ? 1.56 : 2.35;
  const spacing = isMobile ? 1.28 : 1.98;

  PROJECTS.forEach((proj, idx) => {
    const tileGroup = new THREE.Group();
    const xPos = (idx - 1) * spacing;
    tileGroup.position.set(xPos, 0, 0.32 + idx * 0.14);

    const tex = makePreviewCanvasTexture(proj, theme.c, track);
    const faceMat = track(new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.26,
      metalness: 0.18,
      emissive: new THREE.Color(`rgb(${proj.c})`),
      emissiveIntensity: 0.18
    }));
    const bodyMat = track(new THREE.MeshStandardMaterial({
      color: 0x0b1022,
      metalness: 0.85,
      roughness: 0.25
    }));

    const slab = new THREE.Mesh(
      track(new THREE.BoxGeometry(cardW, cardH, 0.08)),
      [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]
    );
    tileGroup.add(slab);

    registerInteractable(slab, {
      interactId: `preview-${proj.id}`,
      interactType: 'preview-card',
      label: `PREVIEW // ${proj.n.toUpperCase()}`,
      onClick: () => {
        if (window.__goTo) window.__goTo('#projects');
        if (window.__selectProject) window.__selectProject(idx);
      }
    });

    rig.add(tileGroup);
    tiles.push({ group: tileGroup, baseZ: 0.32 + idx * 0.12, faceMat, idx });
  });

  return {
    update({ dt, t, local, pointer, hoveredId }) {
      gridMat.uniforms.uTime.value = t;
      // Scroll-driven container tilt: starts leaned back at -0.42 rad and flattens smoothly as it enters center
      const tiltTarget = Math.max(-0.48, Math.min(0.28, -local * 0.65));
      rig.rotation.x += (tiltTarget - pointer.y * 0.1 - rig.rotation.x) * Math.min(1, dt * 4.5);
      rig.rotation.y += (pointer.x * 0.18 - rig.rotation.y) * Math.min(1, dt * 4.5);

      tiles.forEach((tile) => {
        const isHov = hoveredId === `preview-${PROJECTS[tile.idx].id}`;
        const targetZ = tile.baseZ + (isHov ? 0.55 : Math.sin(t * 1.1 + tile.idx) * 0.07);
        tile.group.position.z += (targetZ - tile.group.position.z) * Math.min(1, dt * 6);
        tile.faceMat.emissiveIntensity += ((isHov ? 0.55 : 0.18) - tile.faceMat.emissiveIntensity) * Math.min(1, dt * 6);
      });
    },
    onTheme(th) {
      gridMat.uniforms.uColor.value.set(th.a);
      trimMat.color.set(th.c);
      trimMat.emissive.set(th.c);
    },
    onResize(mob) {
      rig.position.set(0, mob ? 0.7 : 0.15, 0);
    }
  };
}

/* ============================================================================
 * SECTOR 03 — ABOUT (TERRA: Procedural Earth Observatory + Identity Monolith)
 * ============================================================================ */
export function buildAboutScene(ctx) {
  const { group, isMobile, lite, theme, track, registerInteractable } = ctx;

  // Background Terra Planet
  const planetGroup = new THREE.Group();
  planetGroup.position.set(isMobile ? -1.4 : -2.6, isMobile ? 1.5 : 0.15, -2.5);
  group.add(planetGroup);

  const terraMat = track(createTerraPlanetMaterial(theme.c));
  const terraMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.05, lite ? 24 : 44, lite ? 18 : 32)),
    terraMat
  );
  planetGroup.add(terraMesh);

  // Orbiting Moon Satellite
  const moonMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.28, 18, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0x9aa4c2, roughness: 0.85, metalness: 0.1 }))
  );
  planetGroup.add(moonMesh);

  // Foreground Interactive Developer Identity Monolith ("CK // 18")
  const monoGroup = new THREE.Group();
  monoGroup.position.set(isMobile ? 0.7 : 2.1, isMobile ? 0.9 : 0.05, 0.8);
  group.add(monoGroup);

  const obsidianMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x0e1326,
    metalness: 0.78,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12
  }));
  const edgeWireMat = track(new THREE.MeshBasicMaterial({
    color: new THREE.Color(theme.c),
    wireframe: true,
    transparent: true,
    opacity: 0.55
  }));

  const corePoly = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.95, 0)), obsidianMat);
  const cagePoly = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.24, 1)), edgeWireMat);
  const haloRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.52, 0.025, 12, 64)),
    track(new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.a),
      emissive: new THREE.Color(theme.a),
      emissiveIntensity: 1.1
    }))
  );
  haloRing.rotation.x = Math.PI * 0.36;

  monoGroup.add(corePoly, cagePoly, haloRing);

  let flipSpinTarget = 0;
  registerInteractable(monoGroup, {
    interactId: 'about-monolith',
    interactType: 'identity',
    label: 'PILOT IDENTITY // FLIP',
    onClick: () => {
      flipSpinTarget += Math.PI;
      const flipBtn = document.querySelector('.idc .idc-flip');
      if (flipBtn) flipBtn.click();
    }
  });

  return {
    update({ dt, t, pointer, hoveredId }) {
      terraMat.uniforms.uTime.value = t;
      terraMesh.rotation.y += dt * 0.09;

      const moonAng = t * 0.42;
      moonMesh.position.set(Math.cos(moonAng) * 3.1, Math.sin(moonAng * 0.6) * 0.5, Math.sin(moonAng) * 3.1);

      const isHov = hoveredId === 'about-monolith';
      const targetScale = isHov ? 1.12 : 1.0;
      monoGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 6));

      corePoly.rotation.y += dt * 0.35;
      corePoly.rotation.x = Math.sin(t * 0.45) * 0.16;
      cagePoly.rotation.y -= dt * 0.22;
      cagePoly.rotation.z += dt * 0.14;
      haloRing.rotation.z += dt * 0.45;

      // Synced flip rotation + pointer tilt
      monoGroup.rotation.y += (flipSpinTarget + pointer.x * 0.45 - monoGroup.rotation.y) * Math.min(1, dt * 4.5);
      monoGroup.rotation.x += (-pointer.y * 0.28 - monoGroup.rotation.x) * Math.min(1, dt * 4.5);
    },
    onAction(action) {
      if (action === 'flip') {
        flipSpinTarget += Math.PI;
      }
    },
    onTheme(th) {
      terraMat.uniforms.uAtmCol.value.set(th.c);
      edgeWireMat.color.set(th.c);
      haloRing.material.color.set(th.a);
      haloRing.material.emissive.set(th.a);
    },
    onResize(mob) {
      planetGroup.position.set(mob ? -1.4 : -2.6, mob ? 1.5 : 0.15, -2.5);
      monoGroup.position.set(mob ? 0.7 : 2.1, mob ? 0.9 : 0.05, 0.8);
    }
  };
}
