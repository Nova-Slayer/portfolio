import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SECTORS, THEMES } from './data.js';
import { createStarfieldMaterial } from './shaders.js';

/**
 * Unified single-renderer Three.js Spatial Universe Engine.
 * Manages all 9 section 3D environments with lazy construction, visibility culling,
 * Catmull-Rom scroll camera choreography, interactive raycasting, and GPU cleanup.
 */
export class UniverseEngine {
  constructor(hostEl, options = {}) {
    this.hostEl = hostEl;
    this.onHoverTarget = options.onHoverTarget || (() => {});
    this.onSelectTarget = options.onSelectTarget || (() => {});
    this.onReady = options.onReady || (() => {});

    this.isMobile = window.innerWidth <= 960;
    this.isPortrait = (window.innerWidth / Math.max(1, window.innerHeight)) < 1.05;
    this.isCompact = this.isMobile;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    this.lite = this._readLiteFlag();

    this.disposables = new Set();
    this.sectors = [];
    this.sectionKeyframes = SECTORS.map((_, i) => i / (SECTORS.length - 1));
    this.scrollProgress = 0;
    this.scrollVelocity = 0;
    this.pulseStrength = 0;
    this.introFactor = 0.45;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, ndcX: -9, ndcY: -9 };
    this.hoveredHit = null;
    this.paused = false;
    this.contextLost = false;
    this.disposed = false;

    this.subCamOffset = new THREE.Vector3();
    this.subCamTargetOffset = new THREE.Vector3();
    this.subLookOffset = new THREE.Vector3();
    this.subLookTargetOffset = new THREE.Vector3();

    this.themeColors = { ...THEMES.nova };
    this.colA = new THREE.Color(THEMES.nova.a);
    this.colB = new THREE.Color(THEMES.nova.b);
    this.colC = new THREE.Color(THEMES.nova.c);

    this._raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._projVec = new THREE.Vector3();
    this._box3 = new THREE.Box3();
    this._camTargetPos = new THREE.Vector3();
    this._camTargetLook = new THREE.Vector3();
    this._lastRenderTime = 0;
    this._elapsed = 0;
    this._activeSectorIdx = 0;
    this._dirty = true;

    this._initRenderer();
    this._initLightingAndEnv();
    this._initStarfield();
    this._defineSpatialAnchors();
  }

  _readLiteFlag() {
    try {
      return /[?&]lite=1/.test(location.search) || localStorage.getItem('lite') === '1';
    } catch {
      return false;
    }
  }

  track(resource) {
    if (resource) this.disposables.add(resource);
    return resource;
  }

  _initRenderer() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !this.isCompact && !this.lite,
      powerPreference: 'high-performance',
      stencil: false
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.setClearColor(0x03040a, 1);

    this._updatePixelRatio();
    this.renderer.setSize(w, h, false);

    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.hostEl.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x03040a, 0.0042);

    this.camera = new THREE.PerspectiveCamera(this.isPortrait ? 52 : 44, w / h, 0.1, 220);
    this.camera.position.set(0, 0.4, 16);

    this._onContextLost = (e) => {
      e.preventDefault();
      this.contextLost = true;
    };
    this._onContextRestored = () => {
      this.contextLost = false;
      this._dirty = true;
    };
    this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
  }

  _updatePixelRatio() {
    const maxDpr = this.lite ? 1 : (this.isCompact ? 1.2 : 1.5);
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (this.renderer) this.renderer.setPixelRatio(this.dpr);
  }

  _initLightingAndEnv() {
    // Lightweight baked PMREM reflections for crisp metallic and physical glass materials
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    this.envTexture = this.track(envRT.texture);
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    this.ambientLight = new THREE.AmbientLight(0x8899cc, 0.55);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xeef4ff, 1.6);
    this.keyLight.position.set(-14, 18, 14);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x4dc8ff, 1.1);
    this.rimLight.position.set(16, -8, -12);
    this.scene.add(this.rimLight);

    this.sectorPointLight = new THREE.PointLight(0x4d7cff, 16, 42, 1.6);
    this.scene.add(this.sectorPointLight);
  }

  _initStarfield() {
    const count = this.lite ? 420 : (this.isMobile ? 750 : 1850);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const tints = new Float32Array(count);

    let s = 1337;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      // Distribute around the entire 9-sector cosmic corridor (-410 to +30 in Z)
      const angle = rand() * Math.PI * 2;
      const radius = 14 + Math.pow(rand(), 0.75) * 72;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.65;
      positions[i * 3 + 2] = 35 - rand() * 540;
      sizes[i] = 1.1 + Math.pow(rand(), 2.4) * 2.8;
      seeds[i] = rand();
      tints[i] = rand();
    }

    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

    this.starMat = this.track(createStarfieldMaterial(this.dpr));
    this.stars = new THREE.Points(geo, this.starMat);
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);
  }

  _defineSpatialAnchors() {
    const mob = this.isCompact;
    this.anchors = [
      { id: 'home', center: new THREE.Vector3(0, 0, 0), cam: new THREE.Vector3(mob ? 0 : 0.2, mob ? 0.45 : 0.2, mob ? 9.8 : 8.4), lookOffset: new THREE.Vector3(mob ? 0 : 0.55, mob ? 0.35 : 0.0, 0) },
      { id: 'preview', center: new THREE.Vector3(24, -3.0, -58), cam: new THREE.Vector3(24, mob ? -1.4 : -1.9, mob ? -45.5 : -48.0), lookOffset: new THREE.Vector3(0, mob ? 0.1 : 0.1, 0) },
      { id: 'about', center: new THREE.Vector3(-22, 2.5, -116), cam: new THREE.Vector3(mob ? -22 : -19.8, mob ? 3.7 : 2.8, mob ? -103.5 : -106.2), lookOffset: new THREE.Vector3(mob ? 0 : -0.8, 0.1, 0) },
      { id: 'skills', center: new THREE.Vector3(24, 0, -174), cam: new THREE.Vector3(24, mob ? 1.3 : 0.7, mob ? -158.0 : -162.5), lookOffset: new THREE.Vector3(0, mob ? 0.15 : 0.05, 0) },
      { id: 'projects', center: new THREE.Vector3(-24, -1.5, -232), cam: new THREE.Vector3(-24, mob ? 0.2 : -0.3, mob ? -216.5 : -220.4), lookOffset: new THREE.Vector3(0, 0.1, 0) },
      { id: 'journey', center: new THREE.Vector3(20, 2.5, -290), cam: new THREE.Vector3(17.4, mob ? 3.6 : 3.1, mob ? -277.5 : -280.4), lookOffset: new THREE.Vector3(0.4, 0.0, 0) },
      { id: 'focus', center: new THREE.Vector3(-20, 0.5, -348), cam: new THREE.Vector3(mob ? -20 : -18.2, mob ? 1.6 : 0.9, mob ? -335.0 : -338.6), lookOffset: new THREE.Vector3(mob ? 0 : -0.6, 0.1, 0) },
      { id: 'online', center: new THREE.Vector3(20, -1.0, -406), cam: new THREE.Vector3(20, mob ? 0.7 : 0.2, mob ? -392.8 : -396.0), lookOffset: new THREE.Vector3(0, 0.1, 0) },
      { id: 'contact', center: new THREE.Vector3(0, 0, -468), cam: new THREE.Vector3(0, mob ? 1.1 : 0.85, mob ? -455.2 : -457.6), lookOffset: new THREE.Vector3(0, 0.25, 0) }
    ];

    this.camPoints = this.anchors.map((a) => a.cam.clone());
    this.lookPoints = this.anchors.map((a) => a.center.clone().add(a.lookOffset));
  }

  _catmullVec3(pts, idxFloat, out) {
    const last = pts.length - 1;
    const k = Math.min(last - 1, Math.max(0, Math.floor(idxFloat)));
    const t = Math.min(1, Math.max(0, idxFloat - k));
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[Math.min(last, k + 1)];
    const p3 = pts[Math.min(last, k + 2)];
    const t2 = t * t;
    const t3 = t2 * t;
    out.set(
      0.5 * (2 * p1.x + (p2.x - p0.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (3 * p1.x - p0.x - 3 * p2.x + p3.x) * t3),
      0.5 * (2 * p1.y + (p2.y - p0.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (3 * p1.y - p0.y - 3 * p2.y + p3.y) * t3),
      0.5 * (2 * p1.z + (p2.z - p0.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (3 * p1.z - p0.z - 3 * p2.z + p3.z) * t3)
    );
    return out;
  }

  registerSectors(builders) {
    this.sectors = builders.map((builder, idx) => ({
      id: this.anchors[idx].id,
      anchor: this.anchors[idx],
      builder,
      instance: null,
      group: null,
      interactables: [],
      built: false
    }));

    // Build Sector 0 immediately so Hero core renders on first reveal
    this.ensureBuilt(0);
    this.render(performance.now(), false);
    this.onReady();
  }

  ensureBuilt(idx) {
    const slot = this.sectors[idx];
    if (!slot || slot.built) return;
    slot.built = true;

    const group = new THREE.Group();
    group.position.copy(slot.anchor.center);
    group.visible = false;
    this.scene.add(group);
    slot.group = group;

    const ctx = {
      scene: this.scene,
      group,
      anchor: slot.anchor,
      isMobile: this.isCompact,
      isPortrait: this.isPortrait,
      lite: this.lite,
      reducedMotion: this.reducedMotion,
      theme: { a: this.themeColors.a, b: this.themeColors.b, c: this.themeColors.c },
      track: (res) => this.track(res),
      registerInteractable: (obj, meta) => {
        obj.userData = { ...obj.userData, ...meta, sectorId: slot.id };
        slot.interactables.push(obj);
      }
    };

    slot.instance = slot.builder(ctx);
    if (slot.instance && slot.instance.onTheme) {
      slot.instance.onTheme(this.themeColors);
    }
  }

  prewarmNextSector() {
    for (let i = 0; i < this.sectors.length; i++) {
      if (!this.sectors[i].built) {
        this.ensureBuilt(i);
        return true;
      }
    }
    return false;
  }

  setSectionKeyframes(kfs) {
    if (Array.isArray(kfs) && kfs.length === this.anchors.length) {
      this.sectionKeyframes = kfs;
      this._dirty = true;
    }
  }

  setScrollState(progress, velocity) {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
    this.scrollVelocity = velocity;
    this._dirty = true;
  }

  setPointer(tx, ty, clientX, clientY) {
    this.pointer.tx = tx;
    this.pointer.ty = ty;
    if (clientX != null && clientY != null) {
      this.pointer.ndcX = (clientX / this.width) * 2 - 1;
      this.pointer.ndcY = -((clientY / this.height) * 2 - 1);
    }
    this._dirty = true;
  }

  setSubFocus(camOffset, lookOffset) {
    this.subCamTargetOffset.copy(camOffset);
    this.subLookTargetOffset.copy(lookOffset);
    this._dirty = true;
  }

  clearSubFocus() {
    this.subCamTargetOffset.set(0, 0, 0);
    this.subLookTargetOffset.set(0, 0, 0);
    this._dirty = true;
  }

  notifySectionAction(sectorId, action, payload) {
    const slot = this.sectors.find((s) => s.id === sectorId);
    if (slot && slot.instance && slot.instance.onAction) {
      slot.instance.onAction(action, payload);
      this._dirty = true;
    }
  }

  triggerPulse(clientX, clientY) {
    this.pulseStrength = 1.0;
    this._dirty = true;
    if (clientX != null && clientY != null) {
      const hit = this.pickAt(clientX, clientY);
      if (hit && hit.object) {
        const targetObj = this._findInteractRoot(hit.object);
        if (targetObj && targetObj.userData.onClick) {
          targetObj.userData.onClick(targetObj.userData);
          return true;
        }
      }
    }
    return false;
  }

  setTheme(themeObj) {
    this.themeColors = { ...themeObj };
    this.colA.set(themeObj.a);
    this.colB.set(themeObj.b);
    this.colC.set(themeObj.c);
    this.starMat.uniforms.uAccent.value.copy(this.colC);
    this.rimLight.color.copy(this.colC);
    for (const s of this.sectors) {
      if (s.built && s.instance && s.instance.onTheme) {
        s.instance.onTheme(this.themeColors);
      }
    }
    this._dirty = true;
  }

  setLite(on) {
    this.lite = !!on;
    this._updatePixelRatio();
    this.renderer.setSize(this.width, this.height, false);
    this.starMat.uniforms.uDpr.value = this.dpr;
    for (const s of this.sectors) {
      if (s.built && s.instance && s.instance.onLite) {
        s.instance.onLite(this.lite);
      }
    }
    this._dirty = true;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!this.finePointer && w === this.width && Math.abs(h - this.height) < 160) return;

    this.width = w;
    this.height = h;
    this.isMobile = w <= 960;
    this.isPortrait = (w / Math.max(1, h)) < 1.05;
    this.isCompact = this.isMobile;
    this._updatePixelRatio();
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = this.isPortrait ? 52 : 44;
    this.camera.updateProjectionMatrix();
    this.starMat.uniforms.uDpr.value = this.dpr;
    this._defineSpatialAnchors();
    for (const s of this.sectors) {
      if (s.built && s.group) {
        s.group.position.copy(this.anchors[this.sectors.indexOf(s)].center);
        if (s.instance && s.instance.onResize) s.instance.onResize(this.isCompact, this.isPortrait);
      }
    }
    this._dirty = true;
  }

  _findInteractRoot(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.interactId) return cur;
      cur = cur.parent;
    }
    return null;
  }

  pickAt(clientX, clientY) {
    if (this.contextLost || !this.sectors.length) return null;
    this._ndc.set((clientX / this.width) * 2 - 1, -((clientY / this.height) * 2 - 1));
    this._raycaster.setFromCamera(this._ndc, this.camera);

    const activeSlot = this.sectors[this._activeSectorIdx];
    const pool = [];
    if (activeSlot && activeSlot.group && activeSlot.group.visible) {
      pool.push(...activeSlot.interactables);
    }
    if (!pool.length) return null;

    const hits = this._raycaster.intersectObjects(pool, true);
    return hits.length ? hits[0] : null;
  }

  _updateHoverRaycast() {
    if (!this.finePointer || this.reducedMotion || this.pointer.ndcX < -1.5) return;
    const activeSlot = this.sectors[this._activeSectorIdx];
    if (!activeSlot || !activeSlot.group || !activeSlot.group.visible || !activeSlot.interactables.length) {
      if (this.hoveredHit) {
        this.hoveredHit = null;
        this.onHoverTarget(null);
      }
      return;
    }

    this._ndc.set(this.pointer.ndcX, this.pointer.ndcY);
    this._raycaster.setFromCamera(this._ndc, this.camera);
    const hits = this._raycaster.intersectObjects(activeSlot.interactables, true);

    if (hits.length) {
      const rootObj = this._findInteractRoot(hits[0].object);
      if (rootObj) {
        this._box3.setFromObject(rootObj);
        const center = this._box3.getCenter(this._projVec);
        center.project(this.camera);
        const screenX = (center.x * 0.5 + 0.5) * this.width;
        const screenY = (-center.y * 0.5 + 0.5) * this.height;
        const sizeVec = this._box3.getSize(new THREE.Vector3());
        const dist = Math.max(2, this.camera.position.distanceTo(this._box3.getCenter(new THREE.Vector3())));
        const pxSize = Math.min(260, Math.max(54, (Math.max(sizeVec.x, sizeVec.y) * this.height) / dist * 0.95));

        this.hoveredHit = {
          id: rootObj.userData.interactId,
          label: rootObj.userData.label || 'NODE',
          type: rootObj.userData.interactType || 'object',
          rect: { left: screenX - pxSize * 0.5, top: screenY - pxSize * 0.5, width: pxSize, height: pxSize },
          object: rootObj
        };
        this.onHoverTarget(this.hoveredHit);
        return;
      }
    }

    if (this.hoveredHit) {
      this.hoveredHit = null;
      this.onHoverTarget(null);
    }
  }

  _computeContinuousIndex(p) {
    const kfs = this.sectionKeyframes;
    const last = kfs.length - 1;
    if (p <= kfs[0]) return 0;
    if (p >= kfs[last]) return last;
    for (let i = 0; i < last; i++) {
      if (p >= kfs[i] && p <= kfs[i + 1]) {
        const span = Math.max(0.0001, kfs[i + 1] - kfs[i]);
        return i + (p - kfs[i]) / span;
      }
    }
    return 0;
  }

  render(nowMs, isSheetOpen) {
    if (this.disposed || this.paused || this.contextLost || isSheetOpen || document.hidden) return;

    const minInterval = this.lite || this.isMobile ? 28 : 15;
    if (!this.reducedMotion && nowMs - this._lastRenderTime < minInterval) return;

    const rawDt = this._lastRenderTime ? (nowMs - this._lastRenderTime) / 1000 : 0.016;
    const dt = Math.min(rawDt, 0.05);
    this._lastRenderTime = nowMs;

    if (this.reducedMotion && !this._dirty) return;
    this._dirty = false;

    if (!this.reducedMotion) {
      this._elapsed += dt;
    }

    // Smooth pointer & pulse decay
    const pLerp = 1 - Math.exp(-dt * 6);
    this.pointer.x += (this.pointer.tx - this.pointer.x) * pLerp;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * pLerp;
    this.pulseStrength *= Math.exp(-dt * 2.5);
    if (this.pulseStrength < 0.005) this.pulseStrength = 0;

    this.subCamOffset.lerp(this.subCamTargetOffset, 1 - Math.exp(-dt * 5.2));
    this.subLookOffset.lerp(this.subLookTargetOffset, 1 - Math.exp(-dt * 5.2));

    const exactIdx = this._computeContinuousIndex(this.scrollProgress);
    this._activeSectorIdx = Math.round(exactIdx);

    // Ensure nearby sectors are built lazily without stalling
    for (let i = 0; i < this.sectors.length; i++) {
      const distIdx = Math.abs(i - exactIdx);
      if (distIdx <= 1.65 && !this.sectors[i].built) {
        this.ensureBuilt(i);
      }
    }

    // Exact per-sector Catmull-Rom choreography (zero arc-length drift!)
    this._catmullVec3(this.camPoints, exactIdx, this._camTargetPos);
    this._catmullVec3(this.lookPoints, exactIdx, this._camTargetLook);

    // Intro dive easing + parallax + contact final orbital sweep
    const introZ = (1 - this.introFactor) * 14;
    this._camTargetPos.z += introZ;

    if (exactIdx > 7.4) {
      const orbitT = Math.min(1, (exactIdx - 7.4) / 0.6);
      const ang = orbitT * 0.48 + (this.reducedMotion ? 0 : Math.sin(this._elapsed * 0.18) * 0.14);
      const center = this.anchors[8].center;
      const dx = this._camTargetPos.x - center.x;
      const dz = this._camTargetPos.z - center.z;
      this._camTargetPos.x = center.x + dx * Math.cos(ang) + dz * Math.sin(ang);
      this._camTargetPos.z = center.z - dx * Math.sin(ang) + dz * Math.cos(ang);
    }

    // Journey spline flight camera progression inside sector 5
    if (exactIdx > 4.2 && exactIdx < 5.8) {
      const journeyLocal = Math.min(1, Math.max(0, exactIdx - 4.5));
      this._camTargetPos.x += Math.sin(journeyLocal * Math.PI) * 2.4;
      this._camTargetPos.z -= journeyLocal * 4.5;
    }

    const driftX = this.reducedMotion ? 0 : Math.sin(this._elapsed * 0.25) * 0.24;
    const driftY = this.reducedMotion ? 0 : Math.cos(this._elapsed * 0.21) * 0.16;
    const px = this.pointer.x * (this.isMobile ? 0.22 : 0.72);
    const py = this.pointer.y * (this.isMobile ? 0.16 : 0.48);

    this.camera.position.copy(this._camTargetPos).add(this.subCamOffset);
    this.camera.position.x += px + driftX;
    this.camera.position.y += py + driftY;

    this._camTargetLook.add(this.subLookOffset);
    this.camera.lookAt(this._camTargetLook);
    this.camera.rotation.z += Math.min(0.12, Math.max(-0.12, this.scrollVelocity * 0.000035));

    // Update atmospheric point light toward active sector
    const activeAnchor = this.anchors[this._activeSectorIdx];
    this.sectorPointLight.position.set(activeAnchor.center.x + 2, activeAnchor.center.y + 3, activeAnchor.center.z + 6);
    this.sectorPointLight.color.lerp(this.colA, 0.08);

    // Update Starfield
    this.starMat.uniforms.uTime.value = this._elapsed;
    this.starMat.uniforms.uWarp.value = Math.min(2.5, Math.abs(this.scrollVelocity) * 0.0012);

    // Update only visible sectors (|i - exactIdx| <= 0.92), cull all others cleanly
    for (let i = 0; i < this.sectors.length; i++) {
      const slot = this.sectors[i];
      if (!slot.built || !slot.group) continue;
      const d = Math.abs(i - exactIdx);
      const isVisible = d <= 0.92;
      slot.group.visible = isVisible;
      if (isVisible && slot.instance && slot.instance.update) {
        const localFrac = Math.max(-1, Math.min(1, exactIdx - i));
        slot.instance.update({
          dt,
          t: this._elapsed,
          local: localFrac,
          proximity: Math.max(0, 1 - d),
          pointer: this.pointer,
          pulse: this.pulseStrength,
          hoveredId: this.hoveredHit ? this.hoveredHit.id : null
        });
      }
    }

    this._updateHoverRaycast();
    this.renderer.render(this.scene, this.camera);
  }

  getActiveSectorIndex() {
    return this._activeSectorIdx;
  }

  getStats() {
    let visibleCount = 0;
    for (const s of this.sectors) {
      if (s.group && s.group.visible) visibleCount++;
    }
    return {
      calls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      visibleSectors: visibleCount,
      dpr: this.dpr
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored);
    for (const item of this.disposables) {
      try {
        if (item && typeof item.dispose === 'function') item.dispose();
      } catch {
        // Ignore already-disposed GPU handles
      }
    }
    this.disposables.clear();
    this.renderer.dispose();
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}
