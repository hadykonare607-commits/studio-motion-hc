import {
  drawBackgroundMediaLayer,
  drawImageCover,
  getBodyFont,
  getDisplayFont,
  getInitials,
  StudioAssets,
  withElementTransform,
} from '@/src/motion/canvasPrimitives';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutExpo,
  lerp,
  progress,
} from '@/src/motion/easing';
import {
  drawCinematicBackdrop,
  drawLightSweep,
  withAlpha,
} from '@/src/motion/cinematic';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export type TroiscoupsAssets = StudioAssets;

const MONO = '"JetBrains Mono", monospace';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function splitIntoLines(text: string, maxChars: number, maxLines = 4): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && next.length > maxChars) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = next;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.length ? lines : [text];
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size: number,
  align: CanvasTextAlign = 'left',
  opacity = 1
): void {
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.font = `600 ${Math.round(size)}px ${MONO}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

interface HeadLine {
  text: string;
  color?: string;
  blur?: number;
}

function wrapWords(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  font: string,
  weight: number,
  size: number
): string[] {
  ctx.save();
  ctx.font = `${weight} ${Math.round(size)}px ${font}`;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxW) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  // Avoid a lonely short word at the end of a line ("... texte, des" / "et du").
  for (let i = 0; i < lines.length - 1; i++) {
    const parts = lines[i].split(' ');
    if (parts.length > 2) {
      const last = parts[parts.length - 1];
      if (last.length <= 3 && !/[,.!?]$/.test(last)) {
        lines[i] = parts.slice(0, -1).join(' ');
        lines[i + 1] = `${last} ${lines[i + 1]}`;
      }
    }
  }
  ctx.restore();
  return lines.length ? lines : [text];
}

/**
 * Finds the largest type size that keeps the copy inside `maxLines`.
 * This prevents the old template from silently truncating the last words.
 */
function fitTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxLines: number,
  maxSize: number,
  minSize: number,
  font: string,
  weight: number
): { size: number; lines: string[] } {
  let size = maxSize;
  while (size > minSize) {
    const lines = wrapWords(ctx, text, maxW, font, weight, size);
    const last = lines[lines.length - 1]?.trim() ?? '';
    const orphan = lines.length > 1 && last.length <= 3;
    if (lines.length <= maxLines && !orphan) return { size, lines };
    size -= 2;
  }
  const lines = wrapWords(ctx, text, maxW, font, weight, minSize);
  return { size: minSize, lines: lines.slice(0, maxLines) };
}


function drawHeadline(
  ctx: CanvasRenderingContext2D,
  lines: HeadLine[],
  x: number,
  y: number,
  size: number,
  lineH: number,
  font: string,
  weight: number,
  color: string,
  time: number,
  start: number,
  maxW: number,
  align: 'left' | 'center' = 'left'
): void {
  lines.forEach((line, index) => {
    let s = size;
    ctx.font = `${weight} ${Math.round(s)}px ${font}`;
    while (ctx.measureText(line.text).width > maxW && s > size * 0.5) {
      s -= 2;
      ctx.font = `${weight} ${Math.round(s)}px ${font}`;
    }
    const p = easeOutExpo(progress(time, start + index * 0.08, start + 0.66 + index * 0.08));
    const ly = y + index * lineH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(
      align === 'center' ? x - maxW / 2 - 30 : x - 30,
      ly - lineH * 0.58,
      maxW + 60,
      lineH * 1.16
    );
    ctx.clip();
    ctx.globalAlpha *= clamp(p * 1.5, 0, 1);
    ctx.translate(0, (1 - p) * lineH * 0.85);
    if (line.blur) ctx.filter = `blur(${line.blur.toFixed(1)}px)`;
    ctx.font = `${weight} ${Math.round(s)}px ${font}`;
    ctx.fillStyle = line.color ?? color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(line.text, x, ly, maxW);
    ctx.restore();
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  lineH: number,
  font: string,
  weight: number,
  color: string,
  align: 'left' | 'center' = 'left',
  opacity = 1
): void {
  const words = text.split(/\s+/).filter(Boolean);
  ctx.save();
  ctx.font = `${weight} ${Math.round(size)}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.globalAlpha *= opacity;
  let line = '';
  let row = 0;
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (line && ctx.measureText(next).width > maxW) {
      ctx.fillText(line, x, y + row * lineH, maxW);
      line = words[i];
      row++;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lineH, maxW);
  ctx.restore();
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  dark = true,
  glowColor = '#60a5fa'
): void {
  ctx.save();
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.65)' : 'rgba(15,23,42,0.16)';
  ctx.shadowBlur = dark ? Math.max(24, w * 0.09) : Math.max(18, w * 0.06);
  ctx.shadowOffsetY = dark ? Math.max(10, w * 0.03) : Math.max(6, w * 0.02);

  roundRectPath(ctx, x, y, w, h, r);
  if (dark) {
    const grad = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
    grad.addColorStop(0, 'rgba(28,38,60,0.84)');
    grad.addColorStop(0.52, 'rgba(12,18,32,0.9)');
    grad.addColorStop(1, 'rgba(6,10,20,0.96)');
    ctx.fillStyle = grad;
  } else {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(255,255,255,0.98)');
    grad.addColorStop(1, 'rgba(246,249,253,0.94)');
    ctx.fillStyle = grad;
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = Math.max(1, w * 0.0028);
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.1)';
  ctx.stroke();

  if (dark) {
    const sheen = ctx.createLinearGradient(x, y, x + w, y + h * 0.4);
    sheen.addColorStop(0, 'rgba(255,255,255,0.11)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.015)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.strokeStyle = withAlpha(glowColor, 0.18);
    ctx.beginPath();
    ctx.moveTo(x + r, y + 1);
    ctx.lineTo(x + w - r, y + 1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOrb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  glow = true
): void {
  ctx.save();
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 1.6;
  }
  const g = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.38, r * 0.05, cx, cy, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, '#dbeafe');
  g.addColorStop(0.58, color);
  g.addColorStop(0.88, '#0b1c48');
  g.addColorStop(1, '#050a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  const spec = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.4, 0, cx - r * 0.34, cy - r * 0.4, r * 0.55);
  spec.addColorStop(0, 'rgba(255,255,255,0.95)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.34, r * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.99, Math.PI * 1.08, Math.PI * 1.62);
  ctx.stroke();
  ctx.restore();
}

function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  press = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 24);
  ctx.lineTo(6.4, 18.2);
  ctx.lineTo(12.4, 29);
  ctx.lineTo(17.2, 26.4);
  ctx.lineTo(11.2, 16);
  ctx.lineTo(19.6, 15.2);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (press > 0.01) {
    ctx.beginPath();
    ctx.arc(9, 9, 10 + press * 26, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - press)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCinemaCaptions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  caption: string,
  fontScale: number,
  font: string
): void {
  const text = caption.trim();
  if (!text) return;

  const fit = fitTextBlock(
    ctx,
    text,
    w * 0.8,
    2,
    26 * fontScale,
    17 * fontScale,
    font,
    600
  );
  const lh = fit.size * 1.32;
  const baseY = h - 48 - (fit.lines.length - 1) * lh;

  const scrim = ctx.createLinearGradient(0, h * 0.72, 0, h);
  scrim.addColorStop(0, 'rgba(3,6,14,0)');
  scrim.addColorStop(0.55, 'rgba(3,6,14,0.32)');
  scrim.addColorStop(1, 'rgba(3,6,14,0.62)');
  ctx.save();
  ctx.fillStyle = scrim;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  ctx.font = `600 ${Math.round(fit.size)}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  fit.lines.forEach((line, index) => {
    ctx.fillText(line, w / 2, baseY + index * lh, w * 0.82);
  });
  ctx.restore();
}

function drawChrome(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  slots: ComputedSceneSlot[]
): void {
  const total = Math.max(1, slots[slots.length - 1]?.end ?? 1);
  const accent = project.accentColor || '#60a5fa';
  const light = activeSlot.key === 'tension' && time < activeSlot.start + (activeSlot.end - activeSlot.start) * 0.46;
  const ink = light ? 'rgba(15,23,42,0.62)' : 'rgba(255,255,255,0.62)';

  ctx.save();
  const margin = Math.round(w * 0.045);
  const top = Math.round(h * 0.062);
  drawLabel(ctx, `${project.companyName}®`, margin, top, ink, Math.max(9, w * 0.0075));
  drawLabel(
    ctx,
    `MOTION DESIGN / ${String(activeSlot.index).padStart(2, '0')}`,
    w - margin,
    top,
    ink,
    Math.max(9, w * 0.0075),
    'right'
  );

  // Hairline + progress.
  const barY = h - Math.max(2, h * 0.004);
  ctx.fillStyle = light ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, barY, w, Math.max(2, h * 0.004));
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, accent);
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  ctx.fillRect(0, barY, w * clamp(time / total, 0, 1), Math.max(2, h * 0.004));
  ctx.restore();
}

function drawGhostMotionCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rotate: number,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rotate);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 24);
  ctx.fillStyle = 'rgba(96,165,250,0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawPhotoCard(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rotate: number,
  accent: string,
  progressValue: number,
  bracket = true
): void {
  const pop = easeOutBack(progressValue);
  if (pop <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy + (1 - pop) * h * 0.16);
  ctx.rotate(rotate);
  ctx.scale(lerp(0.94, 1, pop), lerp(0.94, 1, pop));
  ctx.shadowColor = 'rgba(15,23,42,0.28)';
  ctx.shadowBlur = Math.max(20, w * 0.1);
  ctx.shadowOffsetY = Math.max(10, h * 0.03);

  roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.max(18, w * 0.05));
  const frame = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  frame.addColorStop(0, '#ffffff');
  frame.addColorStop(1, '#e8eef6');
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const pad = Math.max(6, w * 0.025);
  if (img && img.complete && img.naturalWidth > 0) {
    drawImageCover(ctx, img, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, Math.max(12, w * 0.04), false);
  } else {
    roundRectPath(ctx, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, Math.max(12, w * 0.04));
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, accent);
    g.addColorStop(1, '#071126');
    ctx.fillStyle = g;
    ctx.fill();
    drawOrb(ctx, 0, -h * 0.08, Math.min(w, h) * 0.18, accent);
  }

  if (bracket) {
    const bw = w * 0.28;
    const bh = h * 0.13;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, w * 0.008);
    const bx = -w * 0.18;
    const by = -h * 0.16;
    ctx.beginPath();
    ctx.moveTo(bx, by + bh);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.moveTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw, by + bh * 1.5);
    ctx.stroke();
  }

  // Bottom scrim for captions.
  const scrim = ctx.createLinearGradient(0, h * 0.2, 0, h / 2);
  scrim.addColorStop(0, 'rgba(0,0,0,0)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = scrim;
  roundRectPath(ctx, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, Math.max(12, w * 0.04));
  ctx.fill();
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  fill: string,
  text: string,
  textColor: string,
  font: string,
  size: number,
  shadowColor?: string
): void {
  ctx.save();
  if (shadowColor) {
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 22;
  }
  roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.font = `700 ${Math.round(size)}px ${font}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1, w - 22);
  ctx.restore();
}

function drawSpeedCurve(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const px = x + p * w;
    const py = y + h - eased * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  const move = (Math.sin(time * 1.8) * 0.5 + 0.5);
  const easedMove = move < 0.5 ? 2 * move * move : 1 - Math.pow(-2 * move + 2, 2) / 2;
  drawOrb(ctx, x + move * w, y + h - easedMove * h, 5, color, false);
  ctx.restore();
}

function drawEqualizer(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number, color: string, bars = 9): void {
  const gap = w / bars;
  for (let i = 0; i < bars; i++) {
    const bh = h * (0.25 + Math.abs(Math.sin(time * 5 + i * 0.62)) * 0.75);
    roundRectPath(ctx, x + i * gap + gap * 0.18, y + h - bh, Math.max(2, gap * 0.44), bh, gap * 0.22);
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : color;
    ctx.fill();
  }
}

function drawPhone(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  logo: HTMLImageElement | null,
  accent: string,
  cobalt: string,
  rotate = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = Math.max(30, w * 0.25);
  ctx.shadowOffsetY = Math.max(18, h * 0.04);

  roundRectPath(ctx, -w / 2, -h / 2, w, h, w * 0.13);
  ctx.fillStyle = '#0a0e18';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(1.5, w * 0.008);
  ctx.stroke();

  const pad = w * 0.055;
  roundRectPath(ctx, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, w * 0.09);
  const screen = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  screen.addColorStop(0, '#1749d8');
  screen.addColorStop(0.55, '#0e34b4');
  screen.addColorStop(1, '#071a55');
  ctx.fillStyle = screen;
  ctx.fill();

  // Notch.
  roundRectPath(ctx, -w * 0.16, -h / 2 + pad * 0.8, w * 0.32, h * 0.018, h * 0.009);
  ctx.fillStyle = '#05070d';
  ctx.fill();

  drawOrb(ctx, 0, -h * 0.08 + Math.sin(time * 1.7) * h * 0.01, w * 0.24, accent);
  ctx.font = `800 ${Math.round(w * 0.09)}px ${getDisplayFont(project.fontPairing)}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(project.companyName, 0, h * 0.12, w - pad * 4);

  drawPill(
    ctx,
    0,
    h * 0.39,
    w * 0.68,
    h * 0.072,
    '#ffffff',
    'Prête à poster',
    '#0b1220',
    getBodyFont(project.fontPairing),
    w * 0.052
  );
  ctx.restore();
}

export function renderTroiscoupsFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const activeSlot = getSlotByTime(slots, time);
  const localT = Math.max(0, time - activeSlot.start);
  const dur = Math.max(1, activeSlot.end - activeSlot.start);
  const p = clamp(localT / dur, 0, 1);

  const isPortrait = h > w;
  const isSquare = Math.abs(w - h) < 20;
  const fs = isPortrait ? 0.78 : isSquare ? 0.9 : 1;
  const display = getDisplayFont(project.fontPairing);
  const body = getBodyFont(project.fontPairing);
  const accent = project.accentColor || '#60a5fa';
  const cobalt = project.bgColor || '#1645d8';
  const ice = project.surfaceColor || '#edf1f7';
  const dark = project.secondaryColor || '#07090e';
  const ink = project.textColor || '#ffffff';
  const uid = activeSlot.uid;

  const camera = 1.012 + p * 0.022;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(camera, camera);
  ctx.translate(-w / 2, -h / 2);

  if (activeSlot.key === 'hook') {
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'dark', accent: cobalt, glow: accent, seed: 1 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    // Oversized watermark.
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.font = `800 ${Math.round(190 * fs)}px ${display}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('01', w * 0.98, h * 0.18);
    ctx.restore();

    drawLabel(ctx, 'PORTFOLIO 2026 / MOTION DESIGN', w * 0.07, h * 0.165, accent, 11 * fs, 'left', 0.9);

    const hookFit = fitTextBlock(
      ctx,
      project.hookHeadline,
      w * (isPortrait ? 0.84 : 0.5),
      4,
      104 * fs,
      62 * fs,
      display,
      800
    );
    const hookLineH = hookFit.size * 1.02;
    const hookTop = h * (isPortrait ? 0.26 : 0.29);
    const hookEnd = hookTop + (hookFit.lines.length - 1) * hookLineH;
    const hookLines: HeadLine[] = hookFit.lines.map((text, i, arr) => ({
      text,
      color: i >= arr.length - 1 ? accent : edgeWhite(ink),
    }));
    if (hookLines.length === 1) {
      hookLines[0] = { ...hookLines[0], color: edgeWhite(ink) };
    }

    withElementTransform(ctx, w, h, project, uid, 'hook-headline', w * (isPortrait ? 0.5 : 0.3), h * 0.42, () => {
      drawHeadline(
        ctx,
        hookLines,
        w * (isPortrait ? 0.06 : 0.07),
        hookTop,
        hookFit.size,
        hookLineH,
        display,
        800,
        edgeWhite(ink),
        time,
        activeSlot.start + 0.18,
        w * (isPortrait ? 0.86 : 0.5)
      );
    });

    withElementTransform(ctx, w, h, project, uid, 'hook-subline', w * 0.28, h * 0.72, () => {
      drawWrappedText(
        ctx,
        project.hookSubline,
        w * 0.07,
        Math.min(h * 0.73, hookEnd + 48 * fs),
        w * (isPortrait ? 0.82 : 0.44),
        18 * fs,
        26 * fs,
        body,
        500,
        'rgba(226,236,255,0.68)',
        'left',
        clamp(progress(localT, 0.55, 1.1), 0, 1)
      );
    });

    // Floating UI panel, right.
    const panelX = w * (isPortrait ? 0.5 : 0.775);
    const panelY = h * (isPortrait ? 0.66 : 0.47);
    const panelW = w * (isPortrait ? 0.62 : 0.285);
    const panelH = panelW * 1.02;
    withElementTransform(ctx, w, h, project, uid, 'tr-hook-card', panelX, panelY, () => {
      const enter = easeOutExpo(progress(localT, 0.15, 0.95));
      ctx.save();
      ctx.globalAlpha *= clamp(enter, 0, 1);
      ctx.translate(panelX, panelY + (1 - enter) * h * 0.08);
      ctx.rotate(lerp(-0.16, -0.09, enter) + Math.sin(time * 0.7) * 0.012);

      drawGhostMotionCard(ctx, -18, 10, panelW, panelH, -0.03, 0.45);
      drawGhostMotionCard(ctx, -9, 5, panelW, panelH, -0.015, 0.6);
      drawGlassCard(ctx, -panelW / 2, -panelH / 2, panelW, panelH, 26, true, accent);

      const inset = panelW * 0.07;
      roundRectPath(ctx, -panelW / 2 + inset, -panelH / 2 + inset, panelW - inset * 2, panelH - inset * 2, 18);
      const screen = ctx.createLinearGradient(0, -panelH / 2, 0, panelH / 2);
      screen.addColorStop(0, 'rgba(23,73,216,0.35)');
      screen.addColorStop(0.5, 'rgba(8,13,25,0.2)');
      screen.addColorStop(1, 'rgba(4,7,14,0.6)');
      ctx.fillStyle = screen;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = `600 ${Math.round(9 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('MOTION / 00:07', -panelW / 2 + inset * 1.5, -panelH / 2 + inset * 1.7);

      ctx.beginPath();
      ctx.arc(panelW / 2 - inset * 1.8, -panelH / 2 + inset * 1.7, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();

      drawOrb(ctx, 0, -panelH * 0.06, panelW * 0.19, accent);

      // Play ring.
      ctx.beginPath();
      ctx.arc(0, -panelH * 0.06, panelW * 0.29, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -panelH * 0.06, panelW * 0.225, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();

      // Play triangle in frosted circle.
      ctx.beginPath();
      ctx.arc(0, -panelH * 0.06, panelW * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-panelW * 0.012, -panelH * 0.06 - panelW * 0.026);
      ctx.lineTo(panelW * 0.03, -panelH * 0.06);
      ctx.lineTo(-panelW * 0.012, -panelH * 0.06 + panelW * 0.026);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Waveform.
      drawEqualizer(
        ctx,
        -panelW * 0.31,
        panelH * 0.2,
        panelW * 0.62,
        panelH * 0.1,
        time,
        accent,
        13
      );

      // Progress line.
      const barY = panelH * 0.36;
      roundRectPath(ctx, -panelW * 0.33, barY, panelW * 0.66, 3, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fill();
      roundRectPath(ctx, -panelW * 0.33, barY, panelW * 0.42, 3, 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.font = `600 ${Math.round(8.5 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.textAlign = 'right';
      ctx.fillText('00:29', panelW * 0.33, barY + 16);

      // Clicking cursor.
      const cursorP = progress(localT, 0.55, 2.2);
      const cx = lerp(-panelW * 0.52, panelW * 0.08, easeInOutCubic(clamp(cursorP)));
      const cy = lerp(panelH * 0.46, panelH * 0.02, easeInOutCubic(clamp(cursorP)));
      const press = clamp(1 - Math.abs(localT - 2.25) / 0.2, 0, 1);
      drawCursor(ctx, cx, cy, 0.95, press);
      ctx.restore();
    });

    // Struck-through chips.
    withElementTransform(ctx, w, h, project, uid, 'tr-hook-chips', w * 0.25, h * 0.82, () => {
      const labels = [project.hookTag || 'Caméra', project.hookClock || 'Décor', 'Acteur'];
      const chipW = (isPortrait ? 128 : 146) * fs;
      const chipH = (isPortrait ? 42 : 46) * fs;
      const gap = 12 * fs;
      const totalW = chipW * 3 + gap * 2;
      const startX = w * 0.07;
      labels.forEach((label, i) => {
        const enter = easeOutBack(progress(localT, 0.7 + i * 0.1, 1.0 + i * 0.1));
        if (enter <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= clamp(enter, 0, 1);
        ctx.translate(startX + i * (chipW + gap) + chipW / 2, h * 0.82 + (1 - enter) * 10);
        ctx.scale(enter, enter);
        drawGlassCard(ctx, -chipW / 2, -chipH / 2, chipW, chipH, chipH / 2, true, accent);
        ctx.font = `600 ${Math.round(14 * fs)}px ${body}`;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 1, chipW - 18);

        const strike = easeOutExpo(progress(localT, 1.45 + i * 0.12, 1.9 + i * 0.12));
        if (strike > 0.01) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-chipW * 0.38, 1);
          ctx.lineTo(-chipW * 0.38 + chipW * 0.76 * strike, 1);
          ctx.stroke();
        }
        ctx.restore();
      });
      void totalW;
    });

    drawLightSweep(ctx, w, h, progress(localT, 3.4, 4.6), 0.16);
  } else if (activeSlot.key === 'tension') {
    const flip = p > 0.47;
    const tone = flip ? 'blue' : 'light';
    drawCinematicBackdrop(ctx, w, h, time, {
      tone,
      accent: cobalt,
      glow: accent,
      seed: 2,
    });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.font = `800 ${Math.round(180 * fs)}px ${display}`;
    ctx.fillStyle = flip ? '#ffffff' : cobalt;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('02', w * 0.98, h * 0.18);
    ctx.restore();

    drawLabel(
      ctx,
      flip ? 'LA DIFFÉRENCE' : 'LE PROBLÈME',
      w * 0.07,
      h * 0.165,
      flip ? accent : cobalt,
      11 * fs
    );

    const tensionPhrases = project.tensionHeadline
      .split(/(?<=[,.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const tensionFit = fitTextBlock(
      ctx,
      tensionPhrases.length >= 2 ? tensionPhrases.join(' ') : project.tensionHeadline,
      w * (isPortrait ? 0.84 : 0.53),
      4,
      78 * fs,
      52 * fs,
      display,
      800
    );
    const lines: HeadLine[] = tensionFit.lines.map((text, i, arr) => ({
      text,
      color: i === arr.length - 1 ? (flip ? '#dbeafe' : cobalt) : flip ? '#ffffff' : '#0b1220',
    }));

    withElementTransform(ctx, w, h, project, uid, 'tension-headline', w * (isPortrait ? 0.5 : 0.3), h * 0.42, () => {
      if (flip) {
        // Motion trails on the last line.
        const last = lines[lines.length - 1];
        const ly = h * (isPortrait ? 0.3 : 0.28) + (lines.length - 1) * tensionFit.size * 1.12;
        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.filter = 'blur(10px)';
        ctx.font = `800 ${Math.round(tensionFit.size)}px ${display}`;
        ctx.fillStyle = accent;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(last.text, w * 0.07 - 26, ly);
        ctx.fillText(last.text, w * 0.07 + 26, ly);
        ctx.restore();
      }
      drawHeadline(
        ctx,
        lines,
        w * 0.07,
        h * (isPortrait ? 0.3 : 0.28),
        tensionFit.size,
        tensionFit.size * 1.12,
        display,
        800,
        flip ? '#ffffff' : '#0b1220',
        time,
        activeSlot.start + 0.18,
        w * (isPortrait ? 0.86 : 0.53)
      );
    });

    const cardX = w * (isPortrait ? 0.5 : 0.79);
    const cardY = h * (isPortrait ? 0.68 : 0.5);
    const cardW = w * (isPortrait ? 0.52 : 0.235);
    const cardH = cardW * (isPortrait ? 1.18 : 1.24);
    withElementTransform(ctx, w, h, project, uid, 'tr-tension-compare', cardX, cardY, () => {
      if (flip) {
        drawGhostMotionCard(ctx, cardX - 22, cardY + 6, cardW, cardH, 0.03, 0.7);
        drawGhostMotionCard(ctx, cardX - 11, cardY + 3, cardW, cardH, 0.015, 0.85);
      }
      drawPhotoCard(
        ctx,
        assets.teamImgs[1] ?? assets.teamImgs[0],
        cardX,
        cardY,
        cardW,
        cardH,
        0.055,
        accent,
        progress(localT, 0.25, 0.9)
      );
      const isMove = p > 0.5;
      drawPill(
        ctx,
        cardX,
        cardY + cardH * 0.44,
        isMove ? cardW * 0.56 : cardW * 0.58,
        34 * fs,
        isMove ? cobalt : '#ffffff',
        isMove ? 'Mouvement' : 'Image fixe',
        isMove ? '#ffffff' : '#0b1220',
        body,
        13.5 * fs,
        isMove ? withAlpha(cobalt, 0.55) : 'rgba(0,0,0,0.18)'
      );
    });

    drawLabel(
      ctx,
      'NX-08 / 0:29 → 0:30',
      w * 0.07,
      h * 0.76,
      flip ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.45)',
      10 * fs,
      'left',
      0.95
    );

    withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w * 0.3, h * 0.82, () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w * 0.073, h * 0.82, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = flip ? accent : cobalt;
      ctx.fill();
      ctx.restore();
      drawWrappedText(
        ctx,
        project.tensionVerdict,
        w * 0.085,
        h * 0.805,
        w * (isPortrait ? 0.84 : 0.5),
        17 * fs,
        24 * fs,
        body,
        600,
        flip ? 'rgba(255,255,255,0.82)' : 'rgba(15,23,42,0.7)',
        'left',
        clamp(progress(localT, 0.4, 1.0), 0, 1)
      );
    });

    const flash = clamp(1 - Math.abs(p - 0.47) / 0.045, 0, 1);
    if (flash > 0.01) {
      ctx.save();
      ctx.fillStyle = withAlpha(cobalt, flash * 0.92);
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  } else if (activeSlot.key === 'solution') {
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'light', accent: cobalt, glow: accent, seed: 3 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.font = `800 ${Math.round(170 * fs)}px ${display}`;
    ctx.fillStyle = cobalt;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeSlot.index, w * 0.97, h * 0.2);
    ctx.restore();

    drawLabel(ctx, 'LA SOLUTION / 04 RÉGLAGES', w * 0.07, h * 0.165, cobalt, 11 * fs);

    withElementTransform(ctx, w, h, project, uid, 'solution-headline', w * 0.3, h * 0.3, () => {
      drawHeadline(
        ctx,
        [
          { text: 'Mais bouger', color: '#0b1220' },
          { text: 'ne suffit pas.', color: cobalt },
        ],
        w * 0.07,
        h * 0.225,
        76 * fs,
        80 * fs,
        display,
        800,
        '#0b1220',
        time,
        activeSlot.start + 0.12,
        w * (isPortrait ? 0.86 : 0.6)
      );
    });

    withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w * 0.3, h * 0.43, () => {
      drawWrappedText(
        ctx,
        project.solutionKicker,
        w * 0.07,
        h * 0.4,
        w * (isPortrait ? 0.82 : 0.44),
        15 * fs,
        22 * fs,
        body,
        600,
        'rgba(15,23,42,0.55)',
        'left',
        clamp(progress(localT, 0.4, 0.9), 0, 1)
      );
    });

    const labels = project.solutionSubline
      .split('·')
      .map((s) => s.replace(/^\s*\d+\.\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 4);
    const rowLabels = labels.length === 4 ? labels : ['Vitesse', 'Flou', 'Raccords', 'Son'];
    const rowX = w * 0.07;
    const rowW = w * 0.86;
    const rowH = (isPortrait ? 66 : 60) * fs;
    const startY = h * 0.455;

    rowLabels.forEach((label, index) => {
      const rowUid = ['tr-sol-speed', 'tr-sol-blur', 'tr-sol-cut', 'tr-sol-sound'][index];
      const enter = easeOutExpo(progress(localT, 0.3 + index * 0.12, 0.9 + index * 0.12));
      const on = easeInOutCubic(progress(localT, 2.5 + index * 0.35, 2.85 + index * 0.35));
      const y = startY + index * (rowH + 6 * fs);
      withElementTransform(ctx, w, h, project, uid, rowUid, rowX + rowW / 2, y + rowH / 2, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(enter, 0, 1);
        ctx.translate((1 - enter) * -30, 0);

        if (on > 0.01) {
          ctx.save();
          ctx.globalAlpha *= on;
          ctx.shadowColor = withAlpha(cobalt, 0.4);
          ctx.shadowBlur = 26;
          roundRectPath(ctx, rowX, y, rowW, rowH, 14);
          const g = ctx.createLinearGradient(rowX, 0, rowX + rowW, 0);
          g.addColorStop(0, cobalt);
          g.addColorStop(1, '#2f68e8');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.restore();
        }

        roundRectPath(ctx, rowX, y, rowW, rowH, 14);
        ctx.strokeStyle = on > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = `600 ${Math.round(10 * fs)}px ${MONO}`;
        ctx.fillStyle = on > 0.5 ? 'rgba(255,255,255,0.65)' : cobalt;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${index + 1}`, rowX + 22 * fs, y + rowH / 2);

        ctx.font = `700 ${Math.round(27 * fs)}px ${display}`;
        ctx.fillStyle = on > 0.5 ? '#ffffff' : '#0b1220';
        ctx.fillText(label, rowX + 58 * fs, y + rowH / 2, rowW * 0.55);

        const vx = rowX + rowW - (isPortrait ? 64 : 96) * fs;
        const vy = y + rowH / 2;
        if (index === 0) {
          drawSpeedCurve(ctx, vx, vy - 14, 78 * fs, 28, time, on > 0.5 ? '#ffffff' : cobalt);
        } else if (index === 1) {
          ctx.font = `800 ${Math.round(17 * fs)}px ${display}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = on > 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(22,69,216,0.28)';
          ctx.fillText('VITE', vx + 34 * fs - Math.sin(time * 8) * 8, vy);
          ctx.fillStyle = on > 0.5 ? '#ffffff' : cobalt;
          ctx.fillText('VITE', vx + 34 * fs, vy);
        } else if (index === 2) {
          const box = 20 * fs;
          ctx.strokeStyle = on > 0.5 ? 'rgba(255,255,255,0.65)' : 'rgba(22,69,216,0.4)';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(vx, vy - box / 2, box, box);
          ctx.strokeRect(vx + 46 * fs, vy - box / 2, box, box);
          const jp = (Math.sin(time * 2.2) * 0.5 + 0.5);
          ctx.beginPath();
          ctx.moveTo(vx + box, vy);
          ctx.lineTo(vx + 46 * fs, vy);
          ctx.stroke();
          drawOrb(ctx, vx + box + (46 * fs - box) * jp, vy, 4 * fs, on > 0.5 ? '#ffffff' : cobalt, false);
        } else {
          drawEqualizer(ctx, vx, vy - 14, 78 * fs, 28, time, on > 0.5 ? '#ffffff' : cobalt, 8);
        }
        ctx.restore();
      });
    });

    drawLabel(
      ctx,
      'VITESSE · FLOU · RACCORDS · SON',
      w * 0.07,
      h * 0.875,
      'rgba(15,23,42,0.42)',
      10 * fs
    );
    drawLabel(
      ctx,
      'LE DÉTAIL FAIT LA DIFFÉRENCE',
      w * 0.93,
      h * 0.875,
      cobalt,
      10 * fs,
      'right',
      0.7
    );
  } else if (activeSlot.key === 'metrics') {
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'dark', accent: cobalt, glow: accent, seed: 4 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    // Animated graph behind.
    ctx.save();
    ctx.strokeStyle = withAlpha(accent, 0.18);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    const gx0 = w * 0.06;
    const gx1 = w * 0.94;
    const gy = h * 0.46;
    ctx.moveTo(gx0, gy);
    ctx.bezierCurveTo(w * 0.34, gy - h * 0.12, w * 0.62, gy + h * 0.16, gx1, gy - h * 0.2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.font = `800 ${Math.round(180 * fs)}px ${display}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeSlot.index, w * 0.98, h * 0.2);
    ctx.restore();

    drawLabel(ctx, 'PREUVES / STUDIO', w * 0.07, h * 0.165, accent, 11 * fs);

    const metricsFit = fitTextBlock(
      ctx,
      project.metricsHeadline,
      w * (isPortrait ? 0.84 : 0.7),
      2,
      52 * fs,
      38 * fs,
      display,
      800
    );
    withElementTransform(ctx, w, h, project, uid, 'metrics-headline', w * 0.3, h * 0.24, () => {
      drawHeadline(
        ctx,
        metricsFit.lines.map((text, i, arr) => ({
          text,
          color: i === arr.length - 1 ? accent : '#ffffff',
        })),
        w * 0.07,
        h * 0.23,
        metricsFit.size,
        metricsFit.size * 1.1,
        display,
        800,
        '#ffffff',
        time,
        activeSlot.start + 0.12,
        w * (isPortrait ? 0.84 : 0.7)
      );
    });

    const stats = project.metrics.slice(0, 3);
    const colW = isPortrait ? w * 0.86 : w * 0.26;
    const gap = isPortrait ? h * 0.11 : w * 0.035;
    const startX = w * 0.07;
    const baseY = isPortrait ? h * 0.48 : h * 0.56;

    stats.forEach((metric, index) => {
      const numMatch = metric.value.match(/^([\d.,]+)(.*)$/);
      const numeric = numMatch ? parseFloat(numMatch[1].replace(',', '.')) : 0;
      const suffix = numMatch ? numMatch[2] : metric.value;
      const countP = easeOutExpo(progress(localT, 0.45 + index * 0.16, 1.7 + index * 0.16));
      const shown = Math.round(numeric * countP);
      const x = startX + index * (colW + gap);
      const y = isPortrait ? baseY + index * (h * 0.13) : baseY;
      const enter = easeOutExpo(progress(localT, 0.3 + index * 0.14, 0.9 + index * 0.14));
      ctx.save();
      ctx.globalAlpha *= clamp(enter, 0, 1);
      drawLabel(ctx, `0${index + 1}`, x, y - h * 0.11, 'rgba(255,255,255,0.4)', 10 * fs);

      ctx.font = `800 ${Math.round(108 * fs)}px ${display}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${shown}${suffix}`, x, y, colW);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha *= clamp(enter, 0, 1);
      ctx.font = `600 ${Math.round(12 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(metric.label.toUpperCase(), x, y + h * 0.105, colW);
      ctx.strokeStyle = withAlpha(accent, 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.075);
      ctx.lineTo(x + Math.min(colW, w * 0.12) * countP, y + h * 0.075);
      ctx.stroke();
      ctx.restore();

      if (!isPortrait && index < stats.length - 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + colW + gap * 0.45, y - h * 0.12);
        ctx.lineTo(x + colW + gap * 0.45, y + h * 0.12);
        ctx.stroke();
        ctx.restore();
      }
    });

    // Marquee.
    const marqueeY = h * 0.795;
    ctx.save();
    ctx.beginPath();
    ctx.rect(w * 0.07, marqueeY - 20, w * 0.86, 40);
    ctx.clip();
    ctx.font = `600 ${Math.round(11 * fs)}px ${MONO}`;
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.textBaseline = 'middle';
    const marquee = 'SCRIPT — VOIX OFF — SOUND DESIGN — MONTAGE — ÉTALONNAGE — DIRECTION ARTISTIQUE — ';
    const mw = ctx.measureText(marquee).width;
    const offset = (time * 42) % mw;
    for (let i = -1; i < 3; i++) {
      ctx.fillText(marquee, w * 0.07 + i * mw - offset, marqueeY);
    }
    ctx.restore();
    drawLightSweep(ctx, w, h, progress(localT, 3.4, 4.6), 0.1);
  } else if (activeSlot.key === 'pillars') {
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'blue', accent: cobalt, glow: accent, seed: 5 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.font = `800 ${Math.round(190 * fs)}px ${display}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('05', w * 0.98, h * 0.18);
    ctx.restore();

    drawLabel(ctx, 'CE QUE ÇA SERT À FAIRE', w * 0.07, h * 0.165, 'rgba(255,255,255,0.7)', 11 * fs);

    withElementTransform(ctx, w, h, project, uid, 'pillars-headline', w * 0.3, h * 0.24, () => {
      drawHeadline(
        ctx,
        [{ text: project.pillarsHeadline, color: '#ffffff' }],
        w * 0.07,
        h * 0.23,
        54 * fs,
        60 * fs,
        display,
        800,
        '#ffffff',
        time,
        activeSlot.start + 0.12,
        w * (isPortrait ? 0.84 : 0.62)
      );
    });

    const activeRow = Math.min(2, Math.floor(progress(localT, 1.2, 4.8) * 3));
    const rowX = w * 0.07;
    const rowW = w * (isPortrait ? 0.86 : 0.52);
    const rowStart = h * 0.38;
    const rowH = isPortrait ? h * 0.11 : h * 0.14;

    project.pillars.slice(0, 3).forEach((pillar, index) => {
      const enter = easeOutExpo(progress(localT, 0.35 + index * 0.12, 0.95 + index * 0.12));
      const active = index === activeRow;
      const y = rowStart + index * rowH;
      ctx.save();
      ctx.globalAlpha *= clamp(enter, 0, 1) * (active ? 1 : 0.46);
      ctx.translate((1 - enter) * -24, 0);

      if (active) {
        const g = ctx.createLinearGradient(rowX, 0, rowX + rowW, 0);
        g.addColorStop(0, 'rgba(255,255,255,0.16)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(rowX - 16, y - rowH * 0.42, rowW + 32, rowH * 0.84);
      }

      ctx.font = `600 ${Math.round(10 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${index + 1}`, rowX, y);

      ctx.font = `700 ${Math.round(42 * fs)}px ${display}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(pillar.title, rowX + 46 * fs, y, rowW * 0.7);

      ctx.font = `500 ${Math.round(13 * fs)}px ${body}`;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(pillar.subtitle, rowX + 46 * fs, y + 34 * fs, rowW * 0.72);

      if (active) {
        const arrowX = rowX + rowW - 16;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(arrowX - 26, y);
        ctx.lineTo(arrowX, y);
        ctx.moveTo(arrowX - 9, y - 9);
        ctx.lineTo(arrowX, y);
        ctx.lineTo(arrowX - 9, y + 9);
        ctx.stroke();
      }
      ctx.restore();
    });

    const phoneX = w * (isPortrait ? 0.5 : 0.82);
    const phoneY = h * (isPortrait ? 0.83 : 0.54);
    const phoneW = w * (isPortrait ? 0.34 : 0.18);
    const phoneH = phoneW * 1.92;
    withElementTransform(ctx, w, h, project, uid, 'tr-pillars-4k', phoneX, phoneY, () => {
      const enter = easeOutExpo(progress(localT, 0.25, 1.0));
      if (enter <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= enter;
      drawPhone(ctx, phoneX, phoneY, phoneW, phoneH, time, project, assets.logoImg, accent, cobalt, -0.09);
      drawPill(
        ctx,
        phoneX - phoneW * 0.36,
        phoneY - phoneH * 0.34,
        62 * fs,
        30 * fs,
        'rgba(255,255,255,0.95)',
        '4K',
        cobalt,
        MONO,
        12 * fs,
        'rgba(0,0,0,0.3)'
      );
      ctx.restore();
    });

    drawLabel(ctx, 'LANCEMENT — SERVICE — COMMERCE', w * 0.07, h * 0.9, 'rgba(255,255,255,0.55)', 10 * fs);
    drawLightSweep(ctx, w, h, progress(localT, 3.8, 5.0), 0.14);
  } else if (activeSlot.key === 'team') {
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'light', accent: cobalt, glow: accent, seed: 6 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.font = `800 ${Math.round(170 * fs)}px ${display}`;
    ctx.fillStyle = cobalt;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('100%', w * 0.97, h * 0.2);
    ctx.restore();

    drawLabel(ctx, "L'ÉQUIPE / DERRIÈRE L'IMAGE", w * 0.07, h * 0.165, cobalt, 11 * fs);

    withElementTransform(ctx, w, h, project, uid, 'team-headline', w * 0.3, h * 0.27, () => {
      drawHeadline(
        ctx,
        [
          { text: 'Si ça s’explique,', color: '#0b1220' },
          { text: 'ça s’anime.', color: cobalt },
        ],
        w * 0.07,
        h * 0.24,
        58 * fs,
        64 * fs,
        display,
        800,
        '#0b1220',
        time,
        activeSlot.start + 0.12,
        w * (isPortrait ? 0.86 : 0.56)
      );
    });

    withElementTransform(ctx, w, h, project, uid, 'tr-team-100', w * 0.4, h * 0.61, () => {
      const cardW = w * (isPortrait ? 0.42 : 0.205);
      const cardH = cardW * 1.22;
      const cardY = h * (isPortrait ? 0.67 : 0.6);
      const xs = isPortrait ? [w * 0.32, w * 0.68] : [w * 0.26, w * 0.48];
      project.team.slice(0, 2).forEach((member, index) => {
        const cx = xs[index];
        drawPhotoCard(
          ctx,
          assets.teamImgs[index],
          cx,
          cardY,
          cardW,
          cardH,
          index === 0 ? -0.05 : 0.04,
          cobalt,
          progress(localT, 0.35 + index * 0.14, 1.05 + index * 0.14)
        );
        const plateW = cardW * 0.9;
        const plateY = cardY + cardH / 2 - 26 * fs;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = 14;
        roundRectPath(ctx, cx - plateW / 2, plateY - 20 * fs, plateW, 40 * fs, 20 * fs);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(12.5 * fs)}px ${display}`;
        ctx.fillStyle = '#0b1220';
        ctx.fillText(member.name, cx - plateW / 2 + 14, plateY - 3);
        ctx.font = `500 ${Math.round(9.5 * fs)}px ${body}`;
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        ctx.fillText(member.role, cx - plateW / 2 + 14, plateY + 12);
        ctx.restore();
      });

      // Progress bar.
      const barX = w * 0.07;
      const barW = w * 0.86;
      const barY = h * 0.88;
      const fillP = easeOutExpo(progress(localT, 0.5, 2.4));
      roundRectPath(ctx, barX, barY, barW, 4, 2);
      ctx.fillStyle = 'rgba(15,23,42,0.12)';
      ctx.fill();
      roundRectPath(ctx, barX, barY, barW * fillP, 4, 2);
      ctx.fillStyle = cobalt;
      ctx.fill();
      ctx.font = `600 ${Math.round(9.5 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(15,23,42,0.45)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ATTENTION RETENUE', barX, barY - 14);
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(fillP * 100)}%`, barX + barW, barY - 14);
    });

    // Quote.
    const quote = project.team[0]?.quote ?? 'Un élément survit et devient le plan suivant.';
    drawWrappedText(
      ctx,
      quote,
      w * (isPortrait ? 0.07 : 0.72),
      h * (isPortrait ? 0.47 : 0.38),
      w * (isPortrait ? 0.84 : 0.21),
      13 * fs,
      19 * fs,
      body,
      500,
      'rgba(15,23,42,0.62)',
      'left',
      clamp(progress(localT, 0.8, 1.5), 0, 1)
    );
    drawLabel(ctx, `— ${project.team[0]?.name ?? 'TROISCOUPS'}`, w * (isPortrait ? 0.07 : 0.72), h * (isPortrait ? 0.6 : 0.55), cobalt, 9.5 * fs, 'left', 0.9);
  } else {
    // CTA
    drawCinematicBackdrop(ctx, w, h, time, { tone: 'blue', accent: cobalt, glow: accent, seed: 7 });
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.font = `800 ${Math.round(190 * fs)}px ${display}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('07', w * 0.98, h * 0.18);
    ctx.restore();

    drawLabel(ctx, 'PASSEZ À L’ACTION', w * 0.07, h * 0.165, 'rgba(255,255,255,0.7)', 11 * fs);

    // Logo + name.
    const logoSize = 52 * fs;
    withElementTransform(ctx, w, h, project, uid, 'cta-logo', w * 0.07 + logoSize / 2, h * 0.255, () => {
      const enter = easeOutBack(progress(localT, 0.1, 0.6));
      if (enter <= 0.01) return;
      ctx.save();
      ctx.translate(w * 0.07 + logoSize / 2, h * 0.255);
      ctx.scale(enter, enter);
      roundRectPath(ctx, -logoSize / 2, -logoSize / 2, logoSize, logoSize, logoSize * 0.24);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      if (assets.logoImg && assets.logoImg.complete && assets.logoImg.naturalWidth > 0) {
        drawImageCover(ctx, assets.logoImg, -logoSize * 0.38, -logoSize * 0.38, logoSize * 0.76, logoSize * 0.76, logoSize * 0.14, false);
      } else {
        ctx.font = `800 ${Math.round(logoSize * 0.34)}px ${display}`;
        ctx.fillStyle = cobalt;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(getInitials(project.companyName), 0, 2);
      }
      ctx.restore();
    });
    ctx.font = `700 ${Math.round(12 * fs)}px ${MONO}`;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(project.companyName, w * 0.07 + logoSize + 14 * fs, h * 0.255);

    const sloganLines = splitIntoLines(project.slogan, isPortrait ? 10 : 13, 2);
    withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w * 0.3, h * 0.5, () => {
      drawHeadline(
        ctx,
        sloganLines.map((text, i, arr) => ({ text, color: i === arr.length - 1 ? '#bfdbfe' : '#ffffff' })),
        w * 0.07,
        h * 0.4,
        112 * fs,
        116 * fs,
        display,
        800,
        '#ffffff',
        time,
        activeSlot.start + 0.35,
        w * (isPortrait ? 0.86 : 0.76)
      );
    });

    withElementTransform(ctx, w, h, project, uid, 'cta-button', w * 0.3, h * 0.7, () => {
      const enter = easeOutBack(progress(localT, 0.9, 1.35));
      if (enter <= 0.01) return;
      const btnW = Math.min(w * (isPortrait ? 0.82 : 0.36), 390 * fs);
      const btnH = 58 * fs;
      ctx.save();
      ctx.globalAlpha *= clamp(enter, 0, 1);
      ctx.translate(w * 0.07 + btnW / 2, h * 0.7 + (1 - enter) * 18);
      ctx.scale(enter, enter);
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 28;
      roundRectPath(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = `700 ${Math.round(15 * fs)}px ${body}`;
      ctx.fillStyle = cobalt;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${project.ctaButtonText}  →`, 0, 1, btnW - 30);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, 'cta-phone', w * 0.3, h * 0.81, () => {
      ctx.save();
      ctx.globalAlpha *= clamp(progress(localT, 1.4, 1.9), 0, 1);
      ctx.font = `600 ${Math.round(11 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${project.companyName} · ${project.contactPhone}${project.contactWebsite ? ` · ${project.contactWebsite}` : ''}`,
        w * 0.07,
        h * 0.81
      );
      ctx.restore();
    });

    // Floating monogram card.
    const qrW = w * (isPortrait ? 0.24 : 0.13);
    const qrH = qrW * 1.12;
    const qrX = w * (isPortrait ? 0.79 : 0.8);
    const qrY = h * (isPortrait ? 0.82 : 0.6);
    const qrEnter = easeOutExpo(progress(localT, 0.55, 1.2));
    if (qrEnter > 0.01) {
      ctx.save();
      ctx.globalAlpha *= qrEnter;
      ctx.translate(qrX, qrY + (1 - qrEnter) * 24);
      ctx.rotate(0.06);
      drawGlassCard(ctx, -qrW / 2, -qrH / 2, qrW, qrH, 22, true, accent);
      roundRectPath(ctx, -qrW / 2 + 10, -qrH / 2 + 10, qrW - 20, qrH - 20, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
      ctx.font = `800 ${Math.round(32 * fs)}px ${display}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(project.companyName), 0, -8);
      ctx.font = `600 ${Math.round(8.5 * fs)}px ${MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fillText(project.contactPhone || '@troiscoups.fr', 0, qrH * 0.3, qrW - 26);
      ctx.restore();
    }

    drawLightSweep(ctx, w, h, progress(localT, 1.1, 2.6), 0.22);
  }

  ctx.restore();

  drawChrome(ctx, w, h, time, project, activeSlot, slots);

  if (showSubtitles) {
    drawCinemaCaptions(ctx, w, h, activeSlot.caption, fs, body);
  }
}

function edgeWhite(hex: string): string {
  // Keep custom ink readable on the dark hook backdrop.
  const c = hex.replace('#', '');
  if (c.length !== 6) return '#ffffff';
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.35 ? '#ffffff' : hex;
}

function getSlotByTime(slots: ComputedSceneSlot[], time: number): ComputedSceneSlot {
  for (let i = slots.length - 1; i >= 0; i--) {
    if (time >= slots[i].start) return slots[i];
  }
  return slots[0];
}
