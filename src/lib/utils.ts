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
}

let cachedWebGLSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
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
      particleCount: 100,
      meshSubdivisions: 48,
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
  const nativeDpr = Math.min(2, window.devicePixelRatio || 1.5);

  let tier: QualityTier = 'high';
  if (isMobileViewport || isAndroid || cores <= 4 || memory <= 4) {
    tier = 'mobile';
  } else if (w < 1200) {
    tier = 'balanced';
  }

  const targetMaxDpr = isMobileViewport
    ? Math.min(1.5, Math.max(1.25, nativeDpr))
    : Math.min(1.85, Math.max(1.4, nativeDpr));

  return {
    webglAvailable,
    isMobileViewport,
    isFinePointer,
    prefersReducedMotion,
    antialias: area <= 3_600_000,
    tier,
    dpr: [1, Number(targetMaxDpr.toFixed(2))],
    particleCount: tier === 'mobile' ? 55 : tier === 'balanced' ? 90 : 120,
    meshSubdivisions: tier === 'mobile' ? 36 : tier === 'balanced' ? 48 : 60,
  };
}
