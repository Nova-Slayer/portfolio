import * as THREE from 'three';

const CHROME_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSplit;
  uniform vec2 uPointer;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float fluidField(vec3 p, float t, float morph) {
    float w1 = sin(p.x * 2.15 + t * 1.05 + uPointer.x * 0.5)
             * cos(p.y * 2.25 - t * 0.85 + uPointer.y * 0.45)
             * sin(p.z * 1.95 + t * 0.78);
    float w2 = sin(p.y * 3.15 - t * 1.25 + p.x * 1.45)
             * cos(p.z * 2.85 + t * 0.92);
    return (w1 * 0.65 + w2 * 0.35) * morph;
  }

  void main() {
    vec3 n = normalize(normal);
    float effectiveMorph = uMorph * (1.0 + uSplit * 0.25);
    vec3 p0 = position;
    vec3 perturbedLocalNormal = n;

    if (effectiveMorph > 0.001) {
      float d0 = fluidField(position, uTime, effectiveMorph);
      p0 = position + n * d0;

      // Tangent-basis analytic normal perturbation only on morphing surfaces
      vec3 refAxis = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tangent = normalize(cross(refAxis, n));
      vec3 bitangent = normalize(cross(n, tangent));

      float eps = 0.045;
      vec3 p1 = (position + tangent * eps) + normalize(position + tangent * eps) * fluidField(position + tangent * eps, uTime, effectiveMorph);
      vec3 p2 = (position + bitangent * eps) + normalize(position + bitangent * eps) * fluidField(position + bitangent * eps, uTime, effectiveMorph);

      perturbedLocalNormal = normalize(cross(p1 - p0, p2 - p0));
      if (dot(perturbedLocalNormal, n) < 0.0) {
        perturbedLocalNormal = -perturbedLocalNormal;
      }
    }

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

  vec3 sampleStudioChrome(vec3 dir, float angle, float accentMix) {
    float ca = cos(angle);
    float sa = sin(angle);
    vec3 r = vec3(
      dir.x * ca - dir.z * sa,
      dir.y,
      dir.x * sa + dir.z * ca
    );

    // Deep studio obsidian floor & ceiling base
    vec3 base = mix(vec3(0.032, 0.036, 0.048), vec3(0.088, 0.095, 0.12), smoothstep(-0.4, 0.5, r.y));

    // Curved overhead softbox strips (mirror-silver highlights)
    float softboxA = smoothstep(0.58, 0.96, r.y * 0.78 + r.x * 0.48);
    float softboxB = smoothstep(0.68, 0.98, -r.x * 0.65 + r.z * 0.52 + 0.18);
    float horizonRibbon = exp(-abs(r.y + 0.06) * 11.0);
    float crispGlint = pow(clamp(dot(r, normalize(vec3(0.42, 0.78, 0.45))), 0.0, 1.0), 18.0);

    vec3 silver = vec3(0.96, 0.97, 1.0);
    vec3 coolChrome = vec3(0.80, 0.87, 0.98);

    base += silver * softboxA * 1.28;
    base += coolChrome * softboxB * 0.78;
    base += silver * horizonRibbon * 0.95;
    base += vec3(1.0) * crispGlint * 1.45;

    // Restrained cool sapphire & slate-violet studio rim bounces
    vec3 blueBounceDir = normalize(vec3(0.75, 0.22, -0.62));
    vec3 violetBounceDir = normalize(vec3(-0.72, -0.18, 0.66));
    float blueBounce = pow(clamp(dot(r, blueBounceDir), 0.0, 1.0), 4.0);
    float violetBounce = pow(clamp(dot(r, violetBounceDir), 0.0, 1.0), 4.0);

    vec3 sapphireTint = vec3(0.32, 0.50, 0.95);
    vec3 irisTint = vec3(0.48, 0.40, 0.90);

    base += sapphireTint * blueBounce * (0.42 + (1.0 - accentMix) * 0.25);
    base += irisTint * violetBounce * (0.34 + accentMix * 0.28);

    return base;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    if (!gl_FrontFacing) N = -N;

    vec3 R = reflect(-V, N);
    float pointerTilt = uPointer.x * 0.28 + uPointer.y * 0.12;
    vec3 envColor = sampleStudioChrome(R, uLightAngle + pointerTilt, uAccentMix);

    // Metallic Schlick Fresnel rim
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 3.6);
    vec3 chromeRim = mix(vec3(0.55, 0.64, 0.82), vec3(0.96, 0.97, 1.0), fresnel);

    vec3 color = envColor * 0.92 + chromeRim * fresnel * 0.52;

    // Filmic silver tone compression so specular highlights gleam cleanly without clipping
    color = color / (color + vec3(0.72));
    color = pow(clamp(color, 0.0, 1.0), vec3(0.95));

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
