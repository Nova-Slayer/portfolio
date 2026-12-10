import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type QualityTier = 'high' | 'balanced' | 'mobile';

export interface DeviceCapabilities {
  webglAvailable: boolean;
  isMobileViewport: boolean;
  isFinePointer: boolean;
  prefersReducedMotion: boolean;
  antialias: boolean;
  tier: QualityTier;
  dpr: [number, number];
  particleCount: number;
  meshSubdivisions: number;
  textureWidth: number;
  textureHeight: number;
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return {
      webglAvailable: false,
      isMobileViewport: false,
      isFinePointer: false,
      prefersReducedMotion: false,
      antialias: true,
      tier: 'balanced',
      dpr: [1, 1.75],
      particleCount: 110,
      meshSubdivisions: 48,
      textureWidth: 1600,
      textureHeight: 1000,
    };
  }

  const webglAvailable = detectWebGLSupport();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const area = Math.max(1, w * h);
  const isMobileViewport = w < 768;
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = false;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const rawDpr = Math.min(3, window.devicePixelRatio || 1.5);

  let tier: QualityTier = 'high';
  if (isMobileViewport || isAndroid || cores <= 4 || memory <= 4) {
    tier = 'mobile';
  } else if (w < 1200) {
    tier = 'balanced';
  }

  // Pixel-budget DPR: allow native 2.5x–3.0x on high-DPI phones so 3D SDF text stays Retina-sharp
  // while keeping total WebGL pixel fill rate well within 60 FPS GPU budgets on large monitors.
  const maxPixelBudget = isMobileViewport ? 2_900_000 : 4_600_000;
  const budgetDpr = Math.sqrt(maxPixelBudget / area);
  const targetMaxDpr = Math.max(1.5, Math.min(rawDpr, budgetDpr));

  return {
    webglAvailable,
    isMobileViewport,
    isFinePointer,
    prefersReducedMotion,
    antialias: area <= 3_800_000,
    tier,
    dpr: [1, Number(targetMaxDpr.toFixed(2))],
    particleCount: tier === 'mobile' ? 75 : tier === 'balanced' ? 115 : 150,
    meshSubdivisions: tier === 'mobile' ? 40 : tier === 'balanced' ? 52 : 64,
    textureWidth: tier === 'mobile' ? 1536 : 2048,
    textureHeight: tier === 'mobile' ? 960 : 1280,
  };
}
