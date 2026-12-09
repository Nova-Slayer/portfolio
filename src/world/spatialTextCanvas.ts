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

export function createSpatialCanvas(width: number, height: number): SpatialCanvasBundle {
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

function drawObsidianBackdrop(
  bundle: SpatialCanvasBundle,
  accent = '#9bb4ff',
  highlighted = false
): void {
  const { ctx, width, height } = bundle;
  ctx.clearRect(0, 0, width, height);

  drawRoundedRect(ctx, 4, 4, width - 8, height - 8, 28);
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, highlighted ? 'rgba(18, 20, 30, 0.92)' : 'rgba(11, 12, 18, 0.88)');
  bg.addColorStop(0.55, 'rgba(6, 7, 11, 0.90)');
  bg.addColorStop(1, 'rgba(3, 3, 6, 0.94)');
  ctx.fillStyle = bg;
  ctx.fill();

  // Subtle upper chrome catchlight gradient
  const sheen = ctx.createLinearGradient(0, 0, width, 0);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.5, highlighted ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.22)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = highlighted ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = highlighted ? 2.5 : 1.5;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(width * 0.12, 6);
  ctx.lineTo(width * 0.88, 6);
  ctx.strokeStyle = sheen;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Delicate ambient corner tint inside panel
  const glow = ctx.createRadialGradient(width * 0.18, height * 0.15, 10, width * 0.18, height * 0.15, width * 0.72);
  glow.addColorStop(0, hexToRgba(accent, highlighted ? 0.14 : 0.07));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  drawRoundedRect(ctx, 4, 4, width - 8, height - 8, 28);
  ctx.fill();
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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 8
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
        // Draw final truncated line cleanly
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
  maxWidth: number
): void {
  ctx.font = `500 18px ${FONT_MONO}`;
  let x = startX;
  let cy = y;
  for (const label of pills) {
    const textW = ctx.measureText(label.toUpperCase()).width;
    const pillW = textW + 28;
    if (x + pillW > startX + maxWidth) {
      x = startX;
      cy += 42;
    }
    drawRoundedRect(ctx, x, cy, pillW, 32, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#d4d4d8';
    ctx.fillText(label.toUpperCase(), x + 14, cy + 22);
    x += pillW + 10;
  }
}

export function drawHomeIdentityPlate(bundle: SpatialCanvasBundle): void {
  const { ctx, width } = bundle;
  drawObsidianBackdrop(bundle, '#9bb4ff', true);

  // Top zone eyebrow
  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.fillText(`01  —  ${BRAND_PROFILE.name.toUpperCase()}  ·  ${BRAND_PROFILE.location.toUpperCase()}`, 44, 64);

  // Monumental NOVA SLAYER display heading with silver/sapphire shimmer
  const titleGrad = ctx.createLinearGradient(44, 90, width * 0.85, 190);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#e4e4e7');
  titleGrad.addColorStop(0.82, '#9bb4ff');
  titleGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = titleGrad;
  ctx.font = `700 84px ${FONT_DISPLAY}`;
  ctx.fillText('NOVA SLAYER', 42, 162);

  // Role subtitle
  ctx.fillStyle = '#e4e4e7';
  ctx.font = `600 32px ${FONT_DISPLAY}`;
  ctx.fillText(BRAND_PROFILE.title, 44, 218);

  // Personal tagline
  ctx.fillStyle = '#a1a1aa';
  ctx.font = `400 24px ${FONT_SANS}`;
  wrapText(ctx, BRAND_PROFILE.tagline, 44, 266, width - 88, 34, 3);

  // Divider line
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 356);
  ctx.lineTo(width - 44, 356);
  ctx.stroke();

  drawPillRow(
    ctx,
    [`${PROJECTS.length} Open Builds`, 'Android-First Rig', 'Node.js & Web'],
    44,
    378,
    width - 88
  );

  bundle.texture.needsUpdate = true;
}

export function drawAboutBioPlate(bundle: SpatialCanvasBundle, focused: boolean): void {
  const { ctx, width } = bundle;
  drawObsidianBackdrop(bundle, '#638cff', focused);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('02  —  ABOUT / BACKGROUND', 40, 56);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillText(BRAND_PROFILE.status.toUpperCase(), width - 140, 56);

  ctx.fillStyle = '#fafafa';
  ctx.font = `700 42px ${FONT_DISPLAY}`;
  ctx.fillText('Building directly from an', 40, 114);
  ctx.fillStyle = '#9bb4ff';
  ctx.fillText('Android phone.', 40, 164);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 22px ${FONT_SANS}`;
  let nextY = wrapText(ctx, BRAND_PROFILE.aboutParagraphs[0], 40, 216, width - 80, 31, 4);
  ctx.fillStyle = '#a1a1aa';
  wrapText(ctx, BRAND_PROFILE.aboutParagraphs[1], 40, nextY + 12, width - 80, 31, 4);

  drawPillRow(
    ctx,
    ['Android Workflow', 'Discord Automation', 'Offline Web Utilities', 'Gaming'],
    40,
    bundle.height - 74,
    width - 80
  );

  bundle.texture.needsUpdate = true;
}

export function drawAboutProfilePlate(bundle: SpatialCanvasBundle, focused: boolean): void {
  const { ctx, width } = bundle;
  drawObsidianBackdrop(bundle, '#8e7cf6', focused);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('QUICK PROFILE  ·  SPECIFICATION', 40, 56);

  let y = 104;
  BRAND_PROFILE.aboutTraits.forEach((trait, idx) => {
    ctx.fillStyle = '#71717a';
    ctx.font = `500 16px ${FONT_MONO}`;
    ctx.fillText(trait.label.toUpperCase(), 40, y);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.fillText(trait.value, 240, y);

    if (idx < BRAND_PROFILE.aboutTraits.length - 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, y + 18);
      ctx.lineTo(width - 40, y + 18);
      ctx.stroke();
    }
    y += 56;
  });

  // Bottom highlight strip
  ctx.fillStyle = '#9bb4ff';
  ctx.font = `500 17px ${FONT_MONO}`;
  ctx.fillText('NEW DELHI · BOTS, TOOLS & WEB', 40, bundle.height - 34);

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
  drawObsidianBackdrop(bundle, accent, true);

  if (tab === 'skills') {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillText(`03  —  SKILLS & CORE STACK  ·  ${skill.category.toUpperCase()}`, 40, 54);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 46px ${FONT_DISPLAY}`;
    ctx.fillText(skill.name, 40, 114);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillText(skill.levelLabel.toUpperCase(), 40, 150);

    // Optional progress bar gauge for Python (56%)
    let textStartY = 198;
    if (skill.progress !== undefined) {
      drawRoundedRect(ctx, 40, 174, width - 80, 10, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fill();

      drawRoundedRect(ctx, 40, 174, ((width - 80) * skill.progress) / 100, 10, 5);
      const barGrad = ctx.createLinearGradient(40, 0, width - 40, 0);
      barGrad.addColorStop(0, '#9bb4ff');
      barGrad.addColorStop(1, '#ffffff');
      ctx.fillStyle = barGrad;
      ctx.fill();
      textStartY = 224;
    }

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 22px ${FONT_SANS}`;
    const afterDesc = wrapText(ctx, skill.description, 40, textStartY, width - 80, 32, 3);

    ctx.fillStyle = '#71717a';
    ctx.font = `500 16px ${FONT_MONO}`;
    ctx.fillText('EVERYDAY USAGE', 40, afterDesc + 16);

    ctx.fillStyle = '#e4e4e7';
    ctx.font = `400 20px ${FONT_SANS}`;
    wrapText(ctx, skill.usage, 40, afterDesc + 48, width - 80, 28, 2);

    const linkedNames = skill.connections
      .map((id) => SKILL_NODES.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .map((n) => `↔ ${n}`);
    drawPillRow(ctx, linkedNames, 40, height - 64, width - 80);
  } else if (tab === 'stack') {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillText('03  —  WORKFLOW ESSENTIALS  ·  TOOLS & PLATFORMS', 40, 54);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 46px ${FONT_DISPLAY}`;
    ctx.fillText(tech.name, 40, 118);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillText(tech.role.toUpperCase(), 40, 156);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 23px ${FONT_SANS}`;
    wrapText(ctx, tech.description, 40, 212, width - 80, 34, 4);

    drawPillRow(
      ctx,
      TECH_NODES.map((t) => t.name),
      40,
      height - 96,
      width - 80
    );
  } else {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillText(`03  —  WHAT I BUILD  ·  ${service.index}`, 40, 54);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 40px ${FONT_DISPLAY}`;
    ctx.fillText(service.title, 40, 112);

    ctx.fillStyle = '#9bb4ff';
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillText(service.stackNote.toUpperCase(), 40, 146);

    ctx.fillStyle = '#d4d4d8';
    ctx.font = `400 22px ${FONT_SANS}`;
    wrapText(ctx, service.summary, 40, 194, width - 80, 30, 2);

    let y = 266;
    for (const deliv of service.deliverables) {
      ctx.fillStyle = '#9bb4ff';
      ctx.fillText('•', 42, y);
      ctx.fillStyle = '#e4e4e7';
      ctx.font = `400 19px ${FONT_SANS}`;
      wrapText(ctx, deliv, 64, y, width - 104, 26, 2);
      y += 46;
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
  drawObsidianBackdrop(bundle, project.accentColor, focused);

  // Header index + category + status
  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText(`${project.index}  ·  ${project.category.toUpperCase()}`, 38, 52);

  ctx.fillStyle = project.status === 'Live' ? '#9bb4ff' : '#d4d4d8';
  ctx.font = `600 16px ${FONT_MONO}`;
  const statusLabel = project.status.toUpperCase();
  const sw = ctx.measureText(statusLabel).width;
  ctx.fillText(statusLabel, width - sw - 38, 52);

  // Project Name
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 44px ${FONT_DISPLAY}`;
  ctx.fillText(project.name, 38, 114);

  // Description + architectural details
  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 21px ${FONT_SANS}`;
  const afterDesc = wrapText(ctx, project.description, 38, 162, width - 76, 30, 3);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `400 18px ${FONT_SANS}`;
  wrapText(ctx, project.details, 38, afterDesc + 10, width - 76, 26, 3);

  // Tech pills
  drawPillRow(ctx, project.technologies, 38, height - 74, width - 76);

  bundle.texture.needsUpdate = true;
}

export function drawJourneyStagePlate(
  bundle: SpatialCanvasBundle,
  step: JourneyStep,
  stepIdx: number
): void {
  const { ctx, width, height } = bundle;
  const isLatest = stepIdx === JOURNEY_STEPS.length - 1;
  drawObsidianBackdrop(bundle, isLatest ? '#9bb4ff' : '#638cff', true);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText(`05  —  JOURNEY  ·  ${step.phase} / 0${JOURNEY_STEPS.length}`, 40, 54);

  if (step.highlight) {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 17px ${FONT_MONO}`;
    const hw = ctx.measureText(step.highlight.toUpperCase()).width;
    ctx.fillText(step.highlight.toUpperCase(), width - hw - 40, 54);
  } else if (isLatest) {
    ctx.fillStyle = '#9bb4ff';
    ctx.font = `600 17px ${FONT_MONO}`;
    ctx.fillText('● ACTIVE', width - 130, 54);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 40px ${FONT_DISPLAY}`;
  wrapText(ctx, step.title, 40, 114, width - 80, 48, 2);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 22px ${FONT_SANS}`;
  wrapText(ctx, step.description, 40, 214, width - 80, 32, 4);

  // Compact step breadcrumb bar along bottom
  ctx.font = `500 15px ${FONT_MONO}`;
  let bx = 40;
  for (let i = 0; i < JOURNEY_STEPS.length; i += 1) {
    const active = i === stepIdx;
    drawRoundedRect(ctx, bx, height - 58, 72, 26, 13);
    ctx.fillStyle = active ? '#f4f4f5' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.fillStyle = active ? '#030305' : '#71717a';
    ctx.fillText(`STG 0${i + 1}`, bx + 11, height - 40);
    bx += 82;
  }

  bundle.texture.needsUpdate = true;
}

export function drawContactTotemPlate(
  bundle: SpatialCanvasBundle,
  istTime: string,
  selectedSocial: SocialChannel
): void {
  const { ctx, width, height } = bundle;
  drawObsidianBackdrop(bundle, selectedSocial.color, true);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('06  —  CONTACT & CHANNELS', 40, 54);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `500 17px ${FONT_MONO}`;
  const timeText = `NEW DELHI · ${istTime.toUpperCase()} IST`;
  const tw = ctx.measureText(timeText).width;
  ctx.fillText(timeText, width - tw - 40, 54);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 44px ${FONT_DISPLAY}`;
  ctx.fillText('Have a project in mind?', 40, 116);
  ctx.fillStyle = '#9bb4ff';
  ctx.fillText("Let's talk.", 40, 166);

  ctx.fillStyle = '#d4d4d8';
  ctx.font = `400 21px ${FONT_SANS}`;
  wrapText(
    ctx,
    'Open to custom Discord bot development, responsive websites, and collaborative web builds. Send a message anytime.',
    40,
    214,
    width - 80,
    30,
    3
  );

  // Highlight selected channel + email
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(40, height - 118);
  ctx.lineTo(width - 40, height - 118);
  ctx.stroke();

  ctx.fillStyle = '#71717a';
  ctx.font = `500 16px ${FONT_MONO}`;
  ctx.fillText('DIRECT EMAIL', 40, height - 88);
  ctx.fillStyle = '#fafafa';
  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.fillText(BRAND_PROFILE.email, 40, height - 58);

  ctx.fillStyle = '#9bb4ff';
  ctx.font = `500 16px ${FONT_MONO}`;
  const label = `${selectedSocial.label.toUpperCase()} · ${selectedSocial.handle}`;
  const lw = ctx.measureText(label).width;
  ctx.fillText(label, width - lw - 40, height - 58);

  bundle.texture.needsUpdate = true;
}

export function drawChannelTagPlate(bundle: SpatialCanvasBundle, social: SocialChannel, active: boolean): void {
  const { ctx } = bundle;
  drawObsidianBackdrop(bundle, social.color, active);
  ctx.fillStyle = active ? '#ffffff' : '#d4d4d8';
  ctx.font = `700 26px ${FONT_DISPLAY}`;
  ctx.fillText(social.label.toUpperCase(), 24, 46);
  ctx.fillStyle = active ? '#9bb4ff' : '#a1a1aa';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText(social.handle, 24, 78);
  bundle.texture.needsUpdate = true;
}

export function getSocialById(id: string): SocialChannel {
  return SOCIAL_CHANNELS.find((s) => s.id === id) ?? SOCIAL_CHANNELS[0];
}
