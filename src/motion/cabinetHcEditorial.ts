import { getActiveSlot, StudioAssets } from '@/src/motion/canvasPrimitives';
import { drawFilmGrain, drawVignette, withAlpha } from '@/src/motion/cinematic';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  lerp,
  progress,
  smoothstep,
} from '@/src/motion/easing';
import {
  renderCanvasOverlays,
  renderVideoEffects,
} from '@/src/motion/renderOverlaysAndEffects';
import {
  ComputedSceneSlot,
  FilmLightOffer,
  FilmLightStep,
  FilmLightTool,
  StudioProject,
} from '@/src/types/studio';

/**
 * Cabinet HC · Éditorial Ivoire — film 45 s en 7 actes.
 * -----------------------------------------------------
 * Template « papier ivoire » inspiré du film de présentation Cabinet HC :
 * typographie Playfair Display, filets d'or, grands blancs, index des offres,
 * outils propriétaires, carte de visite ivoire puis clôture encre nuit.
 * Rendu 100 % procédural (Canvas 2D) ; tous les textes proviennent du projet
 * (`hookHeadline`, `tensionHeadline`, `tensionVerdict`, `slogan`,
 * `ctaButtonText`, `teamHeadline`, `metricsHeadline`, contacts) et de
 * `project.filmLight` (méthode, offres, outils, tags).
 *
 * Le design est composé dans un espace 1920×1080 puis ajusté (« contain »)
 * à la taille réelle : 16:9 recouvre exactement la scène, le 1:1 et le 9:16
 * conservent la composition centrée sur le fond papier / encre.
 */

const DESIGN_W = 1920;
const DESIGN_H = 1080;

const SERIF = '"Playfair Display", Georgia, serif';
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const MONO = '"JetBrains Mono", Consolas, monospace';

export const CABINET_HC_EDITORIAL_MONOGRAM_URL = '/brand/cabinet-hc-monogram.png';
export const CABINET_HC_EDITORIAL_MONOGRAM_INK_URL = '/brand/cabinet-hc-monogram-encre.png';
export const CABINET_HC_EDITORIAL_MONOGRAM_IVORY_URL = '/brand/cabinet-hc-monogram-ivoire.png';
export const CABINET_HC_EDITORIAL_ASSET_URLS: string[] = [
  CABINET_HC_EDITORIAL_MONOGRAM_URL,
  CABINET_HC_EDITORIAL_MONOGRAM_INK_URL,
  CABINET_HC_EDITORIAL_MONOGRAM_IVORY_URL,
];

export const EDITORIAL_DEFAULT_HEADER_TAG = 'CABINET HC · Conseil & Data';
export const EDITORIAL_DEFAULT_END_TAG = 'GROUPE HC';
export const EDITORIAL_DEFAULT_CITY = 'DAKAR, SÉNÉGAL';
export const EDITORIAL_DEFAULT_CLOSING_LINE = 'Des décisions claires. Un plan exécutable.';
export const EDITORIAL_DEFAULT_END_TAGLINE = "Du diagnostic à l'influence.";

export const DEFAULT_EDITORIAL_STEPS: FilmLightStep[] = [
  { title: 'Diagnostiquer.', caption: 'Vos chiffres & signaux' },
  { title: 'Prioriser.', caption: 'Votre marché & enjeux' },
  { title: 'Décider.', caption: 'Arbitrage & maîtrise des risques' },
  { title: 'Piloter.', caption: 'Plan exécutable par vos équipes' },
];

export const DEFAULT_EDITORIAL_OFFERS: FilmLightOffer[] = [
  { title: 'Diagnostic Flash', subtitle: 'pour y voir clair' },
  { title: 'Lancement 360', subtitle: 'pour sécuriser une entrée' },
  { title: 'Performance', subtitle: 'pour piloter chaque mois' },
  { title: 'Cellule de crise', subtitle: 'pour réagir vite' },
  { title: 'Observatoire / étude', subtitle: 'pour lire votre marché' },
  { title: 'Conseil de board', subtitle: 'pour prendre du recul' },
];

export const DEFAULT_EDITORIAL_TOOLS: FilmLightTool[] = [
  { name: 'HC Analytics Engine', caption: 'analyse et décision' },
  { name: 'HC Radar', caption: 'veille et réputation' },
];

export interface ResolvedEditorialFilm {
  headerTag: string;
  endTag: string;
  city: string;
  closingLine: string;
  endTagline: string;
  steps: FilmLightStep[];
  offers: FilmLightOffer[];
  tools: FilmLightTool[];
}

function padList<T>(list: T[] | undefined, defaults: T[], count: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < count; i++) {
    out.push(Array.isArray(list) && list[i] ? list[i] : defaults[i % defaults.length]);
  }
  return out;
}

export function resolveEditorialFilm(project: StudioProject): ResolvedEditorialFilm {
  const cfg = project.filmLight ?? {};
  const steps = padList(cfg.steps, DEFAULT_EDITORIAL_STEPS, 4).map((s, i) => ({
    title: (s.title || DEFAULT_EDITORIAL_STEPS[i].title).trim(),
    caption: (s.caption ?? DEFAULT_EDITORIAL_STEPS[i].caption).trim(),
  }));
  const offers = padList(cfg.offers, DEFAULT_EDITORIAL_OFFERS, 6).map((o, i) => ({
    title: (o.title || DEFAULT_EDITORIAL_OFFERS[i].title).trim(),
    subtitle: (o.subtitle ?? DEFAULT_EDITORIAL_OFFERS[i].subtitle).trim(),
  }));
  const tools = padList(cfg.tools, DEFAULT_EDITORIAL_TOOLS, 2).map((t, i) => ({
    name: (t.name || DEFAULT_EDITORIAL_TOOLS[i].name).trim(),
    caption: (t.caption ?? DEFAULT_EDITORIAL_TOOLS[i].caption).trim(),
  }));
  return {
    headerTag: (cfg.headerTag ?? EDITORIAL_DEFAULT_HEADER_TAG).trim() || EDITORIAL_DEFAULT_HEADER_TAG,
    endTag: (cfg.endTag ?? EDITORIAL_DEFAULT_END_TAG).trim() || EDITORIAL_DEFAULT_END_TAG,
    city: (cfg.city ?? EDITORIAL_DEFAULT_CITY).trim(),
    closingLine:
      (cfg.closingLine ?? EDITORIAL_DEFAULT_CLOSING_LINE).trim() || EDITORIAL_DEFAULT_CLOSING_LINE,
    endTagline:
      (cfg.endTagline ?? EDITORIAL_DEFAULT_END_TAGLINE).trim() || EDITORIAL_DEFAULT_END_TAGLINE,
    steps,
    offers,
    tools,
  };
}

interface EditorialPalette {
  paper: string;
  ink: string;
  gold: string;
  goldBright: string;
  /** Or foncé lisible sur papier ivoire (petits libellés). */
  goldLabel: string;
  /** Or légèrement ambré pour les grandes italiques sur clair. */
  goldSoft: string;
  night: string;
  ivory: string;
  bronze: string;
}

function parseHex(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (full.length !== 6) return [197, 160, 89];
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some((v) => Number.isNaN(v))) return [197, 160, 89];
  return [r, g, b];
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const c = clamp(t, 0, 1);
  const parts = [0, 1, 2].map((i) =>
    Math.round(lerp(a[i], b[i], c))
      .toString(16)
      .padStart(2, '0')
  );
  return `#${parts.join('')}`;
}

function luminance(hex: string | undefined): number {
  if (!hex) return 0.9;
  const [r, g, b] = parseHex(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function resolveEditorialPalette(project: StudioProject): EditorialPalette {
  const paper = luminance(project.bgColor) > 0.6 ? project.bgColor : '#f7f5ef';
  const ink = luminance(project.textColor) < 0.35 ? (project.textColor as string) : '#0d1015';
  const gold = luminance(project.accentColor) < 0.85 ? project.accentColor || '#c5a059' : '#c5a059';
  const goldBright =
    luminance(project.secondaryColor) < 0.9 ? project.secondaryColor || '#e2c044' : '#e2c044';
  const night = luminance(project.surfaceColor) < 0.25 ? (project.surfaceColor as string) : '#0b0f17';
  return {
    paper,
    ink,
    gold,
    goldBright,
    goldLabel: mixHex(gold, '#7a5200', 0.3),
    goldSoft: mixHex(goldBright, '#8a6400', 0.14),
    night,
    ivory: '#f6f4ef',
    bronze: mixHex(gold, '#3a2a08', 0.52),
  };
}

interface EditorialFrame {
  w: number;
  h: number;
  /** Échelle design 1920×1080 → canvas. */
  k: number;
  ox: number;
  oy: number;
}

function getEditorialFrame(w: number, h: number): EditorialFrame {
  const k = Math.min(w / DESIGN_W, h / DESIGN_H);
  return { w, h, k, ox: (w - DESIGN_W * k) / 2, oy: (h - DESIGN_H * k) / 2 };
}

// ---------------------------------------------------------------------------
// Typographie
// ---------------------------------------------------------------------------

function setFont(
  ctx: CanvasRenderingContext2D,
  weight: number,
  size: number,
  family: string,
  italic = false
): void {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${Math.max(1, Math.round(size))}px ${family}`;
}

function measureSpaced(ctx: CanvasRenderingContext2D, text: string, tracking: number): number {
  const chars = Array.from(text);
  let total = 0;
  for (const ch of chars) total += ctx.measureText(ch).width + tracking;
  return Math.max(0, total - tracking);
}

/** Texte lettré manuellement (tracking), avec alignement gauche / centre / droite. */
function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: 'left' | 'center' | 'right' = 'left'
): number {
  const total = measureSpaced(ctx, text, tracking);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left';
  for (const ch of Array.from(text)) {
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + tracking;
  }
  return total;
}

/** Taille de police réduite si nécessaire pour tenir dans maxW. */
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  italic: boolean,
  desired: number,
  maxW: number
): number {
  setFont(ctx, weight, desired, family, italic);
  const width = ctx.measureText(text).width;
  if (width <= maxW || width <= 0) return desired;
  return Math.max(10, Math.floor((desired * maxW) / width));
}

function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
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
  return lines;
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

function getExtraImage(assets: StudioAssets, url: string): HTMLImageElement | null {
  const img = assets.extraImages?.[url];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function drawMonogramImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  boxW: number,
  boxH: number,
  fallbackColor: string,
  fallbackAccent: string
): void {
  if (img) {
    const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
    let dw = boxW;
    let dh = boxW / ir;
    if (dh > boxH) {
      dh = boxH;
      dw = boxH * ir;
    }
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    return;
  }
  // Repli typographique si l'asset n'est pas chargé (aperçu de code extrait).
  ctx.save();
  setFont(ctx, 700, boxH * 0.9, SERIF);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fallbackColor;
  ctx.fillText('HD', cx, cy + 4);
  ctx.fillStyle = fallbackAccent;
  ctx.beginPath();
  ctx.arc(cx - boxW * 0.02, cy - boxH * 0.42, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Contexte d'acte + helpers d'animation
// ---------------------------------------------------------------------------

interface ActCtx {
  ctx: CanvasRenderingContext2D;
  /** Temps global du film. */
  time: number;
  /** Temps écoulé depuis le début de l'acte. */
  localT: number;
  dur: number;
  /** Fraction 0..1 de l'acte. */
  p: number;
  project: StudioProject;
  assets: StudioAssets;
  slot: ComputedSceneSlot;
  pal: EditorialPalette;
  film: ResolvedEditorialFilm;
}

/** Progression d'une plage exprimée en fraction de l'acte (easeOutExpo). */
function fracIn(localT: number, dur: number, f0: number, f1: number): number {
  return easeOutExpo(progress(localT, f0 * dur, f1 * dur));
}

const HOOK_VALUES = ['+14,8 %', '104,6', '42,1', '67 %', '×2,4', '0,84', '3,18', '98,2'];

/** Positions de la constellation (fractions de 1920×1080). */
const HOOK_CONSTELLATION: [number, number][] = [
  [0.155, 0.3], // +14,8 %
  [0.61, 0.345], // 104,6
  [0.745, 0.275], // 42,1
  [0.88, 0.405], // 67 %
  [0.118, 0.6], // ×2,4
  [0.32, 0.665], // 0,84
  [0.43, 0.72], // 3,18
  [0.84, 0.685], // 98,2
];

/** Positions alignées au-dessus / en dessous du filet d'or. */
const HOOK_ALIGNED: { x: number; y: number }[] = [
  { x: 0.111, y: 0.503 }, // +14,8 % (haut)
  { x: 0.667, y: 0.583 }, // 104,6 (bas)
  { x: 0.333, y: 0.503 }, // 42,1 (haut)
  { x: 0.889, y: 0.583 }, // 67 % (bas)
  { x: 0.556, y: 0.503 }, // ×2,4 (haut)
  { x: 0.222, y: 0.583 }, // 0,84 (bas)
  { x: 0.778, y: 0.503 }, // 3,18 (haut)
  { x: 0.444, y: 0.583 }, // 98,2 (bas)
];

// ---------------------------------------------------------------------------
// Acte 1 — Hook : constellation de chiffres → « Les données sont partout. »
// ---------------------------------------------------------------------------

function drawActHook(a: ActCtx): void {
  const { ctx, localT, dur, p, pal, project } = a;
  const W = DESIGN_W;
  const H = DESIGN_H;

  const morph = easeInOutCubic(progress(p, 0.62, 0.78));
  const title1In = fracIn(localT, dur, 0.27, 0.38);
  const title1Out = 1 - easeInOutCubic(progress(p, 0.6, 0.675));
  const title2In = fracIn(localT, dur, 0.676, 0.8);

  // --- Sinusoïde fine → filet d'or tendu (les données s'alignent)
  const waveIn = easeOutCubic(progress(localT, 0.05, 0.95));
  const xStart = lerp(0.08, 0.058, morph) * W;
  const xEnd = lerp(0.92, 0.945, morph) * W;
  const baseY = 0.545 * H;
  const amp = 0.085 * H * (1 - morph);
  const drift = Math.sin(localT * 0.55) * 0.045;

  const traceWave = () => {
    ctx.beginPath();
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = lerp(xStart, xEnd, k);
      const phase = (2 * Math.PI * (x / W - 0.47)) / 0.62 + Math.PI / 2 + drift;
      const y = baseY - amp * Math.sin(phase);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

  if (waveIn > 0.005 && morph < 0.995) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(xStart - 6, 0, (xEnd - xStart) * waveIn + 12, H);
    ctx.clip();
    ctx.globalAlpha = 0.38 * (1 - morph);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    traceWave();
    ctx.stroke();
    ctx.restore();
  }

  if (morph > 0.003) {
    ctx.save();
    ctx.globalAlpha = morph;
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = lerp(1.8, 4, morph);
    ctx.lineCap = 'round';
    traceWave();
    ctx.stroke();
    const dotR = lerp(0, 8, smoothstep(0.5, 1, morph));
    if (dotR > 0.4) {
      ctx.fillStyle = pal.goldBright;
      ctx.beginPath();
      ctx.arc(xEnd, baseY, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = morph * 0.2;
      ctx.beginPath();
      ctx.arc(xEnd, baseY, dotR * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Titre 1 : Les données sont partout.
  const head1 = (project.hookHeadline || 'Les données sont partout.').trim();
  if (head1 && title1In > 0.005 && title1Out > 0.005) {
    const size = fitFontSize(ctx, head1, 600, SERIF, false, 92, 1240);
    setFont(ctx, 600, size, SERIF);
    ctx.save();
    ctx.globalAlpha = title1In * title1Out;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(head1, W / 2, 421 + lerp(18, 0, title1In) - lerp(0, 14, 1 - title1Out));
    ctx.restore();
  }

  // --- Titre 2 (italique) : La décision, elle, se cherche.
  const head2 = (project.tensionHeadline || 'La décision, elle, se cherche.').trim();
  if (head2 && title2In > 0.005) {
    const size = fitFontSize(ctx, head2, 600, SERIF, true, 86, 1340);
    setFont(ctx, 600, size, SERIF, true);
    ctx.save();
    ctx.globalAlpha = title2In;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(head2, W / 2, 420 + lerp(16, 0, title2In));
    ctx.restore();
  }

  // --- Valeurs : constellation flottante → rangées alignées
  setFont(ctx, 500, 30, MONO);
  HOOK_VALUES.forEach((val, i) => {
    const appear = easeOutExpo(progress(localT, 0.2 + i * 0.065, 0.78 + i * 0.065));
    if (appear <= 0.005) return;
    const [cx0, cy0] = HOOK_CONSTELLATION[i];
    const target = HOOK_ALIGNED[i];
    const am = easeInOutCubic(progress(p, 0.62 + i * 0.012, 0.735 + i * 0.012));
    const floatX = Math.sin(localT * 0.42 + i * 1.7) * 10 * (1 - am);
    const floatY = Math.cos(localT * 0.36 + i * 1.1) * 8 * (1 - am);
    const x = lerp(cx0 * W, target.x * W, am) + floatX;
    const y = lerp(cy0 * H, target.y * H, am) + floatY;
    const tw = ctx.measureText(val).width;
    const dashW = tw + 42;
    const dashP = easeOutCubic(progress(localT, 0.32 + i * 0.065, 0.74 + i * 0.065));

    ctx.save();
    ctx.globalAlpha = appear;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(val, x, y);
    ctx.fillRect(x - (dashW * dashP) / 2, y + 30, dashW * dashP, 3.4);
    ctx.restore();
  });
}

// ---------------------------------------------------------------------------
// Acte 2 — Tension : le curseur cherche la lecture juste
// ---------------------------------------------------------------------------

function drawActTension(a: ActCtx): void {
  const { ctx, localT, p, pal, project } = a;
  const W = DESIGN_W;

  const headText = (project.tensionHeadline || 'La décision, elle, se cherche.').trim();
  const lift = easeInOutCubic(progress(p, 0.03, 0.23));
  const headSize = fitFontSize(ctx, headText, 600, SERIF, true, lerp(86, 62, lift), 1340);
  setFont(ctx, 600, headSize, SERIF, true);
  ctx.save();
  ctx.globalAlpha = 1 - 0.1 * lift;
  ctx.fillStyle = pal.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headText, W / 2, lerp(420, 252, lift));
  ctx.restore();

  // Le filet d'or du hook glisse vers l'axe de recherche et s'y dissout.
  const settle = easeInOutCubic(progress(p, 0.05, 0.27));
  const axisY = lerp(589, 545, settle);
  const ax0 = lerp(0.058, 0.14, settle) * W;
  const ax1 = lerp(0.945, 0.86, settle) * W;
  const cx = W / 2;

  if (settle < 0.995) {
    ctx.save();
    ctx.globalAlpha = 1 - settle;
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = lerp(4, 2, settle);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax0, axisY);
    ctx.lineTo(ax1, axisY);
    ctx.stroke();
    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.arc(ax1, axisY, 8 * (1 - settle), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Axe gradué
  const axisIn = smoothstep(0.08, 0.3, p);
  if (axisIn > 0.004) {
    ctx.save();
    ctx.globalAlpha = axisIn * 0.3;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ax0, axisY);
    ctx.lineTo(ax1, axisY);
    ctx.stroke();
    ctx.lineWidth = 2;
    const tickCount = 20;
    for (let i = 0; i <= tickCount; i++) {
      const tx = lerp(ax0, ax1, i / tickCount);
      const th = i % 5 === 0 ? 13 : 7;
      ctx.globalAlpha = axisIn * (i % 5 === 0 ? 0.32 : 0.18);
      ctx.beginPath();
      ctx.moveTo(tx, axisY - th);
      ctx.lineTo(tx, axisY + th);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase de recherche : le curseur or balaie l'axe et se rapproche du centre.
  const verdictIn = easeOutExpo(progress(p, 0.6, 0.73));
  const scan = progress(p, 0.22, 0.6);
  const cursorIn = easeOutCubic(progress(p, 0.18, 0.3));
  const cursorOut = 1 - easeInOutCubic(progress(p, 0.72, 0.82));
  const cursorAlpha = cursorIn * cursorOut;

  const cursorAt = (s: number): number => {
    const env = Math.sin(Math.PI * clamp(s, 0, 1));
    return cx + W * 0.345 * Math.sin(s * Math.PI * 3) * env;
  };

  if (scan > 0.001 && cursorAlpha > 0.005) {
    // Sillage du balayage
    ctx.save();
    for (let k = 14; k >= 1; k--) {
      const sk = clamp(scan - k * 0.012, 0, 1);
      const px = cursorAt(sk);
      ctx.globalAlpha = cursorAlpha * 0.22 * (1 - k / 15);
      ctx.fillStyle = pal.goldBright;
      ctx.beginPath();
      ctx.arc(px, axisY, 4.2 * (1 - k / 18), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (cursorAlpha > 0.005) {
    const px = scan > 0 ? cursorAt(scan) : cx;
    const pulse = 0.5 + 0.5 * Math.sin(localT * 7.5);
    ctx.save();
    ctx.fillStyle = pal.goldBright;
    ctx.globalAlpha = cursorAlpha * (0.16 + 0.08 * pulse);
    ctx.beginPath();
    ctx.arc(px, axisY, 30 + 6 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = cursorAlpha * 0.26;
    ctx.beginPath();
    ctx.arc(px, axisY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = cursorAlpha;
    ctx.beginPath();
    ctx.arc(px, axisY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.paper;
    ctx.beginPath();
    ctx.arc(px, axisY, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Verdict : l'axe se referme sur une lecture claire.
  if (verdictIn > 0.005) {
    const lock = easeOutCubic(progress(p, 0.6, 0.84));
    const span = (ax1 - ax0) * 0.5 * lock;
    ctx.save();
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - span, axisY);
    ctx.lineTo(cx + span, axisY);
    ctx.stroke();
    // anneau de verrouillage
    const ring = progress(p, 0.6, 0.9);
    if (ring < 1) {
      ctx.globalAlpha = (1 - ring) * 0.42;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, axisY, 16 + ring * 44, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.arc(cx, axisY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.paper;
    ctx.beginPath();
    ctx.arc(cx, axisY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const verdict = (project.tensionVerdict || 'Sans lecture claire, chaque choix devient un pari.').trim();
    if (verdict) {
      const size = 66;
      setFont(ctx, 600, size, SERIF);
      let finalSize = size;
      let finalLines = wrapWords(ctx, verdict, 1420);
      if (finalLines.length === 2) {
        // Équilibre des deux lignes (évite un mot orphelin en fin de verdict).
        let lo = 260;
        let hi = 1420;
        for (let k = 0; k < 12; k++) {
          const mid = (lo + hi) / 2;
          if (wrapWords(ctx, verdict, mid).length <= 2) hi = mid;
          else lo = mid;
        }
        const balanced = wrapWords(ctx, verdict, hi);
        if (balanced.length === 2 && balanced[1].trim().length > 0) finalLines = balanced;
      }
      if (finalLines.length > 2) {
        finalSize = fitFontSize(ctx, verdict, 600, SERIF, false, 56, 1520);
        setFont(ctx, 600, finalSize, SERIF);
        finalLines = wrapWords(ctx, verdict, 1560);
        if (finalLines.length > 2) finalLines = finalLines.slice(0, 3);
      }
      const lh = finalSize * 1.24;
      const baseY = 722 + lerp(20, 0, verdictIn);
      ctx.save();
      ctx.globalAlpha = verdictIn;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      finalLines.forEach((line, i) => {
        const y = baseY + (i - (finalLines.length - 1) / 2) * lh;
        ctx.fillText(line, cx, y, 1700);
      });
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// Acte 3 — Solution : monogramme, label, promesse soulignée d'or
// ---------------------------------------------------------------------------

function drawActSolution(a: ActCtx): void {
  const { ctx, localT, dur, pal, project, assets } = a;
  const W = DESIGN_W;

  const logoIn = fracIn(localT, dur, 0.0, 0.12);
  const labelIn = fracIn(localT, dur, 0.13, 0.27);
  const promiseIn = fracIn(localT, dur, 0.24, 0.42);
  const ruleIn = easeOutCubic(progress(localT, 0.4 * dur, 0.64 * dur));

  // Monogramme officiel (variante encre + or pour le papier ivoire)
  const inkLogo =
    getExtraImage(assets, CABINET_HC_EDITORIAL_MONOGRAM_INK_URL) ??
    (project.logoUrl && project.logoUrl !== CABINET_HC_EDITORIAL_MONOGRAM_URL ? assets.logoImg : null);
  const breath = 1 + 0.018 * easeInOutCubic(progress(localT, 0.2 * dur, dur));
  ctx.save();
  ctx.globalAlpha = logoIn;
  ctx.translate(W / 2, 356 + lerp(20, 0, logoIn));
  ctx.scale(breath * lerp(0.95, 1, logoIn), breath * lerp(0.95, 1, logoIn));
  drawMonogramImage(ctx, inkLogo, 0, 0, 272, 192, pal.ink, pal.goldBright);
  ctx.restore();

  // Label : CABINET HC · CONSEIL & DATA
  const kicker = (project.solutionKicker || 'CABINET HC · CONSEIL & DATA').trim().toUpperCase();
  if (kicker && labelIn > 0.005) {
    setFont(ctx, 700, 23, MONO);
    const tracking = 5.2;
    const rawW = measureSpaced(ctx, kicker, tracking);
    if (rawW > 1100) {
      const size = Math.max(12, Math.floor((23 * 1100) / rawW));
      setFont(ctx, 700, size, MONO);
    }
    ctx.save();
    ctx.globalAlpha = labelIn;
    ctx.fillStyle = pal.goldLabel;
    ctx.textBaseline = 'middle';
    drawSpaced(ctx, kicker, W / 2, 562 + lerp(12, 0, labelIn), tracking, 'center');
    ctx.restore();
  }

  // Promesse : « La décision, prouvée par les données. »
  const promise = (project.slogan || 'La décision, prouvée par les données.').trim();
  if (promise && promiseIn > 0.005) {
    const size = fitFontSize(ctx, promise, 600, SERIF, false, 78, 1260);
    setFont(ctx, 600, size, SERIF);
    ctx.save();
    ctx.globalAlpha = promiseIn;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(promise, W / 2, 680 + lerp(22, 0, promiseIn));
    ctx.restore();
  }

  // Soulignement or animé
  if (ruleIn > 0.002) {
    const ruleW = 652 * ruleIn;
    ctx.save();
    ctx.fillStyle = pal.goldBright;
    roundRectPath(ctx, W / 2 - ruleW / 2, 774, ruleW, 5, 2.5);
    ctx.fill();
    ctx.restore();
  }

  // Mention libre optionnelle sous la promesse
  const sub = (project.solutionSubline || '').trim();
  if (sub) {
    const subIn = fracIn(localT, dur, 0.56, 0.78);
    if (subIn > 0.005) {
      setFont(ctx, 500, 25, SANS);
      ctx.save();
      ctx.globalAlpha = subIn * 0.66;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sub, W / 2, 842, 1400);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// Acte 4 — Méthode : 4 temps sur une ligne d'or, puis phrase de clôture
// ---------------------------------------------------------------------------

const METRIC_GLYPH_WIDTHS = [200, 172, 144, 116, 88];
const METRIC_ACT_FRACS = [0.08, 0.23, 0.38, 0.53];
const METRIC_CLOSING_FRAC = 0.72;

function drawActMetrics(a: ActCtx): void {
  const { ctx, localT, dur, p: f, pal, film, project } = a;
  const W = DESIGN_W;
  const steps = film.steps;
  const lineY = 580;
  const x0 = 192;
  const x1 = 1728;
  const nodeXs = [384, 768, 1152, 1536];
  const spans = [1, 2, 3].map((i) => METRIC_ACT_FRACS[i]).concat(METRIC_CLOSING_FRAC);

  // Surtitre optionnel (metricsHeadline)
  const surtitle = (project.metricsHeadline || '').trim();
  if (surtitle) {
    const sIn = fracIn(localT, dur, 0.0, 0.1);
    if (sIn > 0.005) {
      setFont(ctx, 600, 22, MONO);
      ctx.save();
      ctx.globalAlpha = sIn * 0.95;
      ctx.fillStyle = pal.goldLabel;
      ctx.textBaseline = 'middle';
      drawSpaced(ctx, surtitle.toUpperCase(), W / 2, 150, 3.2, 'center');
      ctx.restore();
    }
  }

  // Ligne de repère (piste)
  const trackIn = easeOutCubic(progress(f, 0.005, 0.07));
  if (trackIn > 0.002) {
    ctx.save();
    ctx.fillStyle = withAlpha(pal.ink, 0.1);
    ctx.fillRect(x0, lineY - 2, (x1 - x0) * trackIn, 4);
    ctx.restore();
  }

  // Partie or : progresse de nœud en nœud puis s'étire jusqu'au bout.
  let goldX = x0;
  let waiting = false;
  for (let i = 0; i < 4; i++) {
    const ai = METRIC_ACT_FRACS[i];
    if (f < ai) {
      if (i === 0) goldX = lerp(x0, nodeXs[0], smoothstep(0.02, ai, f));
      else if (f > ai - 0.08) goldX = lerp(nodeXs[i - 1], nodeXs[i], smoothstep(ai - 0.08, ai, f));
      else goldX = nodeXs[i - 1];
      waiting = true;
      break;
    }
    goldX = nodeXs[i];
  }
  if (!waiting) {
    goldX = lerp(nodeXs[3], x1, smoothstep(METRIC_ACT_FRACS[3], METRIC_ACT_FRACS[3] + 0.09, f));
  }
  if (goldX > x0 + 0.5) {
    ctx.save();
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(x0, lineY - 2.2, goldX - x0, 4.4);
    ctx.restore();
  }

  steps.forEach((step, i) => {
    const cx = nodeXs[i];
    const ai = METRIC_ACT_FRACS[i];
    const end = spans[i];
    const activated = f >= ai;
    const isCurrent = activated && f < end;
    const buildStart = Math.max(0, ai - 0.1) * dur;

    // --- Glyphe de barres au-dessus du nœud
    if (localT >= buildStart) {
      const glyphIn = easeOutCubic(progress(localT, buildStart, buildStart + 0.14));
      const gx = cx - 100;
      for (let j = 0; j < 5; j++) {
        const targetW = METRIC_GLYPH_WIDTHS[j];
        const jStart = buildStart + j * 0.03;
        const grow = easeOutCubic(progress(localT, jStart, jStart + 0.22));
        if (grow <= 0.002) continue;
        const by = 309 + j * 17;
        ctx.save();
        ctx.globalAlpha = glyphIn * 0.1;
        ctx.fillStyle = pal.ink;
        ctx.fillRect(gx, by, targetW * grow, 9);
        ctx.restore();
        if (activated) {
          const aStart = ai * dur + j * 0.02;
          const gold = easeOutCubic(progress(localT, aStart, aStart + 0.16));
          if (gold > 0.002) {
            const gw = targetW * grow * gold;
            ctx.save();
            ctx.globalAlpha = glyphIn;
            ctx.fillStyle = pal.goldBright;
            ctx.fillRect(gx, by, gw, 9);
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fillRect(gx, by, gw, 2.4);
            ctx.restore();
          }
        }
      }
    }

    // --- Nœud sur la ligne
    if (activated) {
      const nodeP = progress(localT, ai * dur, ai * dur + 0.28);
      const scale = easeOutBack(nodeP);
      const r = (isCurrent ? 12 : 8.5) * scale;
      if (r > 0.3) {
        const pulse = isCurrent ? 0.5 + 0.5 * Math.sin(localT * 4.2) : 0;
        ctx.save();
        ctx.fillStyle = pal.goldBright;
        ctx.globalAlpha = 0.15 + 0.06 * pulse;
        ctx.beginPath();
        ctx.arc(cx, lineY, r * (2.6 + 0.3 * pulse), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx, lineY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // --- Numéro, titre, légende
    const reveal = easeOutExpo(progress(localT, ai * dur, ai * dur + 0.34));
    if (reveal <= 0.005) return;
    const dy = lerp(20, 0, reveal);
    ctx.save();
    ctx.globalAlpha = reveal;
    setFont(ctx, isCurrent ? 700 : 500, 24, MONO);
    ctx.fillStyle = isCurrent ? pal.goldLabel : withAlpha(pal.ink, 0.46);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1).padStart(2, '0'), cx, 633 + dy * 0.6);

    const titleSize = fitFontSize(ctx, step.title, isCurrent ? 700 : 500, SERIF, false, 66, 342);
    setFont(ctx, isCurrent ? 700 : 500, titleSize, SERIF);
    ctx.fillStyle = pal.ink;
    ctx.fillText(step.title, cx, 700 + dy, 342);

    const capSize = fitFontSize(ctx, step.caption, 400, SANS, false, 23, 324);
    setFont(ctx, 400, capSize, SANS);
    ctx.fillStyle = withAlpha(pal.ink, isCurrent ? 0.86 : 0.58);
    ctx.fillText(step.caption, cx, 762 + dy * 0.9, 324);
    ctx.restore();
  });

  // Phrase de clôture : première proposition en romain, seconde en italique.
  const closingIn = easeOutExpo(progress(f, METRIC_CLOSING_FRAC, METRIC_CLOSING_FRAC + 0.11));
  if (closingIn > 0.005) {
    const line = film.closingLine;
    const dot = line.indexOf('.');
    const first = dot >= 0 ? line.slice(0, dot + 1).trim() : line;
    const second = dot >= 0 ? line.slice(dot + 1).trim() : '';
    let size = 54;
    setFont(ctx, 600, size, SERIF);
    const w1m = ctx.measureText(first).width;
    setFont(ctx, 600, size, SERIF, true);
    const w2m = second ? ctx.measureText(second).width + size * 0.28 : 0;
    if (w1m + w2m > 1500) size = Math.max(28, Math.floor((size * 1500) / (w1m + w2m)));
    setFont(ctx, 600, size, SERIF);
    const w1 = ctx.measureText(first).width;
    setFont(ctx, 600, size, SERIF, true);
    const w2 = second ? ctx.measureText(second).width : 0;
    const gap = second ? size * 0.28 : 0;
    const startX = W / 2 - (w1 + gap + w2) / 2;
    const y = 924 + lerp(16, 0, closingIn);
    ctx.save();
    ctx.globalAlpha = closingIn;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    setFont(ctx, 600, size, SERIF);
    ctx.fillText(first, startX, y);
    if (second) {
      setFont(ctx, 600, size, SERIF, true);
      ctx.fillText(second, startX + w1 + gap, y);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Acte 5 — Offres : colonne éditoriale à gauche, index des offres à droite
// ---------------------------------------------------------------------------

function drawActPillars(a: ActCtx): void {
  const { ctx, localT, dur, pal, film } = a;
  const offers = film.offers;
  const n = offers.length;
  const offerDur = dur / Math.max(1, n);
  const rawIdx = localT / offerDur;
  const idx = clamp(Math.floor(rawIdx), 0, n - 1);
  const q = clamp(rawIdx - idx, 0, 1);
  const totalLabel = String(n).padStart(2, '0');

  // ----- Colonne gauche
  const drawLeft = (oi: number, alpha: number, dy: number, lineProg: number) => {
    if (alpha <= 0.004) return;
    const offer = offers[oi];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(0, dy);

    setFont(ctx, 500, 28, MONO);
    ctx.fillStyle = pal.goldLabel;
    ctx.textBaseline = 'middle';
    drawSpaced(
      ctx,
      `OFFRE ${String(oi + 1).padStart(2, '0')} / ${totalLabel}`,
      152,
      354,
      2.6,
      'left'
    );

    const titleSize = fitFontSize(ctx, offer.title, 700, SERIF, false, 98, 884);
    setFont(ctx, 700, titleSize, SERIF);
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(offer.title, 150, 472, 884);

    if (lineProg > 0.002) {
      ctx.fillStyle = pal.goldBright;
      ctx.fillRect(150, 570, 426 * clamp(lineProg, 0, 1), 4);
    }

    if (offer.subtitle) {
      const subSize = fitFontSize(ctx, offer.subtitle, 600, SERIF, true, 50, 884);
      setFont(ctx, 600, subSize, SERIF, true);
      ctx.fillStyle = withAlpha(pal.ink, 0.9);
      ctx.fillText(offer.subtitle, 150, 660, 884);
    }
    ctx.restore();
  };

  const exitQ = easeInOutCubic(progress(q, 0, 0.075));
  if (idx > 0) {
    drawLeft(idx - 1, 1 - exitQ, -22 * exitQ, 1 - progress(q, 0, 0.05));
  }
  const enterAlpha = easeOutExpo(progress(q, 0.015, 0.13));
  const enterDy = lerp(26, 0, easeOutCubic(progress(q, 0, 0.16)));
  drawLeft(idx, enterAlpha, enterDy, easeOutCubic(progress(q, 0.03, 0.22)));

  // ----- Colonne droite : index des offres
  const listX = 1154;
  const listRight = 1788;
  const headA = easeOutExpo(progress(localT, 0.02, 0.36));
  if (headA > 0.005) {
    ctx.save();
    ctx.globalAlpha = headA;
    setFont(ctx, 500, 22, MONO);
    ctx.fillStyle = withAlpha(pal.ink, 0.88);
    ctx.textBaseline = 'middle';
    drawSpaced(ctx, 'INDEX DES OFFRES', listX, 236, 2.2, 'left');
    ctx.restore();
  }

  const rowY0 = 324;
  const rowStep = 98;
  offers.forEach((offer, i) => {
    const rowAlpha = easeOutExpo(progress(localT, 0.05 + i * 0.035, 0.4 + i * 0.035));
    if (rowAlpha <= 0.005) return;
    const rowY = rowY0 + i * rowStep;
    const isActive = i === idx;
    const isPast = i < idx;
    const dxIn = lerp(-24, 0, rowAlpha);

    ctx.save();
    ctx.globalAlpha = rowAlpha;
    ctx.translate(dxIn, 0);
    // barre d'état
    ctx.fillStyle = withAlpha(pal.goldLabel, isActive ? 1 : isPast ? 0.55 : 0.26);
    if (isActive) ctx.fillStyle = pal.goldBright;
    roundRectPath(ctx, listX, rowY - 17, 8, 34, 1.5);
    ctx.fill();
    // numéro
    setFont(ctx, isActive ? 700 : 500, 22, MONO);
    ctx.fillStyle = isActive ? pal.goldLabel : withAlpha(pal.ink, isPast ? 0.5 : 0.28);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1).padStart(2, '0'), listX + 62, rowY + 1);
    // titre
    const titleSize = fitFontSize(ctx, offer.title, isActive ? 700 : 600, SERIF, false, 39, 500);
    setFont(ctx, isActive ? 700 : 600, titleSize, SERIF);
    ctx.textAlign = 'left';
    ctx.fillStyle = isActive ? pal.ink : withAlpha(pal.ink, isPast ? 0.8 : 0.26);
    ctx.fillText(offer.title, 1290, rowY + 1, 500);
    ctx.restore();

    // Filet or sous la ligne active (le précédent s'efface)
    if (isActive) {
      const lineProg = easeOutCubic(progress(q, 0.04, 0.24));
      if (lineProg > 0.002) {
        ctx.save();
        ctx.globalAlpha = rowAlpha;
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(listX, rowY + 45, (listRight - listX) * lineProg, 2.6);
        ctx.restore();
      }
    } else if (i === idx - 1) {
      const fade = 1 - easeInOutCubic(progress(q, 0, 0.08));
      if (fade > 0.004) {
        ctx.save();
        ctx.globalAlpha = rowAlpha * fade;
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(listX, rowY + 45, listRight - listX, 2.6);
        ctx.restore();
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Acte 6 — Outils : deux colonnes (barres animées / radar), noms et légendes
// ---------------------------------------------------------------------------

function drawActTeam(a: ActCtx): void {
  const { ctx, localT, dur, p, time, pal, project, film } = a;
  const W = DESIGN_W;

  // Titre
  const titleText = (project.teamHeadline || 'Une méthode. Des outils propriétaires.').trim();
  const titleIn = fracIn(localT, dur, 0.0, 0.16);
  if (titleText && titleIn > 0.005) {
    const size = fitFontSize(ctx, titleText, 600, SERIF, false, 62, 1420);
    setFont(ctx, 600, size, SERIF);
    ctx.save();
    ctx.globalAlpha = titleIn;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText, W / 2, 230 + lerp(16, 0, titleIn));
    ctx.restore();
  }

  // Deux filets d'or
  const lineL = easeOutCubic(progress(p, 0.1, 0.3));
  const lineR = easeOutCubic(progress(p, 0.17, 0.37));
  ctx.save();
  ctx.fillStyle = pal.goldBright;
  if (lineL > 0.002) ctx.fillRect(160, 364, 768 * lineL, 4);
  if (lineR > 0.002) ctx.fillRect(988, 364, 774 * lineR, 4);
  ctx.restore();

  const colX = [240, 1068];

  // ----- Icône 1 : barres (HC Analytics Engine)
  const heights = [26, 46, 82, 40, 62];
  const barW = 15;
  const barGap = 8;
  const baseY = 578;
  heights.forEach((hgt, j) => {
    const g = easeOutBack(progress(p, 0.34 + j * 0.03, 0.52 + j * 0.03));
    if (g <= 0.01) return;
    const alive = j === 2 ? 1 + Math.sin(time * 2.1) * 0.045 : 1;
    const hh = hgt * g * alive;
    const bx = colX[0] + j * (barW + barGap);
    ctx.save();
    ctx.fillStyle = j === 2 ? pal.goldBright : pal.ink;
    ctx.fillRect(bx, baseY - hh, barW, hh);
    ctx.restore();
  });
  const accentTick = easeOutCubic(progress(p, 0.48, 0.62));
  if (accentTick > 0.01) {
    ctx.save();
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const ax = colX[0] + 3 * (barW + barGap) + 4;
    ctx.beginPath();
    ctx.moveTo(ax, 500);
    ctx.lineTo(ax + 16 * accentTick, 486);
    ctx.stroke();
    ctx.restore();
  }

  // ----- Icône 2 : radar (HC Radar)
  const radarIn = easeOutCubic(progress(p, 0.34, 0.52));
  if (radarIn > 0.01) {
    const rcx = colX[1] + 58;
    const rcy = 530;
    const R = 48;
    ctx.save();
    ctx.globalAlpha = radarIn;
    // anneaux + réticule
    ctx.strokeStyle = withAlpha(pal.ink, 0.14);
    ctx.lineWidth = 1.6;
    [R, R * 0.62, R * 0.3].forEach((r) => {
      ctx.beginPath();
      ctx.arc(rcx, rcy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.strokeStyle = withAlpha(pal.ink, 0.08);
    ctx.beginPath();
    ctx.moveTo(rcx - R, rcy);
    ctx.lineTo(rcx + R, rcy);
    ctx.moveTo(rcx, rcy - R);
    ctx.lineTo(rcx, rcy + R);
    ctx.stroke();
    // traînée du balayage
    const ang = time * 1.85;
    for (let k = 0; k < 18; k++) {
      const a0 = ang - k * 0.055;
      const a1 = a0 - 0.06;
      ctx.fillStyle = withAlpha(pal.goldBright, 0.3 * (1 - k / 18));
      ctx.beginPath();
      ctx.moveTo(rcx, rcy);
      ctx.arc(rcx, rcy, R, a1, a0);
      ctx.closePath();
      ctx.fill();
    }
    // ligne de balayage
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(ang) * R, rcy + Math.sin(ang) * R);
    ctx.stroke();
    // échos
    const blips = [
      { r: 0.55, a: 0.7 },
      { r: 0.74, a: 2.5 },
      { r: 0.42, a: 4.35 },
    ];
    blips.forEach((b) => {
      const bx = rcx + Math.cos(b.a) * R * b.r;
      const by = rcy + Math.sin(b.a) * R * b.r;
      const diff = (((ang - b.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const pulse = 0.42 + 0.58 * Math.exp(-diff * 1.25);
      ctx.fillStyle = withAlpha(pal.goldBright, pulse);
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.arc(rcx, rcy, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ----- Noms et légendes
  film.tools.forEach((tool, i) => {
    const nameIn = fracIn(localT, dur, 0.42 + i * 0.06, 0.6 + i * 0.06);
    const capIn = fracIn(localT, dur, 0.54 + i * 0.06, 0.72 + i * 0.06);
    const cx = colX[i];
    if (tool.name && nameIn > 0.005) {
      const size = fitFontSize(ctx, tool.name, 600, SERIF, false, 48, 660);
      setFont(ctx, 600, size, SERIF);
      ctx.save();
      ctx.globalAlpha = nameIn;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool.name, cx, 700 + lerp(16, 0, nameIn), 660);
      ctx.restore();
    }
    if (tool.caption && capIn > 0.005) {
      const size = fitFontSize(ctx, tool.caption, 600, SANS, false, 24, 640);
      setFont(ctx, 600, size, SANS);
      ctx.save();
      ctx.globalAlpha = capIn;
      ctx.fillStyle = pal.goldLabel;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool.caption, cx, 772 + lerp(10, 0, capIn), 640);
      ctx.restore();
    }
  });
}

// ---------------------------------------------------------------------------
// Acte 7 — Carte de visite ivoire → clôture encre nuit (fondu au milieu)
// ---------------------------------------------------------------------------

function splitCompanyName(name: string): { head: string; tail: string } {
  const trimmed = name.trim();
  const idx = trimmed.lastIndexOf(' ');
  if (idx <= 0) return { head: trimmed, tail: '' };
  return { head: trimmed.slice(0, idx), tail: trimmed.slice(idx + 1) };
}

function joinContacts(project: StudioProject): string {
  return [project.contactPhone, project.contactEmail, project.contactWebsite]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join('   ·   ');
}

/** Trace le cadre or d'une carte en suivant son périmètre (haut → droite → bas → gauche). */
function strokeCardFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  draw: number
): void {
  if (draw <= 0.001) return;
  const perimeter = 2 * (w + h);
  let remain = clamp(draw, 0, 1) * perimeter;
  const segs: [number, number, number, number][] = [
    [x, y, x + w, y],
    [x + w, y, x + w, y + h],
    [x + w, y + h, x, y + h],
    [x, y + h, x, y],
  ];
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (const [x0, y0, x1, y1] of segs) {
    if (remain <= 0) break;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const part = Math.min(1, remain / len);
    ctx.lineTo(lerp(x0, x1, part), lerp(y0, y1, part));
    remain -= len * part;
  }
  ctx.stroke();
}

function drawActCta(a: ActCtx): void {
  const { ctx, localT, dur, pal, project, assets, film } = a;
  const W = DESIGN_W;
  const H = DESIGN_H;

  const half = dur * 0.5;
  const mixW = Math.min(0.5, dur * 0.14);
  const m = smoothstep(half - mixW, half + mixW, localT);

  const inkLogo =
    getExtraImage(assets, CABINET_HC_EDITORIAL_MONOGRAM_INK_URL) ??
    (project.logoUrl && project.logoUrl !== CABINET_HC_EDITORIAL_MONOGRAM_URL ? assets.logoImg : null);
  const contactLine = joinContacts(project);

  // ----- Carte ivoire (phase claire)
  const lightA = 1 - m;
  if (lightA > 0.004) {
    const tl = localT;
    ctx.save();
    ctx.globalAlpha = lightA;

    const settle = easeOutCubic(progress(tl, 0, 0.9));
    ctx.translate(W / 2, H / 2);
    const sc = lerp(0.985, 1, settle);
    ctx.scale(sc, sc);
    ctx.translate(-W / 2, -H / 2);

    const cardX = 84;
    const cardY = 86;
    const cardW = 1752;
    const cardH = 906;
    const cardIn = easeOutCubic(progress(tl, 0, 0.4));
    ctx.save();
    ctx.globalAlpha = lightA * cardIn;
    ctx.fillStyle = mixHex(pal.paper, '#ffffff', 0.55);
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = lightA;
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 2.6;
    strokeCardFrame(ctx, cardX, cardY, cardW, cardH, easeInOutCubic(progress(tl, 0.05, 1.05)));
    ctx.restore();

    // Monogramme encre & or
    const logoP = easeOutExpo(progress(tl, 0.22, 0.72));
    if (logoP > 0.004) {
      ctx.save();
      ctx.globalAlpha = lightA * logoP;
      ctx.translate(W / 2, 288 + lerp(16, 0, logoP));
      const ls = lerp(0.94, 1, logoP);
      ctx.scale(ls, ls);
      drawMonogramImage(ctx, inkLogo, 0, 0, 220, 155, pal.ink, pal.goldBright);
      ctx.restore();
    }

    // Wordmark : « Cabinet » encre + « HC » or
    const markP = easeOutExpo(progress(tl, 0.42, 0.9));
    const name = (project.companyName || 'Cabinet HC').trim();
    if (name && markP > 0.004) {
      const { head, tail } = splitCompanyName(name);
      let size = 36;
      setFont(ctx, 800, size, SANS);
      const w0 = ctx.measureText(head).width + (tail ? ctx.measureText(` ${tail}`).width : 0);
      if (w0 > 1100) size = Math.max(16, Math.floor((size * 1100) / w0));
      setFont(ctx, 800, size, SANS);
      const wHead = ctx.measureText(head).width;
      const wTail = tail ? ctx.measureText(` ${tail}`).width : 0;
      const startX = W / 2 - (wHead + wTail) / 2;
      const y = 453 + lerp(12, 0, markP);
      ctx.save();
      ctx.globalAlpha = lightA * markP;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pal.ink;
      ctx.fillText(head, startX, y);
      if (tail) {
        ctx.fillStyle = pal.goldLabel;
        ctx.fillText(` ${tail}`, startX + wHead, y);
      }
      ctx.restore();
    }

    // Promesse
    const promiseP = easeOutExpo(progress(tl, 0.58, 1.08));
    const promise = (project.slogan || 'La décision, prouvée par les données.').trim();
    if (promise && promiseP > 0.004) {
      const size = fitFontSize(ctx, promise, 600, SERIF, false, 58, 1180);
      setFont(ctx, 600, size, SERIF);
      ctx.save();
      ctx.globalAlpha = lightA * promiseP;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(promise, W / 2, 619 + lerp(18, 0, promiseP));
      ctx.restore();
    }

    // Invitation (italique or)
    const ctaP = easeOutExpo(progress(tl, 0.78, 1.28));
    const ctaLine = (project.ctaButtonText || 'Parlons de votre prochaine décision.').trim();
    if (ctaLine && ctaP > 0.004) {
      const size = fitFontSize(ctx, ctaLine, 600, SERIF, true, 44, 1120);
      setFont(ctx, 600, size, SERIF, true);
      ctx.save();
      ctx.globalAlpha = lightA * ctaP;
      ctx.fillStyle = pal.goldSoft;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ctaLine, W / 2, 746 + lerp(16, 0, ctaP));
      ctx.restore();
    }

    // Ville
    const cityP = easeOutExpo(progress(tl, 0.96, 1.44));
    if (film.city && cityP > 0.004) {
      setFont(ctx, 600, 22, SANS);
      ctx.save();
      ctx.globalAlpha = lightA * cityP * 0.74;
      ctx.fillStyle = pal.ink;
      ctx.textBaseline = 'middle';
      drawSpaced(ctx, film.city, W / 2, 838 + lerp(10, 0, cityP), 2.4, 'center');
      ctx.restore();
    }

    // Contacts
    const contactP = easeOutExpo(progress(tl, 1.1, 1.58));
    if (contactLine && contactP > 0.004) {
      const size = fitFontSize(ctx, contactLine, 500, SANS, false, 21, 1480);
      setFont(ctx, 500, size, SANS);
      ctx.save();
      ctx.globalAlpha = lightA * contactP * 0.66;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(contactLine, W / 2, 892 + lerp(10, 0, contactP), 1480);
      ctx.restore();
    }
    ctx.restore();
  }

  // ----- Carte encre nuit (phase sombre)
  if (m > 0.004) {
    const td = localT - half;
    const ivoryLogo =
      getExtraImage(assets, CABINET_HC_EDITORIAL_MONOGRAM_IVORY_URL) ??
      (project.logoUrl && project.logoUrl !== CABINET_HC_EDITORIAL_MONOGRAM_URL ? assets.logoImg : null);
    ctx.save();
    ctx.globalAlpha = m;

    const logoP = easeOutExpo(progress(td, 0, 0.45));
    if (logoP > 0.004) {
      ctx.save();
      ctx.globalAlpha = m * logoP;
      ctx.translate(W / 2, 409 + lerp(14, 0, logoP));
      const ls = lerp(0.95, 1, logoP);
      ctx.scale(ls, ls);
      drawMonogramImage(ctx, ivoryLogo, 0, 0, 224, 158, pal.ivory, pal.goldBright);
      ctx.restore();
    }

    const lineP = easeOutCubic(progress(td, 0.2, 0.7));
    if (lineP > 0.002) {
      const lw = 460 * lineP;
      ctx.save();
      ctx.globalAlpha = m;
      ctx.fillStyle = pal.goldSoft;
      ctx.fillRect(W / 2 - lw / 2, 602, lw, 3);
      ctx.restore();
    }

    const endP = easeOutExpo(progress(td, 0.3, 0.78));
    if (film.endTag && endP > 0.004) {
      setFont(ctx, 600, 24, MONO);
      ctx.save();
      ctx.globalAlpha = m * endP;
      ctx.fillStyle = pal.ivory;
      ctx.textBaseline = 'middle';
      drawSpaced(ctx, film.endTag.toUpperCase(), W / 2, 678 + lerp(10, 0, endP), 5, 'center');
      ctx.restore();
    }

    const tagP = easeOutExpo(progress(td, 0.46, 0.94));
    if (film.endTagline && tagP > 0.004) {
      const size = fitFontSize(ctx, film.endTagline, 600, SERIF, true, 44, 1200);
      setFont(ctx, 600, size, SERIF, true);
      ctx.save();
      ctx.globalAlpha = m * tagP;
      ctx.fillStyle = pal.goldBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(film.endTagline, W / 2, 766 + lerp(14, 0, tagP));
      ctx.restore();
    }

    const contactP = easeOutExpo(progress(td, 0.62, 1.08));
    if (contactLine && contactP > 0.004) {
      const size = fitFontSize(ctx, contactLine, 500, SANS, false, 21, 1480);
      setFont(ctx, 500, size, SANS);
      ctx.save();
      ctx.globalAlpha = m * contactP * 0.62;
      ctx.fillStyle = pal.ivory;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(contactLine, W / 2, 852 + lerp(10, 0, contactP), 1480);
      ctx.restore();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// En-tête persistant, règle de progression, sous-titres, composition de base
// ---------------------------------------------------------------------------

function drawEditorialHeader(
  ctx: CanvasRenderingContext2D,
  pal: EditorialPalette,
  film: ResolvedEditorialFilm,
  total: number
): void {
  ctx.save();
  setFont(ctx, 500, 22, SANS);
  ctx.fillStyle = withAlpha(pal.ink, 0.52);
  ctx.textBaseline = 'middle';
  drawSpaced(ctx, film.headerTag, 120, 76, 1.1, 'left');
  setFont(ctx, 500, 22, MONO);
  ctx.fillStyle = pal.goldLabel;
  ctx.textAlign = 'right';
  ctx.fillText(formatCountdown(total), 1800, 76);
  ctx.restore();
}

function drawEditorialProgress(
  ctx: CanvasRenderingContext2D,
  frame: EditorialFrame,
  time: number,
  slots: ComputedSceneSlot[],
  total: number,
  pal: EditorialPalette,
  light: boolean
): void {
  ctx.save();
  ctx.translate(frame.ox, frame.oy);
  ctx.scale(frame.k, frame.k);
  const x0 = 120;
  const x1 = 1800;
  const y = 1046;
  const safeTotal = Math.max(0.001, total);
  ctx.fillStyle = light ? withAlpha(pal.ink, 0.12) : withAlpha(pal.ivory, 0.16);
  ctx.fillRect(x0, y, x1 - x0, 2.5);
  const done = clamp(time / safeTotal, 0, 1);
  ctx.fillStyle = light ? pal.goldLabel : pal.goldBright;
  ctx.fillRect(x0, y, (x1 - x0) * done, 2.5);
  slots.forEach((s) => {
    if (s.start <= 0.001) return;
    const tx = x0 + (x1 - x0) * clamp(s.start / safeTotal, 0, 1);
    ctx.fillRect(tx - 1, y - 3, 2, 8.5);
  });
  if (done > 0.004 && done < 0.998) {
    ctx.beginPath();
    ctx.arc(x0 + (x1 - x0) * done, y + 1.25, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEditorialCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  slot: ComputedSceneSlot,
  caption: string,
  light: boolean,
  pal: EditorialPalette
): void {
  const text = caption.trim();
  if (!text) return;
  const x = Math.round(w * 0.055);
  const maxW = w * 0.63;
  let size = 24;
  let lines: string[] = [];
  for (; size >= 16; size -= 1) {
    setFont(ctx, 600, size, SANS);
    lines = wrapWords(ctx, text, maxW);
    if (lines.length <= 3) break;
  }
  if (size < 16) size = 16;
  if (lines.length > 3) {
    lines = lines.slice(0, 3);
    lines[2] = `${lines[2].replace(/[.,;:]$/, '')}…`;
  }
  const lh = size * 1.3;
  // Laisse respirer la règle de progression (y = 1046 en 1080p).
  const lastLineY = h - 64;
  const firstLineY = lastLineY - (lines.length - 1) * lh;
  const labelY = firstLineY - lh * 0.86 - 8;

  const scrim = ctx.createLinearGradient(0, h * 0.6, 0, h);
  if (light) {
    scrim.addColorStop(0, withAlpha(pal.paper, 0));
    scrim.addColorStop(0.58, withAlpha(pal.paper, 0.42));
    scrim.addColorStop(1, withAlpha(pal.paper, 0.8));
  } else {
    scrim.addColorStop(0, withAlpha(pal.night, 0));
    scrim.addColorStop(0.58, withAlpha(pal.night, 0.42));
    scrim.addColorStop(1, withAlpha(pal.night, 0.8));
  }
  ctx.save();
  ctx.fillStyle = scrim;
  ctx.fillRect(0, h * 0.6, w, h * 0.4);

  const ink = light ? withAlpha(pal.ink, 0.94) : 'rgba(255,255,255,0.97)';
  const accentInk = light ? pal.bronze : pal.goldBright;
  const ruleTop = labelY - 9;
  const ruleBottom = lastLineY + lh * 0.42;
  ctx.fillStyle = accentInk;
  ctx.fillRect(x, ruleTop, 2.5, ruleBottom - ruleTop);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  setFont(ctx, 700, 10, MONO);
  ctx.fillStyle = accentInk;
  ctx.fillText(`${slot.index} · ${slot.title.toUpperCase()}`, x + 16, labelY, maxW - 16);

  setFont(ctx, 600, size, SANS);
  ctx.fillStyle = ink;
  ctx.shadowColor = light ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;
  lines.forEach((line, i) => ctx.fillText(line, x + 16, firstLineY + i * lh, maxW - 16));
  ctx.restore();
}

function isEditorialLightFrame(slot: ComputedSceneSlot, time: number): boolean {
  if (slot.key !== 'cta') return true;
  const dur = Math.max(0.001, slot.end - slot.start);
  return time - slot.start < dur * 0.5;
}

function drawEditorialBase(
  ctx: CanvasRenderingContext2D,
  frame: EditorialFrame,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets
): void {
  const pal = resolveEditorialPalette(project);
  const film = resolveEditorialFilm(project);
  ctx.save();
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, frame.w, frame.h);

  if (slots.length === 0) {
    ctx.restore();
    return;
  }

  const slot = getActiveSlot(slots, time);
  const total = Math.max(0.01, slots[slots.length - 1].end);
  const dur = Math.max(0.001, slot.end - slot.start);
  const localT = clamp(time - slot.start, 0, dur);
  const p = clamp(localT / dur, 0, 1);

  if (slot.key === 'cta') {
    const half = dur * 0.5;
    const mixW = Math.min(0.5, dur * 0.14);
    const m = smoothstep(half - mixW, half + mixW, localT);
    ctx.fillStyle = mixHex(pal.paper, pal.night, m);
    ctx.fillRect(0, 0, frame.w, frame.h);
  }

  ctx.translate(frame.ox, frame.oy);
  ctx.scale(frame.k, frame.k);

  if (slot.key !== 'hook' && slot.key !== 'cta') {
    drawEditorialHeader(ctx, pal, film, total);
  }

  const act: ActCtx = { ctx, time, localT, dur, p, project, assets, slot, pal, film };
  switch (slot.key) {
    case 'hook':
      drawActHook(act);
      break;
    case 'tension':
      drawActTension(act);
      break;
    case 'solution':
      drawActSolution(act);
      break;
    case 'metrics':
      drawActMetrics(act);
      break;
    case 'pillars':
      drawActPillars(act);
      break;
    case 'team':
      drawActTeam(act);
      break;
    case 'cta':
      drawActCta(act);
      break;
    default:
      drawActHook(act);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Master (sans transitions) — aperçu direct, tests, secours
// ---------------------------------------------------------------------------

export function renderCabinetHcEditorialMasterFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const frame = getEditorialFrame(w, h);
  const pal = resolveEditorialPalette(project);
  drawEditorialBase(ctx, frame, time, project, slots, assets);
  if (slots.length === 0) {
    drawVignette(ctx, w, h, 0.08);
    return;
  }
  const slot = getActiveSlot(slots, time);
  const total = Math.max(0.01, slots[slots.length - 1].end);
  const light = isEditorialLightFrame(slot, time);
  drawEditorialProgress(ctx, frame, time, slots, total, pal, light);
  drawVignette(ctx, w, h, light ? 0.08 : 0.28);
  drawFilmGrain(ctx, w, h, time, light ? 0.02 : 0.042);
  if (showSubtitles && slot.key !== 'cta') {
    drawEditorialCaption(ctx, w, h, slot, slot.caption, light, pal);
  }
}

// ---------------------------------------------------------------------------
// Pipeline cinématique : transitions par couches, finition, sous-titres
// ---------------------------------------------------------------------------

type EditorialTransition = 'dissolve' | 'gold-wipe' | 'slide-up' | 'paper-dip';

const EDITORIAL_TRANSITIONS: Record<string, { kind: EditorialTransition; duration: number }> = {
  tension: { kind: 'dissolve', duration: 0.55 },
  solution: { kind: 'dissolve', duration: 0.6 },
  metrics: { kind: 'gold-wipe', duration: 0.65 },
  pillars: { kind: 'slide-up', duration: 0.6 },
  team: { kind: 'dissolve', duration: 0.55 },
  cta: { kind: 'paper-dip', duration: 0.85 },
};

interface EditorialLayer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

interface EditorialLayerPair {
  prev: EditorialLayer;
  curr: EditorialLayer;
  width: number;
  height: number;
}

const editorialLayerCache = new WeakMap<CanvasRenderingContext2D, EditorialLayerPair>();

function getEditorialLayerPair(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): EditorialLayerPair {
  const pixelW = ctx.canvas.width;
  const pixelH = ctx.canvas.height;
  const cached = editorialLayerCache.get(ctx);
  if (cached && cached.width === pixelW && cached.height === pixelH) return cached;
  const makeLayer = (): EditorialLayer => {
    const canvas = document.createElement('canvas');
    canvas.width = pixelW;
    canvas.height = pixelH;
    const layerCtx = canvas.getContext('2d');
    if (!layerCtx) throw new Error('Contexte Canvas 2D indisponible pour la transition.');
    return { canvas, ctx: layerCtx };
  };
  const pair: EditorialLayerPair = {
    prev: makeLayer(),
    curr: makeLayer(),
    width: pixelW,
    height: pixelH,
  };
  editorialLayerCache.set(ctx, pair);
  return pair;
}

function paintEditorialLayer(
  layer: EditorialLayer,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets
): void {
  const { ctx, canvas } = layer;
  const dpr = canvas.width / w;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawEditorialBase(ctx, getEditorialFrame(w, h), time, project, slots, assets);
  const slot = getActiveSlot(slots, time);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderCanvasOverlays(ctx, w, h, time, project, slot, assets);
  renderVideoEffects(ctx, w, h, time, project, undefined, slot);
}

function drawEditorialLayer(
  ctx: CanvasRenderingContext2D,
  layer: EditorialLayer,
  w: number,
  h: number,
  offsetY: number,
  alpha: number,
  scale = 1
): void {
  if (alpha <= 0.002) return;
  const dw = w * scale;
  const dh = h * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(
    layer.canvas,
    0,
    0,
    layer.canvas.width,
    layer.canvas.height,
    (w - dw) / 2,
    (h - dh) / 2 + offsetY,
    dw,
    dh
  );
  ctx.restore();
}

function compositeEditorialTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: EditorialTransition,
  rawT: number,
  duration: number,
  pal: EditorialPalette,
  prev: EditorialLayer,
  curr: EditorialLayer,
  backdrop: string
): void {
  const raw = clamp(rawT / Math.max(0.001, duration), 0, 1);

  if (kind === 'paper-dip') {
    // Battement papier : l'acte sortant s'efface vers le papier, la carte ivoire se pose.
    const out = easeInOutCubic(clamp(raw / 0.46, 0, 1));
    const inn = easeInOutCubic(clamp((raw - 0.34) / 0.66, 0, 1));
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);
    drawEditorialLayer(ctx, prev, w, h, 0, 1 - out);
    drawEditorialLayer(ctx, curr, w, h, 0, inn, 1 + 0.01 * (1 - inn));
    return;
  }

  if (kind === 'dissolve') {
    const q = easeInOutCubic(raw);
    drawEditorialLayer(ctx, prev, w, h, 0, 1);
    drawEditorialLayer(ctx, curr, w, h, 0, q, 1 + 0.008 * (1 - q));
    return;
  }

  if (kind === 'gold-wipe') {
    const q = easeInOutCubic(raw);
    const edge = w * (0.03 + 0.94 * q);
    drawEditorialLayer(ctx, prev, w, h, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, edge, h);
    ctx.clip();
    drawEditorialLayer(ctx, curr, w, h, 0, 1);
    ctx.restore();

    // Traînée dorée + filet d'or qui balaie l'écran de gauche à droite.
    const trail = ctx.createLinearGradient(edge - w * 0.14, 0, edge, 0);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(1, withAlpha(pal.goldBright, 0.13));
    ctx.save();
    ctx.fillStyle = trail;
    ctx.fillRect(edge - w * 0.14, 0, w * 0.14, h);
    const glow = ctx.createLinearGradient(edge - w * 0.05, 0, edge + w * 0.05, 0);
    glow.addColorStop(0, 'rgba(0,0,0,0)');
    glow.addColorStop(0.5, withAlpha(pal.goldBright, 0.24));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(edge - w * 0.05, 0, w * 0.1, h);
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(edge - 1.6, 0, 3.2, h);
    ctx.restore();
    return;
  }

  // slide-up : l'acte sortant s'efface en montant, le nouveau se pose en douceur.
  const q = easeInOutCubic(raw);
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, w, h);
  drawEditorialLayer(ctx, prev, w, h, -h * 0.03 * q, 1 - q);
  drawEditorialLayer(ctx, curr, w, h, h * 0.07 * (1 - q), q);
}

export function renderCabinetHcEditorialCinematicFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const frame = getEditorialFrame(w, h);
  const pal = resolveEditorialPalette(project);
  if (slots.length === 0) {
    renderCabinetHcEditorialMasterFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
    return;
  }
  const activeSlot = getActiveSlot(slots, time);
  const localT = Math.max(0, time - activeSlot.start);
  const total = Math.max(0.01, slots[slots.length - 1].end);
  const light = isEditorialLightFrame(activeSlot, time);
  const sceneIndex = Number.parseInt(activeSlot.index, 10);
  const transition = EDITORIAL_TRANSITIONS[activeSlot.key];
  const inTransition =
    Boolean(transition) &&
    Number.isFinite(sceneIndex) &&
    sceneIndex > 1 &&
    localT < (transition?.duration ?? 0);

  if (inTransition && transition) {
    const prevSlot = slots[sceneIndex - 2] ?? slots[0];
    const prevTime = Math.max(prevSlot.start, prevSlot.end - 0.001);
    const pair = getEditorialLayerPair(ctx, w, h);
    paintEditorialLayer(pair.prev, w, h, prevTime, project, slots, assets);
    paintEditorialLayer(pair.curr, w, h, time, project, slots, assets);
    compositeEditorialTransition(
      ctx,
      w,
      h,
      transition.kind,
      localT,
      transition.duration,
      pal,
      pair.prev,
      pair.curr,
      light ? pal.paper : pal.night
    );
  } else {
    drawEditorialBase(ctx, frame, time, project, slots, assets);
    ctx.save();
    renderCanvasOverlays(ctx, w, h, time, project, activeSlot, assets);
    renderVideoEffects(ctx, w, h, time, project, undefined, activeSlot);
    ctx.restore();
  }

  drawEditorialProgress(ctx, frame, time, slots, total, pal, light);
  drawVignette(ctx, w, h, light ? 0.08 : 0.28);
  drawFilmGrain(ctx, w, h, time, light ? 0.02 : 0.042);

  if (showSubtitles && !inTransition && activeSlot.key !== 'cta') {
    drawEditorialCaption(ctx, w, h, activeSlot, activeSlot.caption, light, pal);
  }
}
