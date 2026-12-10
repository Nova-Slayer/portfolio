import * as THREE from 'three';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SOCIAL_CHANNELS,
  type JourneyStep,
  type ProjectItem,
  type ServiceItem,
  type SkillNode,
  type SocialChannel,
  type TechNode,
} from '../data/portfolioData';

export interface SpatialCanvasBundle {
  texture: THREE.CanvasTexture;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
}

export const VIRTUAL_W = 1920;
export const VIRTUAL_H = 1200;

export function createSpatialCanvas(
  width = VIRTUAL_W,
  height = VIRTUAL_H,
  anisotropy = 16
): SpatialCanvasBundle {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = anisotropy;
  return { texture, canvas, ctx, width, height };
}

function withVirtualFHD(bundle: SpatialCanvasBundle, drawFn: () => void): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / VIRTUAL_W, height / VIRTUAL_H);
  drawFn();
  ctx.restore();
  bundle.texture.needsUpdate = true;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(155, 180, 255, ${alpha})`;
  const n = parseInt(clean, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function traceChamferedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cutTL = 28,
  cutTR = 112,
  cutBR = 36,
  cutBL = 92
): void {
  const notchW = 260;
  const notchH = 20;
  ctx.beginPath();
  ctx.moveTo(x + cutTL, y);
  ctx.lineTo(x + w * 0.54, y);
  ctx.lineTo(x + w * 0.54 + 22, y + notchH);
  ctx.lineTo(x + w * 0.54 + notchW, y + notchH);
  ctx.lineTo(x + w * 0.54 + notchW + 22, y);
  ctx.lineTo(x + w - cutTR, y);
  ctx.lineTo(x + w, y + cutTR);
  ctx.lineTo(x + w, y + h - cutBR);
  ctx.lineTo(x + w - cutBR, y + h);
  ctx.lineTo(x + cutBL, y + h);
  ctx.lineTo(x, y + h - cutBL);
  ctx.lineTo(x, y + cutTL);
  ctx.closePath();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

type ChassisVariant = 'home' | 'about' | 'skills' | 'projects' | 'journey' | 'contact';

/**
 * Pure geometric obsidian architectural backdrop with zone-specific technical cues
 * (zero rasterized text; all typography renders in GPU SDF vector 3D space).
 */
function drawArchitecturalBackdrop(
  ctx: CanvasRenderingContext2D,
  accent = '#9bb4ff',
  highlighted = true,
  variant: ChassisVariant = 'home'
): void {
  const pad = 16;
  const w = VIRTUAL_W - pad * 2;
  const h = VIRTUAL_H - pad * 2;

  ctx.save();
  traceChamferedPath(ctx, pad, pad, w, h);

  const bg = ctx.createLinearGradient(0, 0, VIRTUAL_W, VIRTUAL_H);
  bg.addColorStop(0, highlighted ? 'rgba(26, 33, 52, 0.96)' : 'rgba(20, 25, 40, 0.92)');
  bg.addColorStop(0.5, highlighted ? 'rgba(17, 22, 37, 0.97)' : 'rgba(14, 18, 30, 0.95)');
  bg.addColorStop(1, 'rgba(10, 14, 24, 0.98)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // Top studio metallic glass header band & brushed diagonal reflection sweep
  const headerSheen = ctx.createLinearGradient(0, pad, 0, 210);
  headerSheen.addColorStop(0, 'rgba(255, 255, 255, 0.085)');
  headerSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = headerSheen;
  ctx.fillRect(pad, pad, w, 195);

  const diagSheen = ctx.createLinearGradient(0, 0, VIRTUAL_W * 0.85, VIRTUAL_H * 0.72);
  diagSheen.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
  diagSheen.addColorStop(0.35, 'rgba(155, 180, 255, 0.035)');
  diagSheen.addColorStop(0.62, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = diagSheen;
  ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

  // Crisp blueprint dot-matrix lattice
  ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
  for (let gx = 76; gx < VIRTUAL_W - 40; gx += 72) {
    for (let gy = 76; gy < VIRTUAL_H - 40; gy += 72) {
      ctx.fillRect(gx, gy, 2.8, 2.8);
    }
  }

  // Luminous upper-left studio sheen
  const glow = ctx.createRadialGradient(
    VIRTUAL_W * 0.16,
    VIRTUAL_H * 0.18,
    24,
    VIRTUAL_W * 0.16,
    VIRTUAL_H * 0.18,
    VIRTUAL_W * 0.74
  );
  glow.addColorStop(0, hexToRgba(accent, highlighted ? 0.3 : 0.18));
  glow.addColorStop(0.55, hexToRgba(accent, highlighted ? 0.09 : 0.04));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

  // Zone-specific architectural geometric motifs
  if (variant === 'home') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(VIRTUAL_W * 0.84, VIRTUAL_H * 0.68, 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(VIRTUAL_W * 0.84, VIRTUAL_H * 0.68, 320, Math.PI * 0.8, Math.PI * 1.65);
    ctx.stroke();
  } else if (variant === 'about') {
    ctx.strokeStyle = hexToRgba(accent, 0.16);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(VIRTUAL_W - 74, 240);
    ctx.lineTo(VIRTUAL_W - 74, VIRTUAL_H - 250);
    ctx.stroke();
  } else if (variant === 'projects') {
    // Architectural viewfinder crop ticks framing top-right & bottom-right
    ctx.strokeStyle = hexToRgba(accent, 0.28);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(136, VIRTUAL_H - 128);
    ctx.lineTo(96, VIRTUAL_H - 128);
    ctx.lineTo(96, VIRTUAL_H - 168);
    ctx.stroke();
  } else if (variant === 'journey') {
    // Rising altitude diagonals reflecting step progression
    ctx.strokeStyle = 'rgba(155, 180, 255, 0.07)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(VIRTUAL_W - 420 + i * 70, VIRTUAL_H - 240);
      ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 540 + i * 70);
      ctx.stroke();
    }
  } else if (variant === 'contact') {
    // Atmospheric signal arcs radiating toward top-right beacon
    ctx.strokeStyle = hexToRgba(accent, 0.14);
    ctx.lineWidth = 2;
    for (const r of [140, 220, 300]) {
      ctx.beginPath();
      ctx.arc(VIRTUAL_W - 120, 120, r, Math.PI * 0.55, Math.PI * 0.96);
      ctx.stroke();
    }
  }

  // Subtle lower-right cool rim reflection
  const rimGlow = ctx.createRadialGradient(
    VIRTUAL_W * 0.88,
    VIRTUAL_H * 0.88,
    12,
    VIRTUAL_W * 0.88,
    VIRTUAL_H * 0.88,
    VIRTUAL_W * 0.44
  );
  rimGlow.addColorStop(0, 'rgba(142, 124, 246, 0.16)');
  rimGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimGlow;
  ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

  // Upper-right circular docking aperture reticle
  const cx = VIRTUAL_W - 156;
  const cy = 156;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(accent, 0.62);
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine inset inner bezel border for crisp structural separation
  traceChamferedPath(ctx, pad + 14, pad + 14, w - 28, h - 28, 22, 102, 28, 82);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Luminous left chrome vertical spine bar
  const spineGrad = ctx.createLinearGradient(0, 96, 0, VIRTUAL_H - 110);
  spineGrad.addColorStop(0, '#ffffff');
  spineGrad.addColorStop(0.45, accent);
  spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.28)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(pad + 32, 96, 9, VIRTUAL_H - 210);

  ctx.restore();

  // Soft outer metallic rim + sharp main chrome border (clearly visible even at mobile scale)
  traceChamferedPath(ctx, pad, pad, w, h);
  ctx.strokeStyle = hexToRgba(accent, highlighted ? 0.28 : 0.16);
  ctx.lineWidth = highlighted ? 12 : 8;
  ctx.stroke();

  const borderGrad = ctx.createLinearGradient(0, 0, VIRTUAL_W, VIRTUAL_H);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
  borderGrad.addColorStop(0.36, hexToRgba(accent, 0.85));
  borderGrad.addColorStop(0.7, 'rgba(228, 228, 231, 0.45)');
  borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.82)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = highlighted ? 6.5 : 4.5;
  ctx.stroke();
}

export function drawHomeIdentityPlate(bundle: SpatialCanvasBundle): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, '#9bb4ff', true, 'home');

    // Sleek bottom divider rule above the 3D SDF telemetry bar
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(96, VIRTUAL_H - 250);
    ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 250);
    ctx.stroke();

    // Fine top-right metallic registration ticks
    ctx.fillStyle = 'rgba(155, 180, 255, 0.45)';
    ctx.fillRect(96, 198, 42, 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(148, 198, 18, 4);
  });
}

export function drawAboutUnifiedPlate(bundle: SpatialCanvasBundle, tab: 'bio' | 'profile'): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, tab === 'bio' ? '#638cff' : '#8e7cf6', true, 'about');

    if (tab === 'bio') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(96, VIRTUAL_H - 220);
      ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 220);
      ctx.stroke();
    } else {
      // Hairline spec grid dividers aligned with the 6 Profile trait rows
      let y = 348;
      BRAND_PROFILE.aboutTraits.forEach((_, idx) => {
        if (idx < BRAND_PROFILE.aboutTraits.length - 1) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(96, y + 38);
          ctx.lineTo(VIRTUAL_W - 110, y + 38);
          ctx.stroke();
        }
        y += 126;
      });
    }
  });
}

export function drawSkillDetailPlate(
  bundle: SpatialCanvasBundle,
  skill: SkillNode,
  tab: 'skills' | 'stack' | 'services',
  tech: TechNode,
  service: ServiceItem
): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    const accent = tab === 'skills' ? skill.color : tab === 'stack' ? tech.color : service.color;
    drawArchitecturalBackdrop(ctx, accent, true, 'skills');

    if (tab === 'skills') {
      // Right-column bespoke Radial Arc Progress Meter (numbers rendered crisp in 3D SDF!)
      const gaugeX = VIRTUAL_W - 280;
      const gaugeY = 510;
      const gaugeR = 164;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.setLineDash([4, 12]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR + 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const pct = skill.progress ?? 100;
      const arcGrad = ctx.createLinearGradient(
        gaugeX - gaugeR,
        gaugeY - gaugeR,
        gaugeX + gaugeR,
        gaugeY + gaugeR
      );
      arcGrad.addColorStop(0, '#ffffff');
      arcGrad.addColorStop(0.55, accent);
      arcGrad.addColorStop(1, '#8e7cf6');

      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
      ctx.stroke();
      ctx.lineCap = 'butt';

      if (skill.progress !== undefined) {
        const totalSegs = 16;
        const activeSegs = Math.round((skill.progress / 100) * totalSegs);
        const segW = (VIRTUAL_W - 680) / totalSegs - 10;
        for (let s = 0; s < totalSegs; s += 1) {
          ctx.fillStyle = s < activeSegs ? '#9bb4ff' : 'rgba(255, 255, 255, 0.09)';
          ctx.fillRect(96 + s * (segW + 10), 372, segW, 20);
        }
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(96, VIRTUAL_H - 220);
      ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 220);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(96, VIRTUAL_H - 240);
      ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 240);
      ctx.stroke();
    }
  });
}

function drawProjectSchematic(
  ctx: CanvasRenderingContext2D,
  sculpture: ProjectItem['sculpture'],
  accent: string
): void {
  const cx = VIRTUAL_W - 265;
  const cy = 530;
  ctx.save();
  ctx.lineWidth = 3;

  drawRoundedRect(ctx, cx - 165, cy - 165, 330, 330, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(accent, 0.78);
  if (sculpture === 'pocket-cubes') {
    for (let gx = -1; gx <= 1; gx += 1) {
      for (let gy = -1; gy <= 1; gy += 1) {
        ctx.strokeRect(cx + gx * 68 - 22, cy + gy * 68 - 22, 44, 44);
      }
    }
  } else if (sculpture === 'cyber-shield') {
    for (const r of [118, 78, 38]) {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  } else if (sculpture === 'spatial-frame') {
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, 0, 122, 46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    ctx.strokeRect(cx - 96, cy - 40, 44, 130);
    ctx.strokeRect(cx - 22, cy - 92, 44, 182);
    ctx.strokeRect(cx + 52, cy - 64, 44, 154);
  }
  ctx.restore();
}

export function drawProjectPlate(
  bundle: SpatialCanvasBundle,
  project: ProjectItem,
  focused: boolean
): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, project.accentColor, focused, 'projects');
    drawProjectSchematic(ctx, project.sculpture, project.accentColor);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(96, VIRTUAL_H - 235);
    ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 235);
    ctx.stroke();

    // 4-project progress bar pips at bottom-left
    const projIdx = PROJECTS.findIndex((p) => p.id === project.id);
    for (let i = 0; i < PROJECTS.length; i += 1) {
      const isCur = i === projIdx;
      drawRoundedRect(ctx, 96 + i * 56, VIRTUAL_H - 72, isCur ? 42 : 18, 10, 5);
      ctx.fillStyle = isCur ? '#ffffff' : 'rgba(255, 255, 255, 0.24)';
      ctx.fill();
    }
  });
}

export function drawJourneyStagePlate(
  bundle: SpatialCanvasBundle,
  step: JourneyStep,
  stepIdx: number
): void {
  void step;
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    const isLatest = stepIdx === JOURNEY_STEPS.length - 1;
    drawArchitecturalBackdrop(ctx, isLatest ? '#9bb4ff' : '#638cff', true, 'journey');

    // Visual Milestone Pipeline Track along bottom
    const trackY = VIRTUAL_H - 150;
    const startX = 118;
    const endX = VIRTUAL_W - 150;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(startX, trackY);
    ctx.lineTo(endX, trackY);
    ctx.stroke();

    const span = endX - startX;
    const activeRatio = stepIdx / (JOURNEY_STEPS.length - 1);
    ctx.strokeStyle = '#9bb4ff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(startX, trackY);
    ctx.lineTo(startX + span * activeRatio, trackY);
    ctx.stroke();

    for (let i = 0; i < JOURNEY_STEPS.length; i += 1) {
      const cx = startX + (span * i) / (JOURNEY_STEPS.length - 1);
      const active = i === stepIdx;
      const passed = i <= stepIdx;
      if (active) {
        ctx.beginPath();
        ctx.arc(cx, trackY, 32, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(155, 180, 255, 0.52)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, trackY, active ? 20 : 12, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#ffffff' : passed ? '#9bb4ff' : '#27272a';
      ctx.fill();
    }
  });
}

export function drawContactTotemPlate(
  bundle: SpatialCanvasBundle,
  istTime: string,
  selectedSocial: SocialChannel
): void {
  void istTime;
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, selectedSocial.color, true, 'contact');

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(96, VIRTUAL_H - 300);
    ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 300);
    ctx.stroke();
  });
}

export function drawChannelTagPlate(
  bundle: SpatialCanvasBundle,
  social: SocialChannel,
  active: boolean
): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 512, height / 172);
  traceChamferedPath(ctx, 6, 6, 500, 160, 14, 34, 14, 28);
  ctx.fillStyle = active ? 'rgba(30, 38, 62, 0.98)' : 'rgba(18, 24, 40, 0.95)';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = active ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(6, 6, 500, 44);
  ctx.restore();
  traceChamferedPath(ctx, 6, 6, 500, 160, 14, 34, 14, 28);
  ctx.strokeStyle = active ? '#ffffff' : hexToRgba(social.color, 0.8);
  ctx.lineWidth = active ? 4.5 : 3;
  ctx.stroke();
  ctx.restore();
  bundle.texture.needsUpdate = true;
}

export function getSocialById(id: string): SocialChannel {
  return SOCIAL_CHANNELS.find((s) => s.id === id) ?? SOCIAL_CHANNELS[0];
}
