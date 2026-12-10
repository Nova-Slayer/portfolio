import * as THREE from 'three';

const CHROME_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSplit;
  uniform vec2 uPointer;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vDisplacement;

  float fluidField(vec3 p, float t, float morph) {
    float w1 = sin(p.x * 2.15 + t * 1.02 + uPointer.x * 0.55)
             * cos(p.y * 2.25 - t * 0.84 + uPointer.y * 0.48)
             * sin(p.z * 1.95 + t * 0.76);
    float w2 = sin(p.y * 3.25 - t * 1.18 + p.x * 1.48)
             * cos(p.z * 2.95 + t * 0.90);
    float w3 = sin((p.x - p.z) * 4.1 + t * 1.35) * 0.16;
    return (w1 * 0.60 + w2 * 0.30 + w3) * morph;
  }

  void main() {
    vec3 n = normalize(normal);
    float effectiveMorph = uMorph * (1.0 + uSplit * 0.28);
    vec3 p0 = position;
    vec3 perturbedLocalNormal = n;
    float d0 = 0.0;

    if (effectiveMorph > 0.001) {
      d0 = fluidField(position, uTime, effectiveMorph);
      p0 = position + n * d0;

      // Fine tangent-basis normal derivation for crisp liquid mercury reflections
      vec3 refAxis = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tangent = normalize(cross(refAxis, n));
      vec3 bitangent = normalize(cross(n, tangent));

      float eps = 0.032;
      vec3 p1 = (position + tangent * eps) + normalize(position + tangent * eps) * fluidField(position + tangent * eps, uTime, effectiveMorph);
      vec3 p2 = (position + bitangent * eps) + normalize(position + bitangent * eps) * fluidField(position + bitangent * eps, uTime, effectiveMorph);

      perturbedLocalNormal = normalize(cross(p1 - p0, p2 - p0));
      if (dot(perturbedLocalNormal, n) < 0.0) {
        perturbedLocalNormal = -perturbedLocalNormal;
      }
    }

    vDisplacement = d0;
    vec4 worldPos = modelMatrix * vec4(p0, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * perturbedLocalNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CHROME_FRAGMENT = /* glsl */ `
  uniform float uLightAngle;
  uniform float uAccentMix;
  uniform vec2 uPointer;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vDisplacement;

  vec3 sampleStudioChrome(vec3 dir, float angle, float accentMix) {
    float ca = cos(angle);
    float sa = sin(angle);
    vec3 r = vec3(
      dir.x * ca - dir.z * sa,
      dir.y,
      dir.x * sa + dir.z * ca
    );

    // Rich obsidian floor -> graphite studio dome gradient
    vec3 base = mix(vec3(0.025, 0.029, 0.042), vec3(0.105, 0.115, 0.148), smoothstep(-0.42, 0.56, r.y));

    // Dual studio overhead softboxes + razor horizon chrome ribbon
    float softboxA = smoothstep(0.56, 0.95, r.y * 0.80 + r.x * 0.46);
    float softboxB = smoothstep(0.66, 0.98, -r.x * 0.62 + r.z * 0.54 + 0.16);
    float horizonRibbon = exp(-abs(r.y + 0.05) * 12.5);
    float zenithBand = exp(-abs(r.y - 0.55) * 9.0) * 0.42;
    float crispGlint = pow(clamp(dot(r, normalize(vec3(0.42, 0.78, 0.45))), 0.0, 1.0), 24.0);
    float microSpec = pow(clamp(dot(r, normalize(vec3(-0.35, 0.68, -0.58))), 0.0, 1.0), 36.0);

    vec3 silver = vec3(0.98, 0.99, 1.0);
    vec3 coolChrome = vec3(0.82, 0.89, 1.0);

    base += silver * softboxA * 1.38;
    base += coolChrome * softboxB * 0.86;
    base += silver * (horizonRibbon * 1.05 + zenithBand);
    base += vec3(1.0) * (crispGlint * 1.65 + microSpec * 1.15);

    // Subtle cool sapphire & slate-violet studio rim lights
    vec3 blueBounceDir = normalize(vec3(0.76, 0.24, -0.60));
    vec3 violetBounceDir = normalize(vec3(-0.74, -0.16, 0.65));
    float blueBounce = pow(clamp(dot(r, blueBounceDir), 0.0, 1.0), 3.6);
    float violetBounce = pow(clamp(dot(r, violetBounceDir), 0.0, 1.0), 3.6);

    vec3 sapphireTint = vec3(0.35, 0.54, 0.98);
    vec3 irisTint = vec3(0.52, 0.42, 0.94);

    base += sapphireTint * blueBounce * (0.48 + (1.0 - accentMix) * 0.28);
    base += irisTint * violetBounce * (0.38 + accentMix * 0.30);

    return base;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    if (!gl_FrontFacing) N = -N;

    vec3 R = reflect(-V, N);
    float pointerTilt = uPointer.x * 0.30 + uPointer.y * 0.14;
    vec3 envColor = sampleStudioChrome(R, uLightAngle + pointerTilt, uAccentMix);

    // Metallic Schlick Fresnel rim with subtle crest highlight
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 3.3);
    float crestBoost = smoothstep(0.0, 0.18, abs(vDisplacement)) * 0.14;
    vec3 chromeRim = mix(vec3(0.58, 0.69, 0.92), vec3(0.97, 0.98, 1.0), fresnel);

    vec3 color = envColor * (0.94 + crestBoost) + chromeRim * fresnel * 0.58;

    // ACES-inspired smooth filmic silver shoulder curve
    vec3 a = color * (color + vec3(0.0245786)) - vec3(0.000090537);
    vec3 b = color * (0.983729 * color + vec3(0.4329510)) + vec3(0.238081);
    color = clamp(a / b, 0.0, 1.0);
    color = pow(color, vec3(0.94));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createLiquidChromeMaterial(morphAmplitude = 0.24): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: CHROME_VERTEX,
    fragmentShader: CHROME_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: morphAmplitude },
      uSplit: { value: 0 },
      uLightAngle: { value: 0.35 },
      uAccentMix: { value: 0.25 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
  });
}
