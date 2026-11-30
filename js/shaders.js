import * as THREE from 'three';

/**
 * Shared procedural 3D noise GLSL snippet used across planet, plasma, and accretion shaders.
 */
const NOISE_GLSL = `
float hash31(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}
float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.04 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return v * 1.14;
}
float fbm4(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.04 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return v;
}
`;

export function createCorePlasmaMaterial(colA, colB, colC) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uHover: { value: 0 },
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
      uColC: { value: new THREE.Color(colC) }
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPulse;
      uniform float uHover;
      varying vec3 vNormalW;
      varying vec3 vPosL;
      varying vec3 vViewDir;
      ${NOISE_GLSL}
      void main() {
        vPosL = position;
        float n = vnoise(normal * 3.0 + vec3(uTime * 0.22, -uTime * 0.16, uTime * 0.14));
        float disp = (n - 0.5) * (0.14 + uPulse * 0.16 + uHover * 0.06);
        vec3 displaced = position + normal * disp;
        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uTime;
      uniform float uPulse;
      uniform float uHover;
      uniform vec3 uColA;
      uniform vec3 uColB;
      uniform vec3 uColC;
      varying vec3 vNormalW;
      varying vec3 vPosL;
      varying vec3 vViewDir;
      ${NOISE_GLSL}
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float nv = max(dot(N, V), 0.0);
        vec3 p = normalize(vPosL) * 2.8;
        float flow1 = fbm3(p + vec3(uTime * 0.18, -uTime * 0.11, 0.0));
        float flow2 = fbm3(p * 2.0 - vec3(0.0, uTime * 0.24, uTime * 0.15) + flow1 * 1.3);
        float filament = smoothstep(0.42, 0.78, flow2);
        vec3 deepCore = mix(vec3(0.03, 0.04, 0.11), uColB * 0.72, flow1);
        vec3 plasma = mix(deepCore, uColA * 1.25, filament * 0.8);
        float fresnel = pow(1.0 - nv, 2.35);
        vec3 rim = mix(uColC, vec3(0.95, 0.98, 1.0), 0.25) * fresnel * (1.35 + uHover * 0.55 + uPulse * 0.9);
        float coreFlare = smoothstep(0.62, 0.92, flow1 * flow2 * 1.9) * (0.55 + uPulse * 0.8);
        vec3 col = plasma + rim + uColC * coreFlare;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

export function createCoronaMaterial(colorHex, intensity = 0.75) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform float uTime;
      uniform float uPulse;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;
        float ang = atan(vUv.y, vUv.x);
        float rays = 0.88 + 0.12 * sin(ang * 6.0 + uTime * 0.45) * cos(ang * 4.0 - uTime * 0.35);
        float glow = exp(-r * r * 5.2) * (1.0 - smoothstep(0.58, 1.0, r));
        float pulseRing = exp(-pow((r - (0.35 + (1.0 - uPulse) * 0.55)) * 11.0, 2.0)) * uPulse * 0.9;
        vec3 col = uColor * (glow * rays * uIntensity + pulseRing);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

export function createTerraPlanetMaterial(accentHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightDir: { value: new THREE.Vector3(-0.6, 0.48, 0.72).normalize() },
      uAtmCol: { value: new THREE.Color(accentHex) }
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vLocal;
      varying vec3 vViewDir;
      void main() {
        vLocal = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uTime;
      uniform vec3 uLightDir;
      uniform vec3 uAtmCol;
      varying vec3 vNormalW;
      varying vec3 vLocal;
      varying vec3 vViewDir;
      ${NOISE_GLSL}
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uLightDir);
        vec3 d = normalize(vLocal);
        float h = fbm4(d * 2.5 + 4.0) * 0.8 + fbm4(d * 6.2 + 8.0) * 0.2;
        float lat = abs(d.y);
        float land = smoothstep(0.515, 0.545, h);
        vec3 ocean = mix(vec3(0.015, 0.06, 0.2), vec3(0.04, 0.18, 0.42), smoothstep(0.32, 0.52, h));
        vec3 biome = mix(vec3(0.11, 0.29, 0.16), vec3(0.34, 0.31, 0.22), smoothstep(0.55, 0.66, h));
        float ice = smoothstep(0.8, 0.92, lat + (h - 0.5) * 0.22);
        vec3 surf = mix(ocean, biome, land);
        surf = mix(surf, vec3(0.88, 0.94, 1.0), ice);

        float cloudNoise = fbm4(d * 3.4 + vec3(uTime * 0.025, 0.0, -uTime * 0.018));
        float clouds = smoothstep(0.49, 0.77, cloudNoise);

        float ndl = dot(N, L);
        float diff = clamp((ndl + 0.14) / 1.14, 0.0, 1.0);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 64.0) * (1.0 - land) * 0.55 * diff;

        vec3 lit = surf * (0.05 + diff * 1.12) + vec3(0.85, 0.94, 1.0) * spec;
        lit = mix(lit, vec3(0.95, 0.97, 1.0) * (0.06 + diff * 1.05), clouds * 0.72);

        // City lights on the night hemisphere
        float lights = land * (1.0 - ice) * smoothstep(0.64, 0.82, fbm4(d * 14.0 + 3.0));
        lit += vec3(1.0, 0.74, 0.36) * lights * (1.0 - smoothstep(-0.1, 0.25, ndl)) * (1.0 - clouds * 0.85) * 0.95;

        float nv = max(dot(N, V), 0.0);
        float atm = pow(1.0 - nv, 3.0) * (0.28 + 0.85 * max(ndl + 0.2, 0.0));
        vec3 col = lit + uAtmCol * atm * 0.95;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

export function createSingularityCoreMaterial(rimHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uRim: { value: new THREE.Color(rimHex) }
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform float uTime;
      uniform float uPulse;
      uniform vec3 uRim;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        float nv = max(dot(normalize(vNormalW), normalize(vViewDir)), 0.0);
        float photonRing = pow(1.0 - nv, 5.0) * (2.1 + uPulse * 1.3);
        float innerHalo = pow(1.0 - nv, 11.0) * 1.6;
        vec3 col = uRim * photonRing + vec3(1.0, 0.9, 0.78) * innerHalo;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

export function createAccretionDiskMaterial(colA, colB) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uTime;
      uniform float uPulse;
      uniform vec3 uColA;
      uniform vec3 uColB;
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        float r = length(vPos.xz);
        float t = clamp((r - 1.35) / 2.25, 0.0, 1.0);
        if (t <= 0.0 || t >= 1.0) discard;
        float ang = atan(vPos.z, vPos.x);
        float swirl = sin(ang * 3.0 - uTime * (2.6 - t * 1.4) + t * 14.0) * 0.5 + 0.5;
        float bands = sin(t * 42.0 - uTime * 2.2) * 0.5 + 0.5;
        float env = smoothstep(0.0, 0.09, t) * (1.0 - smoothstep(0.65, 1.0, t));
        vec3 innerWhite = vec3(1.0, 0.94, 0.85);
        vec3 col = mix(innerWhite, uColA, smoothstep(0.0, 0.35, t));
        col = mix(col, uColB, smoothstep(0.35, 0.9, t));
        float alpha = env * (0.32 + 0.45 * swirl + 0.25 * bands) * (0.85 + uPulse * 0.7);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `
  });
}

export function createStarfieldMaterial(pixelRatio) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: pixelRatio },
      uAccent: { value: new THREE.Color('#4dc8ff') },
      uWarp: { value: 0 }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aSeed;
      attribute float aTint;
      uniform float uTime;
      uniform float uDpr;
      uniform float uWarp;
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * uDpr * (190.0 / max(18.0, -mvPosition.z)) * (1.0 + uWarp * 0.35), 1.0, 9.0);
        vAlpha = (0.45 + 0.55 * sin(uTime * (0.7 + aSeed * 1.8) + aSeed * 42.0)) * (0.45 + 0.55 * fract(aSeed * 7.3));
        vTint = aTint;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r2 = dot(d, d) * 4.0;
        if (r2 > 1.0) discard;
        float falloff = pow(1.0 - r2, 1.8);
        vec3 base = mix(vec3(0.76, 0.84, 1.0), uAccent, vTint * 0.55);
        gl_FragColor = vec4(base * falloff * vAlpha, falloff * vAlpha);
      }
    `
  });
}

export function createSpatialGridMaterial(colorHex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 0.24 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float rad = length(centered);
        if (rad > 1.0) discard;
        vec2 gv = abs(fract(vUv * 18.0 - vec2(0.0, uTime * 0.08)) - 0.5);
        float line = max(1.0 - smoothstep(0.0, 0.045, gv.x), 1.0 - smoothstep(0.0, 0.045, gv.y));
        float fade = (1.0 - smoothstep(0.25, 1.0, rad));
        float alpha = line * fade * uOpacity;
        gl_FragColor = vec4(uColor * alpha, alpha);
      }
    `
  });
}
