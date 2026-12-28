import {
  drawBackgroundMediaLayer,
  drawImageCover,
  drawSubtitlesBar,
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
  lerpColor,
  progress,
} from '@/src/motion/easing';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export type CabinetHcAssets = StudioAssets;

/** Identité Cabinet HC : monogramme or + lockup blanc (fond sombre). */
export const CABINET_HC_MONOGRAM_URL = '/brand/cabinet-hc-monogram.png';
export const CABINET_HC_LOCKUP_WHITE_URL = '/brand/cabinet-hc-logo-blanc.png';
export const CABINET_HC_BRAND_ASSET_URLS: string[] = [CABINET_HC_LOCKUP_WHITE_URL];

function hexLuminance(hex: string): number {
  const c = hex.replace('#', '');
  if (c.length !== 6) return 0.1;
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Assombrit une couleur hex (0..1) pour un accent lisible sur fond clair. */
function darkenHex(hex: string, amount: number): string {
  const c = (hex || '').replace('#', '');
  if (c.length !== 6) return hex;
  const k = 1 - clamp(amount, 0, 1);
  const parts = [0, 2, 4].map((i) =>
    Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)))
  );
  return `#${parts.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Convertit un hex en rgba() pour les voiles colorés (or, etc.). */
function hexToRgba(hex: string, alpha: number): string {
  const c = (hex || '').replace('#', '');
  const full = c.length === 3 ? c.split('').map((ch) => ch + ch).join('') : c;
  if (full.length !== 6) return `rgba(197, 160, 89, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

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

function drawHcArcsBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  obsidian: string,
  gold: string,
  brightGold: string
): void {
  ctx.save();

  // Deep graded encre nuit (bleu-noir) instead of a flat fill.
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#131b2c');
  base.addColorStop(0.52, obsidian);
  base.addColorStop(1, '#06080e');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const baseSize = Math.min(w, h);
  const cx = w * 0.5 + Math.sin(time * 0.17) * w * 0.012;
  const cy = h * 0.46 + Math.cos(time * 0.14) * h * 0.01;

  // Single soft key light, no stacked blobs.
  const key = ctx.createRadialGradient(cx, cy, baseSize * 0.06, cx, cy, baseSize * 0.72);
  key.addColorStop(0, `${gold}1f`);
  key.addColorStop(0.55, `${gold}0d`);
  key.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Fine gold orbits with slow parallax drift.
  const orbits = [
    { rx: 0.42, ry: 0.34, rot: -0.28, from: 0.12, to: 1.18, alpha: '2e', width: 1.5 },
    { rx: 0.56, ry: 0.44, rot: -0.42, from: 0.62, to: 1.62, alpha: '1f', width: 1.1 },
    { rx: 0.7, ry: 0.56, rot: -0.18, from: -0.12, to: 0.82, alpha: '14', width: 0.9 },
  ];
  orbits.forEach((orbit, index) => {
    const drift = Math.sin(time * 0.19 + index * 1.7) * 0.02;
    const rx = baseSize * orbit.rx;
    const ry = baseSize * orbit.ry;
    const start = Math.PI * (orbit.from + drift);
    const end = Math.PI * (orbit.to + drift);

    ctx.strokeStyle = `${gold}${orbit.alpha}`;
    ctx.lineWidth = orbit.width;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, orbit.rot, start, end);
    ctx.stroke();

    // Bright end points make the orbit read as a drawn line, not a glow.
    [start, end].forEach((angle) => {
      const px = cx + Math.cos(angle) * rx * Math.cos(orbit.rot) - Math.sin(angle) * ry * Math.sin(orbit.rot);
      const py = cy + Math.cos(angle) * rx * Math.sin(orbit.rot) + Math.sin(angle) * ry * Math.cos(orbit.rot);
      ctx.fillStyle = `${brightGold}99`;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  ctx.restore();
}

function drawFrostedGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  dark = true,
  borderColor?: string
): void {
  ctx.save();
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.62)' : 'rgba(11,15,23,0.16)';
  ctx.shadowBlur = dark ? 40 : 28;
  ctx.shadowOffsetY = 14;

  roundRectPath(ctx, x, y, w, h, r);
  if (dark) {
    // Verre fumé bleu nuit (encre Cabinet HC), jamais rosé.
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(22, 31, 46, 0.94)');
    grad.addColorStop(1, 'rgba(10, 15, 24, 0.97)');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#ffffff';
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 1.6;
  ctx.strokeStyle =
    borderColor ?? (dark ? 'rgba(197, 160, 89, 0.34)' : 'rgba(11, 15, 23, 0.1)');
  ctx.stroke();
  ctx.restore();
}

function drawGlowingSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  gold: string
): void {
  ctx.save();
  ctx.shadowColor = gold;
  ctx.shadowBlur = r * 1.25;
  const g = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.08, cx, cy, r);
  g.addColorStop(0, '#fff6df');
  g.addColorStop(0.55, gold);
  g.addColorStop(1, '#4a3410');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawToggleSwitch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  onProgress: number,
  activeColor: string
): void {
  const p = clamp(onProgress);
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = p > 0.5 ? activeColor : '#cfc9bc';
  if (p > 0.5) {
    ctx.shadowColor = activeColor;
    ctx.shadowBlur = 14 * p;
  }
  ctx.fill();
  ctx.shadowBlur = 0;

  const knobR = h * 0.38;
  const kx = lerp(x + h * 0.5, x + w - h * 0.5, p);
  ctx.beginPath();
  ctx.arc(kx, y + h / 2, knobR, 0, Math.PI * 2);
  ctx.fillStyle = '#fbfaf6';
  ctx.fill();
  ctx.restore();
}

function drawUnderlineSweep(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  sweepP: number,
  lineColor: string
): void {
  const p = clamp(sweepP);
  if (p <= 0.01) return;
  const curW = width * p;
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3.5;
  ctx.shadowColor = lineColor;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + curW, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + curW, y, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff6df';
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rot: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a0 = (i * Math.PI) / 2;
    const aMid = a0 + Math.PI / 4;
    const x0 = Math.cos(a0) * outerR;
    const y0 = Math.sin(a0) * outerR;
    const xMid = Math.cos(aMid) * innerR;
    const yMid = Math.sin(aMid) * innerR;
    if (i === 0) ctx.moveTo(x0, y0);
    else ctx.lineTo(x0, y0);
    ctx.quadraticCurveTo(xMid * 0.45, yMid * 0.45, xMid, yMid);
    const nextA = ((i + 1) * Math.PI) / 2;
    ctx.quadraticCurveTo(
      xMid * 0.45,
      yMid * 0.45,
      Math.cos(nextA) * outerR,
      Math.sin(nextA) * outerR
    );
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawTrackingBracket(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  pulse: number
): void {
  const s = size * (1 + Math.sin(pulse) * 0.04);
  const half = s / 2;
  const corner = Math.max(10, s * 0.24);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - half, cy - half + corner);
  ctx.lineTo(cx - half, cy - half);
  ctx.lineTo(cx - half + corner, cy - half);
  ctx.moveTo(cx + half - corner, cy - half);
  ctx.lineTo(cx + half, cy - half);
  ctx.lineTo(cx + half, cy - half + corner);
  ctx.moveTo(cx - half, cy + half - corner);
  ctx.lineTo(cx - half, cy + half);
  ctx.lineTo(cx - half + corner, cy + half);
  ctx.moveTo(cx + half - corner, cy + half);
  ctx.lineTo(cx + half, cy + half);
  ctx.lineTo(cx + half, cy + half - corner);
  ctx.stroke();
  ctx.restore();
}

function drawBrandLogoBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  boxSize: number,
  project: StudioProject,
  logoImg: HTMLImageElement | null,
  obsidian: string,
  gold: string,
  displayFont: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const rad = Math.round(boxSize * 0.22);
  roundRectPath(ctx, -boxSize / 2, -boxSize / 2, boxSize, boxSize, rad);
  ctx.fillStyle = obsidian;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = gold;
  ctx.stroke();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const inner = boxSize * 0.86;
    const ir = logoImg.width / Math.max(1, logoImg.height);
    const dw = ir >= 1 ? inner : inner * ir;
    const dh = ir >= 1 ? inner / ir : inner;
    ctx.save();
    roundRectPath(ctx, -inner / 2, -inner / 2, inner, inner, Math.round(rad * 0.72));
    ctx.clip();
    ctx.drawImage(logoImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `800 ${Math.round(boxSize * 0.36)}px ${displayFont}`;
    ctx.fillStyle = gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(project.companyName), 0, 2);
  }
  ctx.restore();
}

function drawKineticWords(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  fontSize: number,
  fontFamily: string,
  color: string,
  accentColor: string,
  time: number,
  start: number,
  align: 'center' | 'left' = 'center'
): void {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  ctx.save();
  ctx.font = `800 ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceW = fontSize * 0.28;
  const lineH = fontSize * 1.18;
  const lines: { items: { w: string; idx: number; width: number }[]; width: number }[] = [];
  let cur: { w: string; idx: number; width: number }[] = [];
  let curW = 0;

  words.forEach((w, idx) => {
    const ww = ctx.measureText(w).width;
    const need = cur.length > 0 ? ww + spaceW : ww;
    if (cur.length > 0 && curW + need > maxWidth) {
      lines.push({ items: cur, width: curW });
      cur = [{ w, idx, width: ww }];
      curW = ww;
    } else {
      cur.push({ w, idx, width: ww });
      curW += need;
    }
  });
  if (cur.length > 0) lines.push({ items: cur, width: curW });

  const totalH = lines.length * lineH;
  const startY = cy - totalH / 2 + lineH / 2;

  lines.forEach((line, lIdx) => {
    const lineY = startY + lIdx * lineH;
    let cursorX = align === 'center' ? cx - line.width / 2 : cx;
    line.items.forEach(({ w, idx, width }) => {
      const ws = start + idx * 0.05;
      const p = easeOutExpo(progress(time, ws, ws + 0.3));
      if (p > 0.01) {
        const sc = lerp(1.12, 1, p);
        const dy = lerp(12, 0, p);
        ctx.save();
        ctx.globalAlpha *= p;
        ctx.translate(cursorX + width / 2, lineY + dy);
        ctx.scale(sc, sc);
        const emphasis = idx >= words.length - 2 && words.length > 3;
        ctx.fillStyle = emphasis ? accentColor : color;
        ctx.fillText(w, -width / 2, 0);
        ctx.restore();
      }
      cursorX += width + spaceW;
    });
  });

  ctx.restore();
}

function getMockupImg(
  project: StudioProject,
  assets: CabinetHcAssets,
  idx: 0 | 1 | 2
): HTMLImageElement | null {
  const url = project.mockupImages?.[idx];
  if (url && assets.extraImages?.[url]?.complete && assets.extraImages[url].naturalWidth > 0) {
    return assets.extraImages[url];
  }
  return null;
}

function drawHcPhoneMockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phoneW: number,
  phoneH: number,
  project: StudioProject,
  assets: CabinetHcAssets,
  obsidian: string,
  gold: string,
  bodyFont: string,
  scrollOffset: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 16;

  roundRectPath(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, phoneW * 0.14);
  ctx.fillStyle = '#f1ede3';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = gold;
  ctx.stroke();

  const pad = phoneW * 0.045;
  const scrW = phoneW - pad * 2;
  const scrH = phoneH - pad * 2;
  const scrX = -scrW / 2;
  const scrY = -scrH / 2;

  roundRectPath(ctx, scrX, scrY, scrW, scrH, phoneW * 0.1);
  ctx.fillStyle = '#fdfcf8';
  ctx.fill();
  ctx.clip();

  ctx.save();
  ctx.translate(0, -scrollOffset);

  // Encre nuit header + or accents inside phone (identité Cabinet HC)
  ctx.fillStyle = obsidian;
  ctx.fillRect(scrX, scrY, scrW, scrH * 0.25);

  ctx.textAlign = 'left';
  ctx.font = `800 ${Math.round(phoneW * 0.065)}px ${bodyFont}`;
  ctx.fillStyle = gold;
  ctx.fillText(project.companyName, scrX + 14, scrY + scrH * 0.11, scrW - 28);

  ctx.font = `600 ${Math.round(phoneW * 0.04)}px ${bodyFont}`;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('Cabinet Hybride · 360°', scrX + 14, scrY + scrH * 0.18, scrW - 28);

  // Live metrics tiles inside phone
  const customMock = getMockupImg(project, assets, 0);
  const cardsY = scrY + scrH * 0.29;
  const gap = 8;
  const cellW = (scrW - 28 - gap) / 2;
  const cellH = scrH * 0.13;

  const gridItems = [
    project.metrics[0],
    project.metrics[1],
    project.metrics[2],
    { value: '1–3 mois', label: 'Suivi contrat' },
  ];

  gridItems.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = scrX + 14 + col * (cellW + gap);
    const gy = cardsY + row * (cellH + gap);
    roundRectPath(ctx, gx, gy, cellW, cellH, 10);
    ctx.fillStyle = '#faf7f0';
    ctx.fill();
    ctx.strokeStyle = '#e3dccb';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = `800 ${Math.round(phoneW * 0.072)}px ${bodyFont}`;
    ctx.fillStyle = obsidian;
    ctx.fillText(m.value, gx + 8, gy + cellH * 0.42, cellW - 14);

    ctx.font = `600 ${Math.round(phoneW * 0.036)}px ${bodyFont}`;
    ctx.fillStyle = '#7a5a18';
    ctx.fillText(m.label, gx + 8, gy + cellH * 0.74, cellW - 14);
  });

  if (customMock) {
    const imgY = cardsY + 2 * (cellH + gap) + 10;
    drawImageCover(ctx, customMock, scrX + 14, imgY, scrW - 28, scrH * 0.22, 10, false);
  } else {
    const baseOff = cardsY + 2 * (cellH + gap) + 12;
    ['Marché & Concurrence', 'Image & Relation Client', 'Stratégie Chirurgicale'].forEach((lbl, idx) => {
      const py = baseOff + idx * (scrH * 0.13);
      roundRectPath(ctx, scrX + 14, py, scrW - 28, scrH * 0.11, 10);
      ctx.fillStyle = idx === 0 ? '#f6eed8' : '#faf7f0';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? gold : '#e3dccb';
      ctx.stroke();
      ctx.font = `700 ${Math.round(phoneW * 0.044)}px ${bodyFont}`;
      ctx.fillStyle = '#0b0f17';
      ctx.fillText(lbl, scrX + 24, py + scrH * 0.06, scrW - 44);
    });
  }

  ctx.restore();

  roundRectPath(ctx, -phoneW * 0.16, scrY + 10, phoneW * 0.32, 12, 6);
  ctx.fillStyle = '#0b0f17';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(scrX + scrW - 24, scrY + scrH - 24, 15, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.font = `800 12px ${bodyFont}`;
  ctx.fillStyle = '#0b0f17';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✓', scrX + scrW - 24, scrY + scrH - 23);

  ctx.restore();
}

function getSlotByTime(slots: ComputedSceneSlot[], time: number): ComputedSceneSlot {
  for (let i = slots.length - 1; i >= 0; i--) {
    if (time >= slots[i].start) return slots[i];
  }
  return slots[0];
}

export function renderCabinetHcMasterFrame(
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

  // Identité Cabinet HC par défaut : encre nuit #0b0f17, or #c5a059, or vif #e2c044, ivoire #f6f4ef.
  const obsidian =
    hexLuminance(project.bgColor) > 0.45 ? '#0b0f17' : project.bgColor || '#0b0f17';
  const gold = project.accentColor || '#c5a059';
  const brightGold = project.secondaryColor || '#e2c044';
  const iceWhite = project.surfaceColor || '#f6f4ef';
  const customInk = project.textColor;
  // Variante bronze/or foncé du même accent, lisible sur les fonds ivoire.
  const accentOnLight = darkenHex(gold, 0.4);

  const isPortrait = h > w;
  const isSquare = Math.abs(w - h) < 20;
  const fs = isPortrait ? 0.78 : isSquare ? 0.9 : 1;
  const displayFont = getDisplayFont(project.fontPairing);
  const bodyFont = getBodyFont(project.fontPairing);
  const uid = activeSlot.uid;

  const sceneEnter = easeOutExpo(progress(localT, 0, 0.34));
  const sceneExit = easeInOutCubic(progress(localT, dur - 0.3, dur));
  const sceneAlpha = clamp(sceneEnter * (1 - sceneExit * 0.25), 0, 1);

  const img0 = assets.teamImgs[0];
  const img1 = assets.teamImgs[1];
  const phoneMockImg = getMockupImg(project, assets, 0);
  const cardMockImg = getMockupImg(project, assets, 1);

  ctx.save();
  ctx.fillStyle = obsidian;
  ctx.fillRect(0, 0, w, h);

  // =========================================================================
  // SCENE 1 (hook): Brève Présentation Cabinet HC (Fusion Troiscoups Glass/Bento + Agence Pixels)
  // =========================================================================
  if (activeSlot.key === 'hook') {
    drawHcArcsBackdrop(ctx, w, h, time, obsidian, gold, brightGold);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;

    if (p < 0.36) {
      const subP = clamp(p / 0.34);
      const outFade = 1 - easeInOutCubic(progress(subP, 0.84, 1));
      const cardW = lerp(isPortrait ? w * 0.54 : 300, isPortrait ? w * 0.88 : 700, easeOutExpo(clamp(subP / 0.35)));
      const cardH = lerp(isPortrait ? h * 0.42 : 340, isPortrait ? h * 0.48 : 350, easeOutExpo(clamp(subP / 0.35)));

      withElementTransform(ctx, w, h, project, uid, 'hc-hook-card', w / 2, h * 0.46, () => {
        ctx.save();
        ctx.globalAlpha *= outFade;
        ctx.translate(w / 2, h * 0.46);
        drawFrostedGlassCard(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 28, true, `${gold}66`);
        drawBrandLogoBadge(ctx, 0, -cardH * 0.24, Math.round(78 * fs), project, assets.logoImg, obsidian, gold, displayFont);
        drawGlowingSphere(ctx, -cardW * 0.32, cardH * 0.22, 26 * fs, brightGold);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-headline', w / 2, h * 0.5, () => {
        ctx.save();
        ctx.globalAlpha *= outFade;
        drawKineticWords(
          ctx,
          project.hookHeadline,
          w / 2,
          h * 0.49,
          cardW * 0.86,
          Math.round(38 * fs),
          displayFont,
          customInk || '#ffffff',
          brightGold,
          time,
          activeSlot.start + 0.22
        );
        drawUnderlineSweep(
          ctx,
          w / 2 - cardW * 0.28,
          h * 0.59,
          cardW * 0.56,
          easeOutExpo(progress(subP, 0.32, 0.8)),
          gold
        );
        ctx.restore();
      });

      // Signature Agence Chart 3-pixel accent + Tag
      withElementTransform(ctx, w, h, project, uid, 'hook-tag', w / 2, h * 0.77, () => {
        ctx.save();
        ctx.globalAlpha *= outFade;
        const colors = [gold, brightGold, '#ffffff'];
        colors.forEach((col, idx) => {
          roundRectPath(ctx, w / 2 - 28 + idx * 20, h * 0.73, 14, 14, 3);
          ctx.fillStyle = col;
          ctx.fill();
        });
        ctx.font = `700 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.fillText(`${project.companyName} · ${project.hookTag}`, w / 2, h * 0.79);
        ctx.restore();
      });
    } else if (p < 0.66) {
      const midP = progress(p, 0.36, 0.66);
      const midAlpha = easeOutExpo(progress(midP, 0, 0.16)) * (1 - easeInOutCubic(progress(midP, 0.86, 1)));
      const prodW = isPortrait ? w * 0.78 : 420;
      const prodH = isPortrait ? h * 0.34 : 250;
      const prodY = h * 0.38;

      withElementTransform(ctx, w, h, project, uid, 'hc-hook-card', w / 2, prodY, () => {
        ctx.save();
        ctx.globalAlpha *= midAlpha;
        drawFrostedGlassCard(ctx, w / 2 - prodW / 2, prodY - prodH / 2, prodW, prodH, 24, true, `${gold}66`);
        if (img0 && img0.complete && img0.naturalWidth > 0) {
          drawImageCover(ctx, img0, w / 2 - prodW / 2 + 12, prodY - prodH / 2 + 12, prodW - 24, prodH - 24, 18, false);
        } else {
          drawBrandLogoBadge(ctx, w / 2 - prodW * 0.24, prodY, Math.round(92 * fs), project, assets.logoImg, obsidian, gold, displayFont);
          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText('CABINET HYBRIDE', w / 2 - 14, prodY - 22, prodW * 0.56);
          ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = brightGold;
          ctx.fillText('DATA SCIENCE SIMPLE', w / 2 - 14, prodY + 6, prodW * 0.56);
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.font = `600 ${Math.round(13 * fs)}px ${bodyFont}`;
          ctx.fillText('+ COM D’INFLUENCE 360°', w / 2 - 14, prodY + 32, prodW * 0.56);
        }
        ctx.restore();
      });

      const chipsY = h * 0.71;
      withElementTransform(ctx, w, h, project, uid, 'hc-hook-chips', w / 2, chipsY, () => {
        ctx.save();
        ctx.globalAlpha *= midAlpha;
        const labels = ['Com générique', 'Suppositions', 'Hasard'];
        const chipW = isPortrait ? 132 : 172;
        const chipH = 54;
        const gap = isPortrait ? 12 : 22;
        const startX = w / 2 - (3 * chipW + 2 * gap) / 2;
        labels.forEach((lbl, idx) => {
          const cx = startX + idx * (chipW + gap);
          const pop = easeOutBack(progress(midP, 0.08 + idx * 0.09, 0.36 + idx * 0.09));
          if (pop <= 0.02) return;
          ctx.save();
          ctx.translate(cx + chipW / 2, chipsY);
          ctx.scale(pop, pop);
          drawFrostedGlassCard(ctx, -chipW / 2, -chipH / 2, chipW, chipH, 27, true);
          ctx.font = `600 ${Math.round(18 * fs)}px ${bodyFont}`;
          ctx.fillStyle = '#f6f4ef';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, 0, 1, chipW - 24);
          const strikeP = easeOutExpo(progress(midP, 0.4 + idx * 0.09, 0.72 + idx * 0.09));
          if (strikeP > 0.02) {
            ctx.strokeStyle = brightGold;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-(chipW - 34) / 2, 1);
            ctx.lineTo(-(chipW - 34) / 2 + (chipW - 34) * strikeP, 1);
            ctx.stroke();
          }
          ctx.restore();
        });
        ctx.restore();
      });
    } else {
      const bentoP = progress(p, 0.66, 1);
      const enterB = easeOutBack(progress(bentoP, 0, 0.28));
      const cardW = isPortrait ? w * 0.88 : Math.min(730, w * 0.68);
      const cardH = isPortrait ? h * 0.46 : 355;

      withElementTransform(ctx, w, h, project, uid, 'hc-hook-bento', w / 2, h * 0.44, () => {
        ctx.save();
        ctx.translate(w / 2, h * 0.44);
        ctx.scale(lerp(0.88, 1, enterB), lerp(0.88, 1, enterB));
        drawFrostedGlassCard(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 30, true, `${gold}88`);

        const colW = (cardW - 76) / 3;
        const topH = cardH - 94;
        const tx0 = -cardW / 2 + 24;
        const ty0 = -cardH / 2 + 24;

        // Tile 1: Data Science Basique / Simple
        drawFrostedGlassCard(ctx, tx0, ty0, colW, topH, 20, true);
        ctx.font = `800 ${Math.round(24 * fs)}px ${displayFont}`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Data Science', tx0 + colW / 2, ty0 + topH * 0.4, colW - 18);
        ctx.font = `600 ${Math.round(13 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#d9d2c8';
        ctx.fillText('Simple & Lisible', tx0 + colW / 2, ty0 + topH * 0.62, colW - 18);

        // Tile 2: Logo HC & Glowing Orbe
        const tx1 = tx0 + colW + 14;
        drawFrostedGlassCard(ctx, tx1, ty0, colW, topH, 20, true);
        drawBrandLogoBadge(
          ctx,
          tx1 + colW / 2,
          ty0 + topH * 0.48 + Math.sin(time * 2.8) * 6,
          Math.round(84 * fs),
          project,
          assets.logoImg,
          obsidian,
          gold,
          displayFont
        );

        // Tile 3: Influence & Stratégie Chirurgicale
        const tx2 = tx1 + colW + 14;
        drawFrostedGlassCard(ctx, tx2, ty0, colW, topH, 20, true);
        ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Influence', tx2 + colW / 2, ty0 + topH * 0.34, colW - 20);
        const swP = easeInOutCubic(progress(bentoP, 0.25, 0.7));
        drawToggleSwitch(ctx, tx2 + colW * 0.26, ty0 + topH * 0.56, colW * 0.48, 30, swP, gold);
        ctx.font = `600 ${Math.round(12 * fs)}px ${bodyFont}`;
        ctx.fillStyle = brightGold;
        ctx.fillText('Com Chirurgicale', tx2 + colW / 2, ty0 + topH * 0.8, colW - 18);
        ctx.restore();
      });

      const subY = h * 0.44 + cardH / 2 + 30;
      withElementTransform(ctx, w, h, project, uid, 'hook-subline', w / 2, subY, () => {
        ctx.save();
        const barW = Math.min(cardW, 600);
        drawFrostedGlassCard(ctx, w / 2 - barW / 2, subY - 28, barW, 56, 28, true, `${gold}88`);
        ctx.font = `700 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = customInk || '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.hookSubline, w / 2, subY, barW - 36);
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 2 (tension): Philosophie "La donnée ne ment jamais" (Agence Split + Star + Troiscoups Radar)
  // =========================================================================
  else if (activeSlot.key === 'tension') {
    if (p < 0.35) {
      // Agence Chart Crisp Ivory Split + Gold 4-point Star.
      // Colonnes strictement séparées : constat à gauche (0.075w → 0.475w max),
      // carte audit à droite (0.55w → 0.94w). La carte est peinte AVANT le texte :
      // le titre ne peut jamais être recouvert, même sur un texte personnalisé long.
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const sP = progress(p, 0, 0.35);

      const rightX = isPortrait ? w / 2 : w * 0.745;
      const rightY = isPortrait ? h * 0.68 : h * 0.5;
      const boxW = isPortrait ? w * 0.8 : w * 0.39;
      const boxH = isPortrait ? h * 0.36 : h * 0.64;

      withElementTransform(ctx, w, h, project, uid, 'hc-tension-card', rightX, rightY, () => {
        ctx.save();
        const slide = easeOutExpo(progress(sP, 0, 0.45));
        ctx.translate(rightX + lerp(36, 0, slide), rightY);
        drawFrostedGlassCard(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 26, true, gold);
        if (img1 && img1.complete && img1.naturalWidth > 0) {
          drawImageCover(ctx, img1, -boxW / 2 + 12, -boxH / 2 + 12, boxW - 24, boxH - 24, 18, false);
        } else {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = brightGold;
          ctx.fillText('VOS DONNÉES TERRAIN', 0, -boxH * 0.26);

          ['MARCHÉ & CONCURRENCE', 'CLIENTS & IMAGE', 'SIGNAUX WAVE / OM'].forEach((item, idx) => {
            const ry = -boxH * 0.07 + idx * (boxH * 0.13);
            roundRectPath(ctx, -boxW * 0.38, ry - 22, boxW * 0.76, 44, 13);
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fill();
            ctx.font = `600 ${Math.round(15 * fs)}px ${bodyFont}`;
            ctx.fillStyle = '#e6dfd0';
            ctx.fillText(item, 0, ry + 1, boxW * 0.7);
          });
        }
        ctx.restore();
      });

      // Signature rotating Agence Chart 4-point gold star (dans la gouttière, sous la carte)
      const starX = w * 0.512;
      const starY = isPortrait ? h * 0.92 : h * 0.86;
      withElementTransform(ctx, w, h, project, uid, 'hc-tension-star', starX, starY, () => {
        const starP = easeOutBack(progress(sP, 0.15, 0.55));
        drawFourPointStar(ctx, starX, starY, 46 * fs * starP, 16 * fs * starP, time * 0.9, gold);
      });

      const leftX = isPortrait ? w / 2 : w * 0.075;
      const leftY = isPortrait ? h * 0.3 : h * 0.43;
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', leftX, leftY, () => {
        ctx.save();
        // Largeur bornée par la gouttière libre avant la carte (jamais sous le verre).
        const maxW = isPortrait ? w * 0.84 : Math.min(w * 0.4, rightX - boxW / 2 - leftX - w * 0.03);
        drawKineticWords(
          ctx,
          project.tensionHeadline,
          leftX,
          leftY,
          maxW,
          Math.round(40 * fs),
          displayFont,
          customInk || obsidian,
          accentOnLight,
          time,
          activeSlot.start + 0.06,
          isPortrait ? 'center' : 'left'
        );
        ctx.restore();
      });
    } else if (p < 0.68) {
      // Troiscoups Compare Card + Morphing Pill "Suppositions -> Vérité Mathématique"
      const wP = progress(p, 0.35, 0.68);
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      const cardW = isPortrait ? w * 0.66 : 300;
      const cardH = isPortrait ? h * 0.42 : 400;
      const cardX = isPortrait ? w / 2 : w * 0.33;
      const cardY = isPortrait ? h * 0.38 : h * 0.5;

      withElementTransform(ctx, w, h, project, uid, 'hc-tension-card', cardX, cardY, () => {
        ctx.save();
        ctx.translate(cardX, cardY);
        drawFrostedGlassCard(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 28, false);
        roundRectPath(ctx, -cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH - 24, 22);
        ctx.fillStyle = obsidian;
        ctx.fill();
        drawGlowingSphere(ctx, 0, Math.sin(time * 2.5) * 12, 46 * fs, brightGold);
        drawTrackingBracket(ctx, Math.sin(time * 2) * 14, -cardH * 0.08, 108, gold, time * 4);
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.fillText('DIAGNOSTIC · DATA SIMPLE', 0, cardH * 0.32);
        ctx.restore();
      });

      const pillX = isPortrait ? w / 2 : w * 0.68;
      const pillY = isPortrait ? h * 0.72 : h * 0.5;
      withElementTransform(ctx, w, h, project, uid, 'tension-bad', pillX, pillY, () => {
        ctx.save();
        const isTruth = wP > 0.48;
        const parts = project.tensionQuoteBad.split('→').map((s) => s.trim()).filter(Boolean);
        const label = isTruth ? parts[1] || 'Vérité Mathématique' : parts[0] || 'Suppositions';
        const pw = isPortrait ? w * 0.76 : 360;
        const ph = 82;
        ctx.translate(pillX, pillY);
        roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
        ctx.fillStyle = isTruth ? obsidian : '#ffffff';
        ctx.shadowColor = isTruth ? `${gold}88` : 'rgba(11,15,23,0.14)';
        ctx.shadowBlur = 24;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2;
        ctx.strokeStyle = isTruth ? gold : '#cfc9bc';
        ctx.stroke();

        ctx.font = `800 ${Math.round(23 * fs)}px ${displayFont}`;
        ctx.fillStyle = isTruth ? brightGold : '#0b0f17';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 2, pw - 36);
        ctx.restore();
      });
    } else {
      // Troiscoups Night Radar Reticle HC-DATA + Orbiting Telemetry Cards + Verdict
      ctx.fillStyle = obsidian;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      withElementTransform(ctx, w, h, project, uid, 'hc-tension-radar', w / 2, h * 0.37, () => {
        ctx.save();
        ctx.translate(w / 2, h * 0.37);
        [120, 195, 275].forEach((rad, i) => {
          ctx.beginPath();
          ctx.arc(0, 0, rad * fs, 0, Math.PI * 2);
          ctx.strokeStyle = i === 1 ? `${gold}77` : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = i === 1 ? 2 : 1;
          ctx.setLineDash(i === 2 ? [8, 10] : []);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        const tags = ['MARCHÉ', 'DONNÉES', 'IMAGE', 'INFLUENCE'];
        for (let k = 0; k < 4; k++) {
          const ang = time * 0.72 + (k * Math.PI) / 2;
          const ox = Math.cos(ang) * 235 * fs;
          const oy = Math.sin(ang) * 132 * fs;
          drawFrostedGlassCard(ctx, ox - 54, oy - 28, 108, 56, 14, true, `${gold}66`);
          ctx.fillStyle = brightGold;
          ctx.font = `700 11px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tags[k], ox, oy);
        }
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w / 2, h * 0.47, () => {
        ctx.save();
        roundRectPath(ctx, w / 2 - 115, h * 0.1 - 16, 230, 32, 16);
        ctx.fillStyle = hexToRgba(gold, 0.18);
        ctx.fill();
        ctx.font = `700 12px "JetBrains Mono", monospace`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PHILOSOPHIE · CABINET HYBRIDE', w / 2, h * 0.1);

        drawKineticWords(
          ctx,
          project.tensionVerdict,
          w / 2,
          h * 0.66,
          w * 0.78,
          Math.round(38 * fs),
          displayFont,
          customInk || '#ffffff',
          brightGold,
          time,
          activeSlot.start + dur * 0.69
        );
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 3 (solution): Modèle Hybride + Courbe Chirurgicale + 4 Étapes Switches ON
  // =========================================================================
  else if (activeSlot.key === 'solution') {
    if (p < 0.3) {
      // Agence Chart Search Bar Typing + Solution Reveal on Ice White
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const bP = progress(p, 0, 0.3);

      withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w / 2, h * 0.3, () => {
        ctx.save();
        const barW = Math.min(w * 0.84, 620);
        drawFrostedGlassCard(ctx, w / 2 - barW / 2, h * 0.3 - 34, barW, 68, 34, false, gold);
        roundRectPath(ctx, w / 2 - barW / 2 + 12, h * 0.3 - 22, 44, 44, 22);
        ctx.fillStyle = obsidian;
        ctx.fill();
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HC', w / 2 - barW / 2 + 34, h * 0.3 + 1);

        const query = project.solutionKicker || 'CABINET HYBRIDE · DATA & INFLUENCE';
        const typedCount = Math.max(1, Math.floor(query.length * easeOutExpo(progress(bP, 0.05, 0.7))));
        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(18 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = obsidian;
        ctx.fillText(query.slice(0, typedCount), w / 2 - barW / 2 + 72, h * 0.3 + 1, barW - 104);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'solution-headline', w / 2, h * 0.56, () => {
        drawKineticWords(
          ctx,
          project.solutionHeadline,
          w / 2,
          h * 0.56,
          w * 0.8,
          Math.round(46 * fs),
          displayFont,
          customInk || obsidian,
          accentOnLight,
          time,
          activeSlot.start + 0.08
        );
      });
    } else if (p < 0.56) {
      // Troiscoups Speed Bézier Curve: Semaines Manuelles vs Quelques heures
      drawHcArcsBackdrop(ctx, w, h, time, obsidian, gold, brightGold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const spP = progress(p, 0.3, 0.56);
      const boxW = isPortrait ? w * 0.86 : 700;
      const boxH = isPortrait ? h * 0.46 : 340;

      withElementTransform(ctx, w, h, project, uid, 'hc-sol-speed', w / 2, h * 0.5, () => {
        ctx.save();
        drawFrostedGlassCard(ctx, w / 2 - boxW / 2, h * 0.5 - boxH / 2, boxW, boxH, 28, true, gold);
        roundRectPath(ctx, w / 2 - 140, h * 0.5 - boxH / 2 - 22, 280, 44, 22);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.font = `800 14px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STRATÉGIE CHIRURGICALE · 4H', w / 2, h * 0.5 - boxH / 2);

        const leftX = w / 2 - boxW * 0.36;
        const rightX = w / 2 + boxW * 0.36;
        const y1 = h * 0.5 - 50;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(leftX, y1);
        ctx.lineTo(rightX, y1);
        ctx.stroke();
        drawGlowingSphere(ctx, lerp(leftX, rightX, (spP * 1.1) % 1), y1, 13, '#94a3b8');

        const y2 = h * 0.5 + 62;
        ctx.strokeStyle = brightGold;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(leftX, y2 + 24);
        ctx.bezierCurveTo(leftX + 120, y2 + 24, rightX - 120, y2 - 34, rightX, y2 - 34);
        ctx.stroke();

        const easePos = easeInOutCubic(progress(spP, 0.08, 0.85));
        drawGlowingSphere(
          ctx,
          lerp(leftX, rightX, easePos),
          lerp(y2 + 24, y2 - 34, easePos),
          19,
          brightGold
        );

        ctx.font = `600 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillText('Com au hasard  vs  Stratégie chirurgicale Cabinet HC', w / 2, h * 0.5 + boxH / 2 - 32);
        ctx.restore();
      });
    } else {
      // Troiscoups 4-Switch Toggle Panel: Cabinet HC 4-Step Method ON
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const tP = progress(p, 0.56, 1);

      const panelW = isPortrait ? w * 0.88 : 700;
      const panelH = isPortrait ? h * 0.62 : 420;
      const customRows = project.solutionSubline.split('·').map((s) => s.trim()).filter(Boolean);
      const rowLabels = [
        customRows[0] || '1. Écoute des vrais enjeux',
        customRows[1] || '2. Data science simple',
        customRows[2] || '3. Diagnostic terrain précis',
        customRows[3] || '4. Plan d’action chirurgical',
      ];

      withElementTransform(ctx, w, h, project, uid, 'solution-subline', w / 2, h * 0.5, () => {
        ctx.save();
        drawFrostedGlassCard(ctx, w / 2 - panelW / 2, h * 0.5 - panelH / 2, panelW, panelH, 30, false, `${gold}aa`);
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = accentOnLight;
        ctx.fillText('MÉTHODE HYBRIDE EN 4 ÉTAPES', w / 2, h * 0.5 - panelH / 2 + 28);

        rowLabels.forEach((lbl, idx) => {
          const ry = h * 0.5 - panelH / 2 + 78 + idx * ((panelH - 104) / 4);
          const rx = w / 2 - panelW / 2 + 34;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${Math.round(21 * fs)}px ${displayFont}`;
          ctx.fillStyle = obsidian;
          ctx.fillText(lbl, rx, ry, panelW - 160);

          const swProg = easeOutExpo(progress(tP, 0.08 + idx * 0.14, 0.4 + idx * 0.14));
          drawToggleSwitch(ctx, w / 2 + panelW / 2 - 114, ry - 20, 76, 40, swProg, gold);
        });
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 4 (metrics): Atouts du Modèle Hybride (Troiscoups Waveform + Agence iPhone 3D)
  // =========================================================================
  else if (activeSlot.key === 'metrics') {
    if (p < 0.28) {
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const aP = progress(p, 0, 0.28);

      const cardW = isPortrait ? w * 0.86 : 650;
      const cardH = isPortrait ? h * 0.48 : 350;
      withElementTransform(ctx, w, h, project, uid, 'hc-metrics-bento', w / 2, h * 0.5, () => {
        ctx.save();
        drawFrostedGlassCard(ctx, w / 2 - cardW / 2, h * 0.5 - cardH / 2, cardW, cardH, 28, false);
        ctx.font = `800 ${Math.round(24 * fs)}px ${displayFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'left';
        ctx.fillText('Maîtrise & Vélocité', w / 2 - cardW / 2 + 34, h * 0.5 - cardH / 2 + 48);

        drawToggleSwitch(ctx, w / 2 + cardW / 2 - 110, h * 0.5 - cardH / 2 + 30, 72, 36, aP > 0.4 ? 1 : 0, gold);

        const gx0 = w / 2 - cardW / 2 + 44;
        const gx1 = w / 2 + cardW / 2 - 44;
        const gyBot = h * 0.5 + cardH / 2 - 46;
        const gyTop = h * 0.5 - 24;
        ctx.beginPath();
        ctx.moveTo(gx0, gyBot);
        ctx.quadraticCurveTo(
          lerp(gx0, gx1, 0.55),
          lerp(gyBot, gyTop, 0.25),
          lerp(gx0, gx1, easeOutExpo(aP)),
          lerp(gyBot, gyTop, easeOutExpo(aP) * 0.95)
        );
        ctx.strokeStyle = gold;
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.restore();
      });
    } else {
      // Split: Troiscoups Dark Glass Bento Cards (left) + Agence Chart 3D iPhone Mockup (right)
      drawHcArcsBackdrop(ctx, w, h, time, obsidian, gold, brightGold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const mP = progress(p, 0.28, 1);

      const headX = isPortrait ? w / 2 : w * 0.34;
      withElementTransform(ctx, w, h, project, uid, 'metrics-headline', headX, h * 0.17, () => {
        drawKineticWords(
          ctx,
          project.metricsHeadline,
          headX,
          h * 0.17,
          isPortrait ? w * 0.86 : w * 0.52,
          Math.round(32 * fs),
          displayFont,
          customInk || '#ffffff',
          brightGold,
          time,
          activeSlot.start + dur * 0.29,
          isPortrait ? 'center' : 'left'
        );
      });

      // Left: 3 Bento KPI Cards (Rapidité, Efficacité, Confidentialité) + live waveform strip
      const cardsX = isPortrait ? w / 2 : w * 0.34;
      const cardW = isPortrait ? w * 0.84 : w * 0.5;
      project.metrics.forEach((m, idx) => {
        const cy = (isPortrait ? h * 0.3 : h * 0.36) + idx * (isPortrait ? 76 : 112);
        const pop = easeOutExpo(progress(mP, 0.05 + idx * 0.12, 0.36 + idx * 0.12));
        if (pop <= 0.02) return;

        withElementTransform(ctx, w, h, project, uid, `metric-val-${idx}`, cardsX, cy, () => {
          ctx.save();
          ctx.globalAlpha *= pop;
          drawFrostedGlassCard(ctx, cardsX - cardW / 2, cy - 42, cardW, 84, 20, true, `${gold}77`);
          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(36 * fs)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = brightGold;
          ctx.fillText(m.value, cardsX - cardW / 2 + 24, cy + 2, 130);

          ctx.font = `700 ${Math.round(16 * fs)}px ${bodyFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(m.label, cardsX - cardW / 2 + 165, cy - 8, cardW - 220);

          // Mini Troiscoups equalizer bars right inside each card
          for (let b = 0; b < 5; b++) {
            const bh = 8 + Math.abs(Math.sin(time * 5 + idx + b)) * 22;
            roundRectPath(ctx, cardsX + cardW / 2 - 48 + b * 6, cy - bh / 2, 3.5, bh, 2);
            ctx.fillStyle = gold;
            ctx.fill();
          }
          ctx.restore();
        });
      });

      // Right: Agence Chart 3D iPhone Screen
      if (!isPortrait) {
        const phoneX = w * 0.76;
        const phoneY = h * 0.52;
        withElementTransform(ctx, w, h, project, uid, 'hc-metrics-phone', phoneX, phoneY, () => {
          const scrollOff = lerp(0, 75, easeInOutCubic(mP));
          drawHcPhoneMockup(ctx, phoneX, phoneY, 240, 445, project, assets, obsidian, gold, bodyFont, scrollOff);
        });
      }
    }
  }

  // =========================================================================
  // SCENE 5 (pillars): Toutes nos Offres & Domaines d'Intervention
  // =========================================================================
  else if (activeSlot.key === 'pillars') {
    if (p < 0.34) {
      // Dark Studio 3D MacBook & Phone Preview ("Offres 360° Clés en Main")
      drawHcArcsBackdrop(ctx, w, h, time, obsidian, gold, brightGold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const p1 = progress(p, 0, 0.34);

      const lapX = isPortrait ? w / 2 : w * 0.36;
      const lapY = isPortrait ? h * 0.34 : h * 0.5;
      withElementTransform(ctx, w, h, project, uid, 'hc-pillars-devices', lapX, lapY, () => {
        ctx.save();
        const cw = isPortrait ? w * 0.8 : 440;
        const ch = 265;
        drawFrostedGlassCard(ctx, lapX - cw / 2, lapY - ch / 2, cw, ch, 22, true, gold);
        drawBrandLogoBadge(ctx, lapX, lapY - 24, Math.round(78 * fs), project, assets.logoImg, obsidian, gold, displayFont);

        roundRectPath(ctx, lapX - 140, lapY + 42, 280, 40, 20);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STRATÉGIE CHIRURGICALE · 360°', lapX, lapY + 63);
        ctx.restore();
      });

      const phX = isPortrait ? w / 2 : w * 0.72;
      const phY = isPortrait ? h * 0.72 : h * 0.5;
      withElementTransform(ctx, w, h, project, uid, 'hc-pillars-phone', phX, phY, () => {
        ctx.save();
        const slideY = lerp(45, 0, easeOutExpo(p1));
        drawHcPhoneMockup(ctx, phX, phY + slideY, isPortrait ? 185 : 225, isPortrait ? 310 : 400, project, assets, obsidian, gold, bodyFont, 25);
        ctx.restore();
      });
    } else {
      // Ice-White Left Brand Frame + Right Bold Stacked Complete Offers List
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const lP = progress(p, 0.34, 1);

      const visX = isPortrait ? w / 2 : w * 0.24;
      const visY = isPortrait ? h * 0.22 : h * 0.52;
      withElementTransform(ctx, w, h, project, uid, 'hc-pillars-devices', visX, visY, () => {
        ctx.save();
        const bw = isPortrait ? w * 0.72 : 250;
        const bh = isPortrait ? 140 : 380;
        drawFrostedGlassCard(ctx, visX - bw / 2, visY - bh / 2, bw, bh, 26, false, gold);
        if (phoneMockImg && phoneMockImg.complete && phoneMockImg.naturalWidth > 0) {
          drawImageCover(ctx, phoneMockImg, visX - bw / 2 + 10, visY - bh / 2 + 10, bw - 20, bh - 20, 20, true);
        } else {
          roundRectPath(ctx, visX - bw / 2 + 10, visY - bh / 2 + 10, bw - 20, bh - 20, 20);
          ctx.fillStyle = obsidian;
          ctx.fill();
          drawBrandLogoBadge(ctx, visX, visY - (isPortrait ? 10 : 38), Math.round(78 * fs), project, assets.logoImg, obsidian, gold, displayFont);
          if (!isPortrait) {
            ctx.font = `700 13px "JetBrains Mono", monospace`;
            ctx.fillStyle = brightGold;
            ctx.textAlign = 'center';
            ctx.fillText('DU DIAGNOSTIC', visX, visY + 46);
            ctx.fillText('À L’INFLUENCE', visX, visY + 68);
          }
        }
        ctx.restore();
      });

      const listX = isPortrait ? w / 2 : w * 0.64;
      withElementTransform(ctx, w, h, project, uid, 'pillars-headline', listX, h * 0.17, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(27 * fs)}px ${bodyFont}`;
        ctx.fillStyle = accentOnLight;
        ctx.textAlign = isPortrait ? 'center' : 'left';
        const headX = isPortrait ? listX : listX - 210;
        const headW = isPortrait ? w * 0.86 : w - headX - w * 0.045;
        const headLines = project.pillarsHeadline
          .split('·')
          .map((line) => line.trim())
          .filter(Boolean);
        headLines.forEach((line, index) => {
          ctx.fillText(line, headX, h * 0.15 + index * 32 * fs, headW);
        });
        ctx.restore();
      });

      project.pillars.forEach((pl, idx) => {
        const py = (isPortrait ? h * 0.44 : h * 0.34) + idx * (isPortrait ? 92 : 122);
        const rowP = easeOutExpo(progress(lP, 0.04 + idx * 0.14, 0.36 + idx * 0.14));
        if (rowP <= 0.02) return;

        withElementTransform(ctx, w, h, project, uid, `pillar-title-${idx}`, listX, py, () => {
          ctx.save();
          ctx.globalAlpha *= rowP;
          const cardX = isPortrait ? w * 0.08 : listX - 220;
          const cardW = isPortrait ? w * 0.84 : w * 0.53;
          drawFrostedGlassCard(ctx, cardX, py - 44, cardW, 96, 18, false, `${gold}66`);

          // Number badge
          roundRectPath(ctx, cardX + 18, py - 22, 44, 44, 12);
          ctx.fillStyle = obsidian;
          ctx.fill();
          ctx.font = `800 16px "JetBrains Mono", monospace`;
          ctx.fillStyle = brightGold;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`0${idx + 1}`, cardX + 40, py + 1);

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
          ctx.fillStyle = customInk || obsidian;
          ctx.fillText(pl.title, cardX + 78, py - 12, cardW - 98);

          ctx.font = `500 ${Math.round(14 * fs)}px ${bodyFont}`;
          ctx.fillStyle = '#6b7180';
          ctx.fillText(pl.subtitle, cardX + 78, py + 18, cardW - 98);
          ctx.restore();
        });
      });
    }
  }

  // =========================================================================
  // SCENE 6 (team key reused strictly as "Contrats de Performance & Atouts HC" — ZERO team mention)
  // =========================================================================
  else if (activeSlot.key === 'team') {
    if (p < 0.42) {
      // Full-screen encre nuit & or kinetic statement
      ctx.fillStyle = obsidian;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      withElementTransform(ctx, w, h, project, uid, 'team-headline', w / 2, h * 0.47, () => {
        drawKineticWords(
          ctx,
          project.teamHeadline,
          w / 2,
          h * 0.46,
          w * 0.8,
          Math.round(48 * fs),
          displayFont,
          customInk || '#ffffff',
          brightGold,
          time,
          activeSlot.start + 0.06
        );
        drawUnderlineSweep(
          ctx,
          w * 0.25,
          h * 0.62,
          w * 0.5,
          easeOutExpo(progress(p, 0.14, 0.38)),
          gold
        );
      });
    } else {
      // Troiscoups Glowing 0% -> 100% Bar + Dual Advantage/Contract Cards (NO faces, NO names)
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const bP = progress(p, 0.42, 1);
      const pct = Math.round(lerp(0, 100, easeOutExpo(progress(bP, 0.04, 0.72))));

      const barW = isPortrait ? w * 0.84 : 620;
      const barY = h * 0.36;

      withElementTransform(ctx, w, h, project, uid, 'hc-offer-gauge', w / 2, barY, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(92 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pct}%`, w / 2, barY - 68);

        roundRectPath(ctx, w / 2 - barW / 2, barY - 14, barW, 28, 14);
        ctx.fillStyle = '#e3dccb';
        ctx.fill();

        const fw = Math.max(28, (barW * pct) / 100);
        roundRectPath(ctx, w / 2 - barW / 2, barY - 14, fw, 28, 14);
        const grad = ctx.createLinearGradient(w / 2 - barW / 2, 0, w / 2 + barW / 2, 0);
        grad.addColorStop(0, accentOnLight);
        grad.addColorStop(1, brightGold);
        ctx.fillStyle = grad;
        ctx.shadowColor = gold;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;

        drawGlowingSphere(ctx, w / 2 - barW / 2 + fw, barY, 15, '#fff6df');
        ctx.restore();
      });

      // Dual Offer / Advantage Cards (strictly non-team icons + copy)
      project.team.forEach((offerCard, idx) => {
        const px = isPortrait ? w / 2 : w / 2 + (idx === 0 ? -195 : 195);
        const py = isPortrait ? h * 0.64 + idx * 100 : h * 0.69;
        withElementTransform(ctx, w, h, project, uid, `team-${idx}-name`, px, py, () => {
          ctx.save();
          const pw = isPortrait ? w * 0.84 : 360;
          const ph = 112;
          drawFrostedGlassCard(ctx, px - pw / 2, py - ph / 2, pw, ph, 22, false, gold);

          // Geometric gold/ink badge (no human portraits)
          roundRectPath(ctx, px - pw / 2 + 16, py - 24, 48, 48, 14);
          ctx.fillStyle = obsidian;
          ctx.fill();
          ctx.font = `800 18px "JetBrains Mono", monospace`;
          ctx.fillStyle = brightGold;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(idx === 0 ? '1–3M' : 'SN', px - pw / 2 + 40, py + 1);

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(16 * fs)}px ${displayFont}`;
          ctx.fillStyle = obsidian;
          ctx.fillText(offerCard.name, px - pw / 2 + 78, py - 22, pw - 96);

          ctx.font = `700 12px "JetBrains Mono", monospace`;
          ctx.fillStyle = accentOnLight;
          ctx.fillText(offerCard.role, px - pw / 2 + 78, py + 1, pw - 96);

          ctx.font = `500 12px ${bodyFont}`;
          ctx.fillStyle = '#6b7180';
          ctx.fillText(offerCard.quote, px - pw / 2 + 78, py + 24, pw - 96);
          ctx.restore();
        });
      });
    }
  }

  // =========================================================================
  // SCENE 7 (cta): Clôture Prestige Carte de Visite Cabinet HC (Troiscoups Pill + Encre/Or)
  // =========================================================================
  else {
    if (p < 0.38) {
      ctx.fillStyle = iceWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const dmP = progress(p, 0, 0.38);

      const dmX = isPortrait ? w / 2 : w * 0.42;
      const dmY = isPortrait ? h * 0.35 : h * 0.5;
      withElementTransform(ctx, w, h, project, uid, 'hc-cta-pill', dmX, dmY, () => {
        ctx.save();
        const pop = easeOutBack(progress(dmP, 0, 0.38));
        ctx.translate(dmX, dmY);
        ctx.scale(pop, pop);

        roundRectPath(ctx, -110, -82, 220, 34, 17);
        ctx.fillStyle = obsidian;
        ctx.fill();
        ctx.font = `700 12px "JetBrains Mono", monospace`;
        ctx.fillStyle = brightGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CONTACT DIRECT · DAKAR', 0, -65);

        const pillW = isPortrait ? w * 0.86 : 470;
        drawFrostedGlassCard(ctx, -pillW / 2, -34, pillW, 68, 34, false, gold);
        drawBrandLogoBadge(ctx, -pillW / 2 + 34, 0, 42, project, assets.logoImg, obsidian, gold, displayFont);

        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.fillText(project.contactEmail, -pillW / 2 + 68, -6, pillW - 134);
        ctx.font = `600 12px "JetBrains Mono", monospace`;
        ctx.fillStyle = accentOnLight;
        ctx.fillText(project.contactPhone, -pillW / 2 + 68, 14, pillW - 134);

        ctx.beginPath();
        ctx.arc(pillW / 2 - 34, 0, 20, 0, Math.PI * 2);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.font = `800 16px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.fillText('→', pillW / 2 - 34, 1);
        ctx.restore();
      });

      const qrX = isPortrait ? w / 2 : w * 0.78;
      const qrY = isPortrait ? h * 0.68 : h * 0.5;
      withElementTransform(ctx, w, h, project, uid, 'cta-logo', qrX, qrY, () => {
        ctx.save();
        const cw = 210;
        const ch = 240;
        ctx.translate(qrX, qrY);
        ctx.rotate(0.06);
        drawFrostedGlassCard(ctx, -cw / 2, -ch / 2, cw, ch, 26, true, gold);
        if (cardMockImg && cardMockImg.complete && cardMockImg.naturalWidth > 0) {
          drawImageCover(ctx, cardMockImg, -cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 18, false);
        } else {
          drawBrandLogoBadge(ctx, 0, -24, 108, project, assets.logoImg, obsidian, gold, displayFont);
          ctx.textAlign = 'center';
          ctx.font = `800 16px ${displayFont}`;
          ctx.fillStyle = brightGold;
          ctx.fillText(project.companyName, 0, 56);
          ctx.font = `600 11px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#d9d2c8';
          ctx.fillText(project.contactWebsite || 'Dakar · Sénégal', 0, 80);
        }
        ctx.restore();
      });
    } else {
      // Full midnight encre nuit & or finale echoing Carte_Visite_Cabinet_HC
      ctx.fillStyle = obsidian;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const finP = progress(p, 0.38, 1);

      const glow = ctx.createRadialGradient(w / 2, h * 0.4, 24, w / 2, h * 0.4, Math.max(w, h) * 0.56);
      glow.addColorStop(0, `${gold}33`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Gold business-card border frame
      const pad = Math.min(w, h) * 0.045;
      ctx.save();
      ctx.strokeStyle = `${gold}88`;
      ctx.lineWidth = 2;
      roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 18);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'cta-logo', w / 2, h * 0.235, () => {
        ctx.save();
        const lPop = easeOutBack(progress(finP, 0, 0.35));
        ctx.translate(w / 2, h * 0.235);
        ctx.scale(lPop, lPop);
        // Lockup officiel blanc + or du Cabinet HC tant que le logo par défaut est utilisé.
        const usesDefaultHcLogo =
          !project.logoUrl || project.logoUrl === CABINET_HC_MONOGRAM_URL;
        const lockup = usesDefaultHcLogo
          ? assets.extraImages?.[CABINET_HC_LOCKUP_WHITE_URL] ?? null
          : null;
        if (lockup && lockup.complete && lockup.naturalWidth > 0) {
          const lh = Math.min(isPortrait ? h * 0.18 : h * 0.27, 300 * fs);
          const lw = lh * (lockup.naturalWidth / Math.max(1, lockup.naturalHeight));
          ctx.drawImage(lockup, -lw / 2, -lh / 2, lw, lh);
        } else {
          drawBrandLogoBadge(ctx, 0, 0, Math.round(108 * fs), project, assets.logoImg, obsidian, gold, displayFont);
          if (usesDefaultHcLogo) {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
            ctx.fillStyle = brightGold;
            ctx.fillText(project.companyName, 0, 84 * fs, w * 0.72);
          }
        }
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w / 2, h * 0.46, () => {
        drawKineticWords(
          ctx,
          project.slogan,
          w / 2,
          h * 0.46,
          w * 0.84,
          Math.round(52 * fs),
          displayFont,
          customInk || '#ffffff',
          brightGold,
          time,
          activeSlot.start + dur * 0.4
        );
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-button', w / 2, h * 0.65, () => {
        ctx.save();
        const bw = Math.min(w * 0.74, 380);
        const btnScale = easeOutBack(progress(finP, 0.2, 0.56));
        ctx.translate(w / 2, h * 0.65);
        ctx.scale(btnScale, btnScale);
        roundRectPath(ctx, -bw / 2, -28, bw, 56, 28);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.font = `800 ${Math.round(17 * fs)}px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${project.ctaButtonText} →`, 0, 1, bw - 34);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-phone', w / 2, h * 0.79, () => {
        ctx.save();
        ctx.font = `700 ${Math.round(15 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#d9d2c8';
        ctx.textAlign = 'center';
        ctx.fillText(
          `${project.contactPhone}  ·  ${project.contactEmail}`,
          w / 2,
          h * 0.78,
          w * 0.86
        );
        ctx.font = `600 ${Math.round(13 * fs)}px ${bodyFont}`;
        ctx.fillStyle = brightGold;
        ctx.fillText(
          `${project.companyName} · ${project.contactWebsite || 'Dakar · Sénégal'}`,
          w / 2,
          h * 0.84,
          w * 0.86
        );
        ctx.restore();
      });
    }
  }

  ctx.restore();

  if (showSubtitles) {
    drawSubtitlesBar(ctx, w, h, activeSlot.caption, fs);
  }
}
