import * as THREE from 'three';
import {
  BRAND_PROFILE,
  JOURNEY_STEPS,
  PROJECTS,
  SKILL_NODES,
  SOCIAL_CHANNELS,
  TECH_NODES,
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

const VIRTUAL_W = 1920;
const VIRTUAL_H = 1200;

const FONT_DISPLAY = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const FONT_SANS = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

export function createSpatialCanvas(
  width = VIRTUAL_W,
  height = VIRTUAL_H,
  anisotropy = 8
): SpatialCanvasBundle {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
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

function drawArchitecturalBackdrop(
  ctx: CanvasRenderingContext2D,
  accent = '#9bb4ff',
  highlighted = true
): void {
  const pad = 16;
  const w = VIRTUAL_W - pad * 2;
  const h = VIRTUAL_H - pad * 2;

  ctx.save();
  traceChamferedPath(ctx, pad, pad, w, h);

  const bg = ctx.createLinearGradient(0, 0, VIRTUAL_W, VIRTUAL_H);
  bg.addColorStop(0, highlighted ? 'rgba(14, 17, 27, 0.86)' : 'rgba(10, 12, 19, 0.80)');
  bg.addColorStop(0.5, 'rgba(6, 8, 14, 0.88)');
  bg.addColorStop(1, 'rgba(3, 4, 8, 0.92)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // Crisp FHD blueprint dot-matrix lattice
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  for (let gx = 76; gx < VIRTUAL_W - 40; gx += 68) {
    for (let gy = 76; gy < VIRTUAL_H - 40; gy += 68) {
      ctx.fillRect(gx, gy, 2.2, 2.2);
    }
  }

  // Luminous upper-left studio tint
  const glow = ctx.createRadialGradient(
    VIRTUAL_W * 0.16,
    VIRTUAL_H * 0.18,
    24,
    VIRTUAL_W * 0.16,
    VIRTUAL_H * 0.18,
    VIRTUAL_W * 0.72
  );
  glow.addColorStop(0, hexToRgba(accent, highlighted ? 0.18 : 0.09));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

  // Upper-right circular docking aperture reticle
  const cx = VIRTUAL_W - 156;
  const cy = 156;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(accent, 0.42);
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Luminous left chrome vertical spine bar
  const spineGrad = ctx.createLinearGradient(0, 96, 0, VIRTUAL_H - 110);
  spineGrad.addColorStop(0, '#ffffff');
  spineGrad.addColorStop(0.45, accent);
  spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.14)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(pad + 32, 96, 7, VIRTUAL_H - 210);

  // Subtle recessed technical corner coordinates
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.font = `500 22px ${FONT_MONO}`;
  ctx.fillText('28.61°N  77.20°E', VIRTUAL_W - 310, 56);

  ctx.restore();

  // Sharp dual outer metallic chrome rim
  traceChamferedPath(ctx, pad, pad, w, h);
  const borderGrad = ctx.createLinearGradient(0, 0, VIRTUAL_W, VIRTUAL_H);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  borderGrad.addColorStop(0.36, hexToRgba(accent, 0.62));
  borderGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.26)');
  borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.56)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = highlighted ? 4 : 2.5;
  ctx.stroke();

  // Inner metallic accent bevel line top-right
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + w - 168, pad + 44);
  ctx.lineTo(pad + w - 70, pad + 44);
  ctx.stroke();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      lineCount += 1;
      currentY += lineHeight;
      line = words[i];
      if (lineCount >= maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let clipped = rest;
        while (ctx.measureText(`${clipped}…`).width > maxWidth && clipped.length > 4) {
          clipped = clipped.slice(0, -1);
        }
        ctx.fillText(clipped === rest ? rest : `${clipped}…`, x, currentY);
        return currentY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawPillRow(
  ctx: CanvasRenderingContext2D,
  pills: string[],
  startX: number,
  y: number,
  maxWidth: number,
  accent = '#9bb4ff'
): void {
  ctx.font = `600 34px ${FONT_MONO}`;
  let x = startX;
  let cy = y;
  for (const label of pills) {
    const upper = label.toUpperCase();
    const textW = ctx.measureText(upper).width;
    const pillW = textW + 54;
    if (x + pillW > startX + maxWidth) {
      x = startX;
      cy += 78;
    }
    drawRoundedRect(ctx, x, cy, pillW, 64, 32);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.44);
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#f4f4f5';
    ctx.fillText(upper, x + 27, cy + 43);
    x += pillW + 20;
  }
}

export function drawHomeIdentityPlate(bundle: SpatialCanvasBundle): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, '#9bb4ff', true);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 36px ${FONT_MONO}`;
    ctx.fillText(`01 / 06  ·  ${BRAND_PROFILE.name.toUpperCase()}`, 96, 122);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = `500 30px ${FONT_MONO}`;
    ctx.fillText(BRAND_PROFILE.location.toUpperCase(), 96, 172);

    const titleGrad = ctx.createLinearGradient(96, 220, VIRTUAL_W * 0.84, 460);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.55, '#e4e4e7');
    titleGrad.addColorStop(0.84, '#9bb4ff');
    titleGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = titleGrad;
    ctx.font = `700 178px ${FONT_DISPLAY}`;
    ctx.fillText('NOVA SLAYER', 90, 392);

    ctx.fillStyle = '#fafafa';
    ctx.font = `600 68px ${FONT_DISPLAY}`;
    ctx.fillText(BRAND_PROFILE.title, 96, 510);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 50px ${FONT_SANS}`;
    wrapText(ctx, BRAND_PROFILE.tagline, 96, 616, VIRTUAL_W - 280, 72, 3);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(96, VIRTUAL_H - 255);
    ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 255);
    ctx.stroke();

    drawPillRow(
      ctx,
      [`${PROJECTS.length} Open Builds`, 'Android-First Rig', 'Node.js & Web'],
      96,
      VIRTUAL_H - 204,
      VIRTUAL_W - 220
    );

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 28px ${FONT_MONO}`;
    ctx.fillText('SCROLL TO EXPLORE  ↓', VIRTUAL_W - 460, VIRTUAL_H - 54);
  });
}

export function drawAboutUnifiedPlate(bundle: SpatialCanvasBundle, tab: 'bio' | 'profile'): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, tab === 'bio' ? '#638cff' : '#8e7cf6', true);

    if (tab === 'bio') {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText('02 / 06  ·  ABOUT & WORKFLOW', 96, 122);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.font = `600 24px ${FONT_MONO}`;
      ctx.fillText('VIEW: [ 01 BIO ]  ·  02 PROFILE', VIRTUAL_W - 600, 122);

      ctx.fillStyle = '#fafafa';
      ctx.font = `700 88px ${FONT_DISPLAY}`;
      ctx.fillText('Building directly from', 96, 246);
      ctx.fillStyle = '#9bb4ff';
      ctx.fillText('an Android phone.', 96, 344);

      ctx.fillStyle = '#e4e4e7';
      ctx.font = `400 48px ${FONT_SANS}`;
      const nextY = wrapText(ctx, BRAND_PROFILE.aboutParagraphs[0], 96, 456, VIRTUAL_W - 240, 68, 4);

      ctx.fillStyle = '#a1a1aa';
      ctx.font = `400 44px ${FONT_SANS}`;
      wrapText(ctx, BRAND_PROFILE.aboutParagraphs[1], 96, nextY + 26, VIRTUAL_W - 240, 64, 4);

      drawPillRow(
        ctx,
        ['Android Rig', 'Discord Automation', 'Offline Web Utilities', 'Gaming'],
        96,
        VIRTUAL_H - 160,
        VIRTUAL_W - 200,
        '#638cff'
      );
    } else {
      ctx.fillStyle = '#c4b5fd';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText('02 / 06  ·  DEVELOPER DOSSIER', 96, 122);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.font = `600 24px ${FONT_MONO}`;
      ctx.fillText('VIEW: 01 BIO  ·  [ 02 PROFILE ]', VIRTUAL_W - 600, 122);

      ctx.fillStyle = '#fafafa';
      ctx.font = `700 82px ${FONT_DISPLAY}`;
      ctx.fillText('Profile Specification', 96, 236);

      let y = 348;
      BRAND_PROFILE.aboutTraits.forEach((trait, idx) => {
        ctx.fillStyle = '#71717a';
        ctx.font = `600 32px ${FONT_MONO}`;
        ctx.fillText(trait.label.toUpperCase(), 96, y);

        ctx.fillStyle = '#fafafa';
        ctx.font = `600 48px ${FONT_SANS}`;
        ctx.fillText(trait.value, 560, y);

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
    drawArchitecturalBackdrop(ctx, accent, true);

    if (tab === 'skills') {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText(`03 / 06  ·  SKILLS  ·  ${skill.category.toUpperCase()}`, 96, 122);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 108px ${FONT_DISPLAY}`;
      ctx.fillText(skill.name, 96, 260);

      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 40px ${FONT_MONO}`;
      ctx.fillText(skill.levelLabel.toUpperCase(), 96, 326);

      // Right-column bespoke FHD Radial Arc Meter / Constellation Ring
      const gaugeX = VIRTUAL_W - 280;
      const gaugeY = 510;
      const gaugeR = 164;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.setLineDash([4, 12]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR + 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const pct = skill.progress ?? 100;
      const arcGrad = ctx.createLinearGradient(gaugeX - gaugeR, gaugeY - gaugeR, gaugeX + gaugeR, gaugeY + gaugeR);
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

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 68px ${FONT_DISPLAY}`;
      const centerVal = skill.progress !== undefined ? `${skill.progress}%` : skill.name.slice(0, 4).toUpperCase();
      const cvW = ctx.measureText(centerVal).width;
      ctx.fillText(centerVal, gaugeX - cvW / 2, gaugeY + 20);

      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 24px ${FONT_MONO}`;
      const subVal = skill.progress !== undefined ? 'PROGRESS' : 'CONNECTED';
      const svW = ctx.measureText(subVal).width;
      ctx.fillText(subVal, gaugeX - svW / 2, gaugeY + 62);

      // Left column crisp typography
      let textStartY = 416;
      if (skill.progress !== undefined) {
        const totalSegs = 16;
        const activeSegs = Math.round((skill.progress / 100) * totalSegs);
        const segW = (VIRTUAL_W - 680) / totalSegs - 10;
        for (let s = 0; s < totalSegs; s += 1) {
          ctx.fillStyle = s < activeSegs ? '#9bb4ff' : 'rgba(255, 255, 255, 0.09)';
          ctx.fillRect(96 + s * (segW + 10), 372, segW, 20);
        }
        textStartY = 468;
      }

      ctx.fillStyle = '#e4e4e7';
      ctx.font = `400 46px ${FONT_SANS}`;
      const afterDesc = wrapText(ctx, skill.description, 96, textStartY, VIRTUAL_W - 640, 66, 3);

      ctx.fillStyle = '#71717a';
      ctx.font = `600 30px ${FONT_MONO}`;
      ctx.fillText('EVERYDAY USAGE', 96, afterDesc + 36);

      ctx.fillStyle = '#d4d4d8';
      ctx.font = `400 42px ${FONT_SANS}`;
      wrapText(ctx, skill.usage, 96, afterDesc + 96, VIRTUAL_W - 640, 58, 2);

      const linkedNames = skill.connections
        .map((id) => SKILL_NODES.find((s) => s.id === id)?.name)
        .filter(Boolean)
        .map((n) => `↔ ${n}`);
      drawPillRow(ctx, linkedNames, 96, VIRTUAL_H - 160, VIRTUAL_W - 220, accent);
    } else if (tab === 'stack') {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText('03 / 06  ·  WORKFLOW ESSENTIALS', 96, 122);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 112px ${FONT_DISPLAY}`;
      ctx.fillText(tech.name, 96, 272);

      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 40px ${FONT_MONO}`;
      ctx.fillText(tech.role.toUpperCase(), 96, 346);

      ctx.fillStyle = '#e4e4e7';
      ctx.font = `400 50px ${FONT_SANS}`;
      wrapText(ctx, tech.description, 96, 468, VIRTUAL_W - 220, 72, 4);

      drawPillRow(
        ctx,
        TECH_NODES.map((t) => t.name),
        96,
        VIRTUAL_H - 210,
        VIRTUAL_W - 200,
        accent
      );
    } else {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText(`03 / 06  ·  WHAT I BUILD  ·  ${service.index}`, 96, 122);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 88px ${FONT_DISPLAY}`;
      ctx.fillText(service.title, 96, 250);

      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 36px ${FONT_MONO}`;
      ctx.fillText(service.stackNote.toUpperCase(), 96, 324);

      ctx.fillStyle = '#d4d4d8';
      ctx.font = `400 46px ${FONT_SANS}`;
      wrapText(ctx, service.summary, 96, 424, VIRTUAL_W - 220, 64, 2);

      let y = 576;
      for (const deliv of service.deliverables) {
        ctx.fillStyle = '#9bb4ff';
        ctx.font = `700 44px ${FONT_SANS}`;
        ctx.fillText('›', 96, y);
        ctx.fillStyle = '#f4f4f5';
        ctx.font = `400 42px ${FONT_SANS}`;
        wrapText(ctx, deliv, 146, y, VIRTUAL_W - 260, 56, 2);
        y += 116;
      }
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
  ctx.strokeStyle = hexToRgba(accent, 0.55);
  ctx.lineWidth = 3;

  // Frame box
  drawRoundedRect(ctx, cx - 165, cy - 165, 330, 330, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(accent, 0.72);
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
    // Store towers & network graph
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
    drawArchitecturalBackdrop(ctx, project.accentColor, focused);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 36px ${FONT_MONO}`;
    ctx.fillText(`04 / 06  ·  PROJECT ${project.index}  ·  ${project.category.toUpperCase()}`, 96, 122);

    ctx.fillStyle = project.status === 'Live' ? '#9bb4ff' : '#d4d4d8';
    ctx.font = `600 32px ${FONT_MONO}`;
    ctx.fillText(`● ${project.status.toUpperCase()}`, 96, 182);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 108px ${FONT_DISPLAY}`;
    ctx.fillText(project.name, 96, 320);

    drawProjectSchematic(ctx, project.sculpture, project.accentColor);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = `400 48px ${FONT_SANS}`;
    const afterDesc = wrapText(ctx, project.description, 96, 434, VIRTUAL_W - 560, 68, 3);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = `400 42px ${FONT_SANS}`;
    wrapText(ctx, project.details, 96, afterDesc + 24, VIRTUAL_W - 560, 58, 3);

    drawPillRow(ctx, project.technologies, 96, VIRTUAL_H - 188, VIRTUAL_W - 220, project.accentColor);

    // Subtle 4-project progress dots at bottom-left
    const projIdx = PROJECTS.findIndex((p) => p.id === project.id);
    for (let i = 0; i < PROJECTS.length; i += 1) {
      const isCur = i === projIdx;
      drawRoundedRect(ctx, 96 + i * 56, VIRTUAL_H - 72, isCur ? 42 : 18, 10, 5);
      ctx.fillStyle = isCur ? '#ffffff' : 'rgba(255, 255, 255, 0.22)';
      ctx.fill();
    }

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 28px ${FONT_MONO}`;
    ctx.fillText('TAP CARD FOR FULL INSPECTOR  ↗', VIRTUAL_W - 640, VIRTUAL_H - 54);
  });
}

export function drawJourneyStagePlate(
  bundle: SpatialCanvasBundle,
  step: JourneyStep,
  stepIdx: number
): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    const isLatest = stepIdx === JOURNEY_STEPS.length - 1;
    drawArchitecturalBackdrop(ctx, isLatest ? '#9bb4ff' : '#638cff', true);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 36px ${FONT_MONO}`;
    ctx.fillText(`05 / 06  ·  JOURNEY  ·  ${step.phase} OF 0${JOURNEY_STEPS.length}`, 96, 122);

    if (step.highlight) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 34px ${FONT_MONO}`;
      ctx.fillText(`★ ${step.highlight.toUpperCase()}`, 96, 184);
    } else if (isLatest) {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `600 34px ${FONT_MONO}`;
      ctx.fillText('● CURRENT ACTIVE STAGE', 96, 184);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 92px ${FONT_DISPLAY}`;
    const afterTitle = wrapText(ctx, step.title, 96, 310, VIRTUAL_W - 260, 108, 2);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 50px ${FONT_SANS}`;
    wrapText(ctx, step.description, 96, afterTitle + 36, VIRTUAL_W - 220, 72, 4);

    // FHD Visual Milestone Pipeline Track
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
        ctx.strokeStyle = 'rgba(155, 180, 255, 0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, trackY, active ? 20 : 12, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#ffffff' : passed ? '#9bb4ff' : '#27272a';
      ctx.fill();

      ctx.fillStyle = active ? '#ffffff' : '#71717a';
      ctx.font = `${active ? '700' : '500'} 28px ${FONT_MONO}`;
      ctx.fillText(`0${i + 1}`, cx - 18, trackY + 56);
    }
  });
}

export function drawContactTotemPlate(
  bundle: SpatialCanvasBundle,
  istTime: string,
  selectedSocial: SocialChannel
): void {
  withVirtualFHD(bundle, () => {
    const { ctx } = bundle;
    drawArchitecturalBackdrop(ctx, selectedSocial.color, true);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 36px ${FONT_MONO}`;
    ctx.fillText(`06 / 06  ·  CONTACT  ·  NEW DELHI ${istTime.toUpperCase()} IST`, 96, 122);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 98px ${FONT_DISPLAY}`;
    ctx.fillText('Have a project in mind?', 96, 266);
    ctx.fillStyle = '#9bb4ff';
    ctx.fillText("Let's talk.", 96, 376);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 48px ${FONT_SANS}`;
    wrapText(
      ctx,
      'Open to custom Discord bot development, responsive websites, and collaborative web builds.',
      96,
      494,
      VIRTUAL_W - 220,
      68,
      3
    );

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(96, VIRTUAL_H - 300);
    ctx.lineTo(VIRTUAL_W - 110, VIRTUAL_H - 300);
    ctx.stroke();

    ctx.fillStyle = '#71717a';
    ctx.font = `600 30px ${FONT_MONO}`;
    ctx.fillText('DIRECT EMAIL', 96, VIRTUAL_H - 236);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 50px ${FONT_MONO}`;
    ctx.fillText(BRAND_PROFILE.email, 96, VIRTUAL_H - 166);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 34px ${FONT_MONO}`;
    ctx.fillText(`${selectedSocial.label.toUpperCase()}  ·  ${selectedSocial.handle}`, 96, VIRTUAL_H - 78);
  });
}

export function drawChannelTagPlate(bundle: SpatialCanvasBundle, social: SocialChannel, active: boolean): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 512, height / 172);
  traceChamferedPath(ctx, 6, 6, 500, 160, 14, 34, 14, 28);
  ctx.fillStyle = active ? 'rgba(22, 26, 42, 0.95)' : 'rgba(9, 11, 18, 0.88)';
  ctx.fill();
  ctx.strokeStyle = active ? '#ffffff' : hexToRgba(social.color, 0.55);
  ctx.lineWidth = active ? 3.5 : 2.2;
  ctx.stroke();

  ctx.fillStyle = active ? '#ffffff' : '#e4e4e7';
  ctx.font = `700 44px ${FONT_DISPLAY}`;
  ctx.fillText(social.label.toUpperCase(), 34, 74);
  ctx.fillStyle = active ? '#9bb4ff' : '#a1a1aa';
  ctx.font = `500 30px ${FONT_MONO}`;
  ctx.fillText(social.handle, 34, 126);
  ctx.restore();
  bundle.texture.needsUpdate = true;
}

export function getSocialById(id: string): SocialChannel {
  return SOCIAL_CHANNELS.find((s) => s.id === id) ?? SOCIAL_CHANNELS[0];
}
