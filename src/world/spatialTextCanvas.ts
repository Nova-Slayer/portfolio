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

const FONT_DISPLAY = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const FONT_SANS = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

export function createSpatialCanvas(width = 1120, height = 700): SpatialCanvasBundle {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  return { texture, canvas, ctx, width, height };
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

/**
 * Draws an asymmetric diagonal-chamfered studio monolith card silhouette
 * with stepped edge notch, micro-blueprint grid, left sapphire chrome spine,
 * and corner alignment ticks — leaving the upper-right cutout cleanly framed.
 */
function traceChamferedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cutTL = 18,
  cutTR = 68,
  cutBR = 22,
  cutBL = 54
): void {
  const notchW = 148;
  const notchH = 12;
  ctx.beginPath();
  ctx.moveTo(x + cutTL, y);
  // Top stepped notch accent
  ctx.lineTo(x + w * 0.56, y);
  ctx.lineTo(x + w * 0.56 + 14, y + notchH);
  ctx.lineTo(x + w * 0.56 + notchW, y + notchH);
  ctx.lineTo(x + w * 0.56 + notchW + 14, y);
  ctx.lineTo(x + w - cutTR, y);
  // Diagonal chamfer top-right
  ctx.lineTo(x + w, y + cutTR);
  // Bottom-right cut
  ctx.lineTo(x + w, y + h - cutBR);
  ctx.lineTo(x + w - cutBR, y + h);
  // Bottom edge
  ctx.lineTo(x + cutBL, y + h);
  // Diagonal chamfer bottom-left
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
  bundle: SpatialCanvasBundle,
  accent = '#9bb4ff',
  highlighted = true
): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);

  const pad = 10;
  const w = width - pad * 2;
  const h = height - pad * 2;

  ctx.save();
  traceChamferedPath(ctx, pad, pad, w, h);

  // Translucent dark smoked glass fill so liquid chrome glints softly behind card
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, highlighted ? 'rgba(13, 15, 24, 0.84)' : 'rgba(9, 10, 16, 0.78)');
  bg.addColorStop(0.55, 'rgba(6, 7, 12, 0.86)');
  bg.addColorStop(1, 'rgba(3, 3, 7, 0.90)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // Subtle architectural blueprint dot-matrix / crosshairs inside clip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  for (let gx = 48; gx < width - 30; gx += 44) {
    for (let gy = 48; gy < height - 30; gy += 44) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // Ambient subtle top-left corner radial tint
  const glow = ctx.createRadialGradient(width * 0.16, height * 0.18, 20, width * 0.16, height * 0.18, width * 0.7);
  glow.addColorStop(0, hexToRgba(accent, highlighted ? 0.16 : 0.08));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Upper-right circular sculpture docking reticle
  const cx = width - 96;
  const cy = 96;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(accent, 0.35);
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Left vertical glowing chrome accent spine
  const spineGrad = ctx.createLinearGradient(0, 56, 0, height - 72);
  spineGrad.addColorStop(0, '#ffffff');
  spineGrad.addColorStop(0.45, accent);
  spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(pad + 18, 56, 4, height - 130);

  ctx.restore();

  // Crisp outer metallic perimeter rim
  traceChamferedPath(ctx, pad, pad, w, h);
  const borderGrad = ctx.createLinearGradient(0, 0, width, height);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  borderGrad.addColorStop(0.35, hexToRgba(accent, 0.42));
  borderGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
  borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.38)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = highlighted ? 2.4 : 1.5;
  ctx.stroke();

  // Inner technical corner hairline tick
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + w - 98, pad + 26);
  ctx.lineTo(pad + w - 42, pad + 26);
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
  ctx.font = `600 22px ${FONT_MONO}`;
  let x = startX;
  let cy = y;
  for (const label of pills) {
    const upper = label.toUpperCase();
    const textW = ctx.measureText(upper).width;
    const pillW = textW + 34;
    if (x + pillW > startX + maxWidth) {
      x = startX;
      cy += 50;
    }
    drawRoundedRect(ctx, x, cy, pillW, 40, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.34);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e4e4e7';
    ctx.fillText(upper, x + 17, cy + 27);
    x += pillW + 12;
  }
}

export function drawHomeIdentityPlate(bundle: SpatialCanvasBundle): void {
  const { ctx, width, height } = bundle;
  drawArchitecturalBackdrop(bundle, '#9bb4ff', true);

  // Zone Header
  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 23px ${FONT_MONO}`;
  ctx.fillText(`01 / 06  ·  ${BRAND_PROFILE.name.toUpperCase()}`, 56, 72);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.fillText(BRAND_PROFILE.location.toUpperCase(), 56, 104);

  // Giant NOVA SLAYER Title
  const titleGrad = ctx.createLinearGradient(56, 140, width * 0.84, 290);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.58, '#e4e4e7');
  titleGrad.addColorStop(0.84, '#9bb4ff');
  titleGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = titleGrad;
  ctx.font = `700 108px ${FONT_DISPLAY}`;
  ctx.fillText('NOVA SLAYER', 52, 232);

  // Role
  ctx.fillStyle = '#f4f4f5';
  ctx.font = `600 42px ${FONT_DISPLAY}`;
  ctx.fillText(BRAND_PROFILE.title, 56, 304);

  // Tagline (Big crisp type!)
  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 32px ${FONT_SANS}`;
  wrapText(ctx, BRAND_PROFILE.tagline, 56, 370, width - 160, 44, 3);

  // Architectural separator
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, height - 154);
  ctx.lineTo(width - 68, height - 154);
  ctx.stroke();

  drawPillRow(
    ctx,
    [`${PROJECTS.length} Open Builds`, 'Android-First Rig', 'Node.js & Web'],
    56,
    height - 122,
    width - 130
  );

  // Scroll guidance caption bottom right
  ctx.fillStyle = '#71717a';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('SCROLL TO EXPLORE  ↓', width - 290, height - 34);

  bundle.texture.needsUpdate = true;
}

export function drawAboutUnifiedPlate(bundle: SpatialCanvasBundle, tab: 'bio' | 'profile'): void {
  const { ctx, width, height } = bundle;
  drawArchitecturalBackdrop(bundle, tab === 'bio' ? '#638cff' : '#8e7cf6', true);

  if (tab === 'bio') {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 23px ${FONT_MONO}`;
    ctx.fillText('02 / 06  ·  ABOUT & WORKFLOW', 56, 72);

    ctx.fillStyle = '#fafafa';
    ctx.font = `700 52px ${FONT_DISPLAY}`;
    ctx.fillText('Building directly from', 56, 146);
    ctx.fillStyle = '#9bb4ff';
    ctx.fillText('an Android phone.', 56, 206);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = `400 30px ${FONT_SANS}`;
    const nextY = wrapText(ctx, BRAND_PROFILE.aboutParagraphs[0], 56, 272, width - 140, 42, 4);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = `400 28px ${FONT_SANS}`;
    wrapText(ctx, BRAND_PROFILE.aboutParagraphs[1], 56, nextY + 18, width - 140, 40, 4);

    drawPillRow(
      ctx,
      ['Android Rig', 'Discord Automation', 'Offline Web Utilities', 'Gaming'],
      56,
      height - 96,
      width - 120,
      '#638cff'
    );
  } else {
    ctx.fillStyle = '#a78bfa';
    ctx.font = `600 23px ${FONT_MONO}`;
    ctx.fillText('02 / 06  ·  PROFILE SPECIFICATION', 56, 72);

    ctx.fillStyle = '#fafafa';
    ctx.font = `700 48px ${FONT_DISPLAY}`;
    ctx.fillText('Developer Dossier', 56, 140);

    let y = 208;
    BRAND_PROFILE.aboutTraits.forEach((trait, idx) => {
      ctx.fillStyle = '#71717a';
      ctx.font = `600 21px ${FONT_MONO}`;
      ctx.fillText(trait.label.toUpperCase(), 56, y);

      ctx.fillStyle = '#f4f4f5';
      ctx.font = `600 30px ${FONT_SANS}`;
      ctx.fillText(trait.value, 340, y);

      if (idx < BRAND_PROFILE.aboutTraits.length - 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(56, y + 24);
        ctx.lineTo(width - 68, y + 24);
        ctx.stroke();
      }
      y += 74;
    });
  }

  bundle.texture.needsUpdate = true;
}

export function drawSkillDetailPlate(
  bundle: SpatialCanvasBundle,
  skill: SkillNode,
  tab: 'skills' | 'stack' | 'services',
  tech: TechNode,
  service: ServiceItem
): void {
  const { ctx, width, height } = bundle;
  const accent = tab === 'skills' ? skill.color : tab === 'stack' ? tech.color : service.color;
  drawArchitecturalBackdrop(bundle, accent, true);

  if (tab === 'skills') {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 23px ${FONT_MONO}`;
    ctx.fillText(`03 / 06  ·  SKILLS  ·  ${skill.category.toUpperCase()}`, 56, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 64px ${FONT_DISPLAY}`;
    ctx.fillText(skill.name, 56, 154);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 26px ${FONT_MONO}`;
    ctx.fillText(skill.levelLabel.toUpperCase(), 56, 198);

    let textStartY = 258;
    if (skill.progress !== undefined) {
      // Segmented chamfered progress meter (Python 56%)
      const totalSegs = 20;
      const activeSegs = Math.round((skill.progress / 100) * totalSegs);
      const segW = (width - 180) / totalSegs - 6;
      for (let s = 0; s < totalSegs; s += 1) {
        ctx.fillStyle = s < activeSegs ? '#9bb4ff' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(56 + s * (segW + 6), 226, segW, 14);
      }
      textStartY = 294;
    }

    ctx.fillStyle = '#e4e4e7';
    ctx.font = `400 30px ${FONT_SANS}`;
    const afterDesc = wrapText(ctx, skill.description, 56, textStartY, width - 130, 42, 3);

    ctx.fillStyle = '#71717a';
    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillText('EVERYDAY USAGE', 56, afterDesc + 24);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 28px ${FONT_SANS}`;
    wrapText(ctx, skill.usage, 56, afterDesc + 64, width - 130, 38, 2);

    const linkedNames = skill.connections
      .map((id) => SKILL_NODES.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .map((n) => `↔ ${n}`);
    drawPillRow(ctx, linkedNames, 56, height - 92, width - 120, accent);
  } else if (tab === 'stack') {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 23px ${FONT_MONO}`;
    ctx.fillText('03 / 06  ·  WORKFLOW ESSENTIALS', 56, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 64px ${FONT_DISPLAY}`;
    ctx.fillText(tech.name, 56, 158);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 26px ${FONT_MONO}`;
    ctx.fillText(tech.role.toUpperCase(), 56, 206);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = `400 32px ${FONT_SANS}`;
    wrapText(ctx, tech.description, 56, 280, width - 130, 44, 4);

    drawPillRow(
      ctx,
      TECH_NODES.map((t) => t.name),
      56,
      height - 124,
      width - 120,
      accent
    );
  } else {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 23px ${FONT_MONO}`;
    ctx.fillText(`03 / 06  ·  WHAT I BUILD  ·  ${service.index}`, 56, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 52px ${FONT_DISPLAY}`;
    ctx.fillText(service.title, 56, 150);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 24px ${FONT_MONO}`;
    ctx.fillText(service.stackNote.toUpperCase(), 56, 194);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 30px ${FONT_SANS}`;
    wrapText(ctx, service.summary, 56, 256, width - 130, 40, 2);

    let y = 348;
    for (const deliv of service.deliverables) {
      ctx.fillStyle = '#9bb4ff';
      ctx.font = `700 28px ${FONT_SANS}`;
      ctx.fillText('›', 56, y);
      ctx.fillStyle = '#f4f4f5';
      ctx.font = `400 26px ${FONT_SANS}`;
      wrapText(ctx, deliv, 86, y, width - 150, 34, 2);
      y += 66;
    }
  }

  bundle.texture.needsUpdate = true;
}

export function drawProjectPlate(
  bundle: SpatialCanvasBundle,
  project: ProjectItem,
  focused: boolean
): void {
  const { ctx, width, height } = bundle;
  drawArchitecturalBackdrop(bundle, project.accentColor, focused);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 23px ${FONT_MONO}`;
  ctx.fillText(`04 / 06  ·  PROJECT ${project.index}  ·  ${project.category.toUpperCase()}`, 56, 72);

  ctx.fillStyle = project.status === 'Live' ? '#9bb4ff' : '#d4d4d8';
  ctx.font = `600 21px ${FONT_MONO}`;
  ctx.fillText(`● ${project.status.toUpperCase()}`, 56, 112);

  // Big clear title
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 66px ${FONT_DISPLAY}`;
  ctx.fillText(project.name, 56, 192);

  // Large readable copy
  ctx.fillStyle = '#e4e4e7';
  ctx.font = `400 30px ${FONT_SANS}`;
  const afterDesc = wrapText(ctx, project.description, 56, 258, width - 130, 42, 3);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `400 26px ${FONT_SANS}`;
  wrapText(ctx, project.details, 56, afterDesc + 16, width - 130, 36, 3);

  drawPillRow(ctx, project.technologies, 56, height - 102, width - 120, project.accentColor);

  ctx.fillStyle = '#71717a';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('TAP CARD FOR FULL INSPECTOR  ↗', width - 405, height - 34);

  bundle.texture.needsUpdate = true;
}

export function drawJourneyStagePlate(
  bundle: SpatialCanvasBundle,
  step: JourneyStep,
  stepIdx: number
): void {
  const { ctx, width, height } = bundle;
  const isLatest = stepIdx === JOURNEY_STEPS.length - 1;
  drawArchitecturalBackdrop(bundle, isLatest ? '#9bb4ff' : '#638cff', true);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 23px ${FONT_MONO}`;
  ctx.fillText(`05 / 06  ·  JOURNEY  ·  ${step.phase} OF 0${JOURNEY_STEPS.length}`, 56, 72);

  if (step.highlight) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillText(`★ ${step.highlight.toUpperCase()}`, 56, 112);
  } else if (isLatest) {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillText('● CURRENT ACTIVE STAGE', 56, 112);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 54px ${FONT_DISPLAY}`;
  const afterTitle = wrapText(ctx, step.title, 56, 186, width - 150, 64, 2);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 31px ${FONT_SANS}`;
  wrapText(ctx, step.description, 56, afterTitle + 24, width - 130, 44, 4);

  // Connected visual timeline rail across bottom of card
  const trackY = height - 86;
  const startX = 68;
  const endX = width - 92;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(startX, trackY);
  ctx.lineTo(endX, trackY);
  ctx.stroke();

  const span = endX - startX;
  const activeRatio = stepIdx / (JOURNEY_STEPS.length - 1);
  ctx.strokeStyle = '#9bb4ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(startX, trackY);
  ctx.lineTo(startX + span * activeRatio, trackY);
  ctx.stroke();

  for (let i = 0; i < JOURNEY_STEPS.length; i += 1) {
    const cx = startX + (span * i) / (JOURNEY_STEPS.length - 1);
    const active = i === stepIdx;
    const passed = i <= stepIdx;
    ctx.beginPath();
    ctx.arc(cx, trackY, active ? 13 : 8, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#ffffff' : passed ? '#9bb4ff' : '#27272a';
    ctx.fill();

    ctx.fillStyle = active ? '#ffffff' : '#71717a';
    ctx.font = `${active ? '700' : '500'} 18px ${FONT_MONO}`;
    ctx.fillText(`0${i + 1}`, cx - 12, trackY + 34);
  }

  bundle.texture.needsUpdate = true;
}

export function drawContactTotemPlate(
  bundle: SpatialCanvasBundle,
  istTime: string,
  selectedSocial: SocialChannel
): void {
  const { ctx, width, height } = bundle;
  drawArchitecturalBackdrop(bundle, selectedSocial.color, true);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 23px ${FONT_MONO}`;
  ctx.fillText(`06 / 06  ·  CONTACT  ·  NEW DELHI ${istTime.toUpperCase()} IST`, 56, 72);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 60px ${FONT_DISPLAY}`;
  ctx.fillText('Have a project in mind?', 56, 158);
  ctx.fillStyle = '#9bb4ff';
  ctx.fillText("Let's talk.", 56, 224);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 30px ${FONT_SANS}`;
  wrapText(
    ctx,
    'Open to custom Discord bot development, responsive websites, and collaborative web builds.',
    56,
    296,
    width - 130,
    42,
    3
  );

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, height - 180);
  ctx.lineTo(width - 68, height - 180);
  ctx.stroke();

  ctx.fillStyle = '#71717a';
  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.fillText('DIRECT EMAIL', 56, height - 138);
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 30px ${FONT_MONO}`;
  ctx.fillText(BRAND_PROFILE.email, 56, height - 96);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 22px ${FONT_MONO}`;
  ctx.fillText(`${selectedSocial.label.toUpperCase()}  ·  ${selectedSocial.handle}`, 56, height - 42);

  bundle.texture.needsUpdate = true;
}

export function drawChannelTagPlate(bundle: SpatialCanvasBundle, social: SocialChannel, active: boolean): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);
  traceChamferedPath(ctx, 4, 4, width - 8, height - 8, 10, 22, 10, 18);
  ctx.fillStyle = active ? 'rgba(20, 24, 38, 0.94)' : 'rgba(8, 10, 16, 0.86)';
  ctx.fill();
  ctx.strokeStyle = active ? '#ffffff' : hexToRgba(social.color, 0.45);
  ctx.lineWidth = active ? 2.5 : 1.5;
  ctx.stroke();

  ctx.fillStyle = active ? '#ffffff' : '#e4e4e7';
  ctx.font = `700 30px ${FONT_DISPLAY}`;
  ctx.fillText(social.label.toUpperCase(), 24, 48);
  ctx.fillStyle = active ? '#9bb4ff' : '#a1a1aa';
  ctx.font = `500 21px ${FONT_MONO}`;
  ctx.fillText(social.handle, 24, 82);
  bundle.texture.needsUpdate = true;
}

export function getSocialById(id: string): SocialChannel {
  return SOCIAL_CHANNELS.find((s) => s.id === id) ?? SOCIAL_CHANNELS[0];
}
