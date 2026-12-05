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
  monolithCount: number;
  geometryDetail: 'high' | 'low';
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
      antialias: false,
      tier: 'balanced',
      dpr: [1, 1.25],
      particleCount: 240,
      monolithCount: 36,
      geometryDetail: 'low',
    };
  }

  const webglAvailable = detectWebGLSupport();
  const w = window.innerWidth;
  const h = window.innerHeight;
  const area = Math.max(1, w * h);
  const isMobileViewport = w < 768;
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  let tier: QualityTier = 'high';
  if (isMobileViewport || isAndroid || cores <= 4 || memory <= 4 || area > 2_000_000) {
    tier = 'mobile';
  } else if (w < 1200 || cores <= 6) {
    tier = 'balanced';
  }

  const pixelBudget = tier === 'mobile' ? 900_000 : 1_600_000;
  const maxDprForBudget = Math.min(1.5, Math.max(1, Math.sqrt(pixelBudget / area)));
  const maxDpr = tier === 'mobile' ? Math.min(1.2, maxDprForBudget) : maxDprForBudget;

  return {
    webglAvailable,
    isMobileViewport,
    isFinePointer,
    prefersReducedMotion,
    antialias: tier === 'high' && !isAndroid && area <= 1_800_000,
    tier,
    dpr: [1, Number(maxDpr.toFixed(2))],
    particleCount: tier === 'mobile' ? 160 : tier === 'balanced' ? 320 : 480,
    monolithCount: tier === 'mobile' ? 30 : tier === 'balanced' ? 44 : 56,
    geometryDetail: tier === 'mobile' ? 'low' : 'high',
  };
}
