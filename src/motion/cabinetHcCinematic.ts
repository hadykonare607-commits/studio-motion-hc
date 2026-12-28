import {
  getActiveSlot,
  getBodyFont,
  StudioAssets,
} from '@/src/motion/canvasPrimitives';
import {
  drawFilmGrain,
  drawVignette,
  withAlpha,
} from '@/src/motion/cinematic';
import { clamp, easeInOutCubic, easeOutExpo } from '@/src/motion/easing';
import {
  renderCanvasOverlays,
  renderVideoEffects,
} from '@/src/motion/renderOverlaysAndEffects';
import { renderCabinetHcMasterFrame } from '@/src/motion/renderCabinetHcMaster';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

type CinematicTransition =
  | 'dissolve'
  | 'accent-wipe'
  | 'soft-wipe'
  | 'push-up'
  | 'zoom-flash'
  | 'iris';

const SCENE_TRANSITIONS: Record<string, CinematicTransition> = {
  tension: 'accent-wipe',
  solution: 'push-up',
  metrics: 'zoom-flash',
  pillars: 'accent-wipe',
  team: 'zoom-flash',
  cta: 'iris',
};

const SCENE_TRANSITION_DURATION = 0.62;

interface PhaseBoundary {
  /** Fraction of the scene at which the renderer swaps to its next phase. */
  at: number;
  kind: CinematicTransition;
  duration: number;
}

// The template tells each scene in two or three hard-cut phases. Blending those
// boundaries is what removes the last "slideshow" cuts from the film.
const PHASE_BOUNDARIES: Record<string, PhaseBoundary[]> = {
  hook: [
    { at: 0.36, kind: 'dissolve', duration: 0.4 },
    { at: 0.66, kind: 'dissolve', duration: 0.4 },
  ],
  tension: [
    { at: 0.35, kind: 'soft-wipe', duration: 0.36 },
    { at: 0.68, kind: 'zoom-flash', duration: 0.38 },
  ],
  solution: [
    { at: 0.3, kind: 'dissolve', duration: 0.36 },
    { at: 0.56, kind: 'soft-wipe', duration: 0.38 },
  ],
  metrics: [{ at: 0.28, kind: 'zoom-flash', duration: 0.4 }],
  pillars: [{ at: 0.34, kind: 'soft-wipe', duration: 0.4 }],
  team: [{ at: 0.42, kind: 'zoom-flash', duration: 0.4 }],
  cta: [{ at: 0.38, kind: 'iris', duration: 0.44 }],
};

interface SceneLayer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

interface LayerPair {
  prev: SceneLayer;
  curr: SceneLayer;
  width: number;
  height: number;
}

const layerCache = new WeakMap<CanvasRenderingContext2D, LayerPair>();

function getLayerPair(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): LayerPair {
  const pixelW = ctx.canvas.width;
  const pixelH = ctx.canvas.height;
  const cached = layerCache.get(ctx);
  if (cached && cached.width === pixelW && cached.height === pixelH) return cached;

  const makeLayer = (): SceneLayer => {
    const canvas = document.createElement('canvas');
    canvas.width = pixelW;
    canvas.height = pixelH;
    const layerCtx = canvas.getContext('2d');
    if (!layerCtx) throw new Error('Contexte Canvas 2D indisponible pour la transition.');
    return { canvas, ctx: layerCtx };
  };

  const pair: LayerPair = {
    prev: makeLayer(),
    curr: makeLayer(),
    width: pixelW,
    height: pixelH,
  };
  layerCache.set(ctx, pair);
  return pair;
}

function paintSceneLayer(
  layer: SceneLayer,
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

  renderCabinetHcMasterFrame(ctx, w, h, time, project, slots, assets, false);

  const slot = getActiveSlot(slots, time);
  renderCanvasOverlays(ctx, w, h, time, project, slot, assets);
  renderVideoEffects(ctx, w, h, time, project, undefined, slot);
}

function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: SceneLayer,
  w: number,
  h: number,
  x: number,
  y: number,
  scale = 1,
  alpha = 1,
  blur = 0
): void {
  if (alpha <= 0.002) return;
  const dw = w * scale;
  const dh = h * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (blur > 0.15) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  ctx.drawImage(
    layer.canvas,
    0,
    0,
    layer.canvas.width,
    layer.canvas.height,
    x + (w - dw) / 2,
    y + (h - dh) / 2,
    dw,
    dh
  );
  ctx.restore();
}

function sceneFraction(slot: ComputedSceneSlot, time: number): number {
  const dur = Math.max(0.001, slot.end - slot.start);
  return clamp((time - slot.start) / dur, 0, 1);
}

/** Matches the flat background each phase paints behind its content. */
function isLightFrame(slot: ComputedSceneSlot, time: number): boolean {
  const p = sceneFraction(slot, time);
  switch (slot.key) {
    case 'tension':
      return p < 0.68;
    case 'solution':
      return p < 0.3 || p >= 0.56;
    case 'metrics':
      return p < 0.28;
    case 'pillars':
      return p >= 0.34;
    case 'team':
      return p >= 0.42;
    case 'cta':
      return p < 0.38;
    default:
      return false;
  }
}

function drawSeam(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  x: number,
  accent: string,
  strength: number
): void {
  if (strength <= 0.01) return;
  ctx.save();
  const glow = ctx.createLinearGradient(x - w * 0.1, 0, x + w * 0.1, 0);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(0.5, withAlpha(accent, 0.34 * strength));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - w * 0.1, 0, w * 0.2, h);

  ctx.fillStyle = `rgba(255,244,222,${(0.95 * strength).toFixed(3)})`;
  ctx.fillRect(x - 1.4, 0, 2.8, h);
  ctx.fillStyle = withAlpha(accent, 0.55 * strength);
  ctx.fillRect(x + 3, 0, 1.2, h);
  ctx.restore();
}

function compositeTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: CinematicTransition,
  localT: number,
  duration: number,
  accent: string,
  backdrop: string,
  prev: SceneLayer,
  curr: SceneLayer
): void {
  const raw = clamp(localT / duration, 0, 1);

  if (kind === 'dissolve') {
    const q = easeOutExpo(raw);
    drawLayer(ctx, prev, w, h, 0, 0, 1, 1);
    drawLayer(ctx, curr, w, h, 0, 0, 1 + 0.012 * (1 - q), q);
    // Slow gold sheen travelling across the cut.
    const sheenX = lerp(-w * 0.25, w * 1.15, easeInOutCubic(raw));
    const sheen = ctx.createLinearGradient(sheenX - w * 0.16, 0, sheenX + w * 0.16, 0);
    const strength = Math.sin(Math.PI * raw) * 0.12;
    sheen.addColorStop(0, 'rgba(0,0,0,0)');
    sheen.addColorStop(0.5, withAlpha(accent, strength));
    sheen.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    return;
  }

  if (kind === 'accent-wipe') {
    const q = easeInOutCubic(raw);
    const edge = w * q;
    drawLayer(ctx, prev, w, h, 0, 0, 1, 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, edge, h);
    ctx.clip();
    drawLayer(ctx, curr, w, h, 0, 0, 1, 1);
    ctx.restore();

    const trail = ctx.createLinearGradient(edge - w * 0.2, 0, edge, 0);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(0.62, withAlpha(accent, 0.18));
    trail.addColorStop(1, withAlpha(accent, 0.42));
    ctx.save();
    ctx.fillStyle = trail;
    ctx.fillRect(edge - w * 0.2, 0, w * 0.2, h);

    const core = ctx.createLinearGradient(edge - 10, 0, edge + 10, 0);
    core.addColorStop(0, 'rgba(255,255,255,0)');
    core.addColorStop(0.5, 'rgba(255,248,232,0.95)');
    core.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = core;
    ctx.fillRect(edge - 10, 0, 20, h);

    ctx.fillStyle = withAlpha(accent, 0.72);
    ctx.fillRect(edge + 9, 0, 2, h);
    ctx.restore();
    return;
  }

  if (kind === 'soft-wipe') {
    const q = easeInOutCubic(raw);
    const edge = w * (0.12 + 0.76 * q);
    drawLayer(ctx, prev, w, h, 0, 0, 1, 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, edge, h);
    ctx.clip();
    drawLayer(ctx, curr, w, h, 0, 0, 1, 1);
    ctx.restore();

    const trail = ctx.createLinearGradient(edge - w * 0.16, 0, edge, 0);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(1, withAlpha(accent, 0.22));
    ctx.save();
    ctx.fillStyle = trail;
    ctx.fillRect(edge - w * 0.16, 0, w * 0.16, h);
    ctx.fillStyle = 'rgba(255,248,232,0.85)';
    ctx.fillRect(edge - 1.2, 0, 2.4, h);
    ctx.restore();
    return;
  }

  if (kind === 'push-up') {
    const q = easeInOutCubic(raw);
    const speed = Math.sin(Math.PI * raw);
    const blur = 6 * speed;
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, 0, -h * 0.38 * q, 1, 1, blur * 0.35);
    drawLayer(ctx, curr, w, h, 0, h * (1 - q), 1, 1, blur);
    const seamY = h * (1 - q);
    const glow = ctx.createLinearGradient(0, seamY - h * 0.06, 0, seamY + h * 0.06);
    glow.addColorStop(0, 'rgba(0,0,0,0)');
    glow.addColorStop(0.5, withAlpha(accent, 0.28 * speed));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.fillStyle = glow;
    ctx.fillRect(0, seamY - h * 0.06, w, h * 0.12);
    ctx.fillStyle = `rgba(255,240,214,${(0.85 * speed).toFixed(3)})`;
    ctx.fillRect(0, seamY - 1.2, w, 2.4);
    ctx.restore();
    return;
  }

  if (kind === 'zoom-flash') {
    // Snap the incoming scene in faster: a long double exposure reads as a mistake.
    const q = easeOutExpo(clamp(raw * 1.55, 0, 1));
    const flash = clamp(1 - localT / 0.2, 0, 1);
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, 0, 0, 1 + 0.07 * easeInOutCubic(raw), 1 - q * 0.9);
    drawLayer(ctx, curr, w, h, 0, 0, 1.09 - 0.09 * q, q);
    if (flash > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255,222,160,${(flash * 0.4).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    return;
  }

  // Iris reveal, centered on the final call to action.
  const q = easeInOutCubic(raw);
  const cx = w * 0.5;
  const cy = h * 0.46;
  const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 32;
  const radius = maxR * q;
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, w, h);
  drawLayer(ctx, prev, w, h, 0, 0, 1, 1);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  drawLayer(ctx, curr, w, h, 0, 0, 1, 1);
  ctx.restore();
  if (radius > 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,244,222,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(accent, 0.5);
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function wrapCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  font: string,
  size: number
): string[] {
  ctx.font = `600 ${Math.round(size)}px ${font}`;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxW) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });
  if (current) lines.push(current);
  return lines;
}

function fitCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  font: string
): { size: number; lines: string[] } {
  for (let size = 24; size >= 16; size -= 1) {
    const lines = wrapCaption(ctx, text, maxW, font, size);
    if (lines.length <= 3) return { size, lines };
  }
  const lines = wrapCaption(ctx, text, maxW, font, 16);
  if (lines.length > 3) {
    const kept = lines.slice(0, 3);
    kept[2] = `${kept[2].replace(/[.,;:]$/, '')}…`;
    return { size: 16, lines: kept };
  }
  return { size: 16, lines };
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  slot: ComputedSceneSlot,
  caption: string,
  font: string,
  light: boolean,
  accent: string
): void {
  const text = caption.trim();
  if (!text) return;

  const x = Math.round(w * 0.055);
  const maxW = w * 0.63;
  const fit = fitCaption(ctx, text, maxW, font);
  const lh = fit.size * 1.3;
  const lastLineY = h - 48;
  const firstLineY = lastLineY - (fit.lines.length - 1) * lh;
  const labelY = firstLineY - lh * 0.86 - 10;

  const scrim = ctx.createLinearGradient(0, h * 0.6, 0, h);
  if (light) {
    // Ivoire atelier #f6f4ef
    scrim.addColorStop(0, 'rgba(246,244,239,0)');
    scrim.addColorStop(0.58, 'rgba(246,244,239,0.32)');
    scrim.addColorStop(1, 'rgba(246,244,239,0.66)');
  } else {
    // Encre nuit #080c14
    scrim.addColorStop(0, 'rgba(8,12,20,0)');
    scrim.addColorStop(0.58, 'rgba(8,12,20,0.36)');
    scrim.addColorStop(1, 'rgba(8,12,20,0.68)');
  }
  ctx.save();
  ctx.fillStyle = scrim;
  ctx.fillRect(0, h * 0.6, w, h * 0.4);

  const ink = light ? 'rgba(11,15,23,0.94)' : 'rgba(255,255,255,0.97)';
  // Bronze foncé lisible sur ivoire (dérivé de l'or), or sur fond sombre.
  const accentInk = light ? '#7a5a18' : withAlpha(accent, 0.92);
  const ruleTop = labelY - 11;
  const ruleBottom = lastLineY + lh * 0.42;

  ctx.fillStyle = accentInk;
  ctx.fillRect(x, ruleTop, 2.5, ruleBottom - ruleTop);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 10px "JetBrains Mono", monospace`;
  ctx.fillStyle = accentInk;
  const label = `${slot.index} · ${slot.title.toUpperCase()}`;
  ctx.fillText(label, x + 16, labelY, maxW - 16);

  ctx.font = `600 ${Math.round(fit.size)}px ${font}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.shadowColor = light ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;
  fit.lines.forEach((line, index) => {
    ctx.fillText(line, x + 16, firstLineY + index * lh, maxW - 16);
  });
  ctx.restore();
}

function drawProgress(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  total: number,
  accent: string,
  light: boolean
): void {
  const barY = h - Math.max(2, h * 0.004);
  const barH = Math.max(2, h * 0.004);
  ctx.save();
  ctx.fillStyle = light ? 'rgba(11,15,23,0.1)' : 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, barY, w, barH);

  const done = clamp(time / Math.max(0.001, total), 0, 1);
  ctx.fillStyle = withAlpha(accent, light ? 0.8 : 0.92);
  ctx.fillRect(0, barY, w * done, barH);

  if (done > 0.002 && done < 0.998) {
    ctx.fillStyle = light ? '#7a5a18' : '#ffe9b8';
    ctx.beginPath();
    ctx.arc(w * done, barY + barH / 2, barH * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderCabinetHcCinematicFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const activeSlot = getActiveSlot(slots, time);
  const localT = Math.max(0, time - activeSlot.start);
  const dur = Math.max(0.001, activeSlot.end - activeSlot.start);
  const p = sceneFraction(activeSlot, time);
  const light = isLightFrame(activeSlot, time);
  const accent = project.accentColor || '#c5a059';
  const body = getBodyFont(project.fontPairing);
  const total = Math.max(1, slots[slots.length - 1]?.end ?? 1);

  const sceneTransition = SCENE_TRANSITIONS[activeSlot.key];
  const sceneIndex = Number.parseInt(activeSlot.index, 10);
  const inSceneTransition =
    Boolean(sceneTransition) &&
    Number.isFinite(sceneIndex) &&
    sceneIndex > 1 &&
    localT < SCENE_TRANSITION_DURATION;

  const phaseBoundary = PHASE_BOUNDARIES[activeSlot.key]?.find((boundary) => {
    const t = activeSlot.start + boundary.at * dur;
    return time >= t && time < t + boundary.duration;
  });

  const renderFlat = () => {
    renderCabinetHcMasterFrame(ctx, w, h, time, project, slots, assets, false);
    renderCanvasOverlays(ctx, w, h, time, project, activeSlot, assets);
    renderVideoEffects(ctx, w, h, time, project, undefined, activeSlot);
  };

  if (inSceneTransition && sceneTransition) {
    const prevSlot = slots[sceneIndex - 2] ?? slots[0];
    const prevTime = Math.max(prevSlot.start, prevSlot.end - 0.001);
    const pair = getLayerPair(ctx, w, h);
    const backdrop = isLightFrame(activeSlot, time)
      ? project.surfaceColor || '#f6f4ef'
      : project.bgColor || '#0b0f17';

    paintSceneLayer(pair.prev, w, h, prevTime, project, slots, assets);
    paintSceneLayer(pair.curr, w, h, time, project, slots, assets);
    compositeTransition(
      ctx,
      w,
      h,
      sceneTransition,
      localT,
      SCENE_TRANSITION_DURATION,
      accent,
      backdrop,
      pair.prev,
      pair.curr
    );
  } else if (phaseBoundary) {
    const boundaryTime = activeSlot.start + phaseBoundary.at * dur;
    const prevTime = Math.max(activeSlot.start, boundaryTime - 0.001);
    const pair = getLayerPair(ctx, w, h);
    const backdrop = isLightFrame(activeSlot, time)
      ? project.surfaceColor || '#f6f4ef'
      : project.bgColor || '#0b0f17';

    paintSceneLayer(pair.prev, w, h, prevTime, project, slots, assets);
    paintSceneLayer(pair.curr, w, h, time, project, slots, assets);
    compositeTransition(
      ctx,
      w,
      h,
      phaseBoundary.kind,
      time - boundaryTime,
      phaseBoundary.duration,
      accent,
      backdrop,
      pair.prev,
      pair.curr
    );
  } else {
    renderFlat();
  }

  drawVignette(ctx, w, h, light ? 0.14 : 0.32);
  drawFilmGrain(ctx, w, h, time, light ? 0.022 : 0.044);

  const hideOnFinale = activeSlot.key === 'cta' && p >= 0.38;
  const toneShift =
    phaseBoundary &&
    isLightFrame(activeSlot, activeSlot.start + phaseBoundary.at * dur - 0.001) !== light;
  const hideCaptionForTransition = inSceneTransition || Boolean(toneShift);

  if (showSubtitles && !hideOnFinale && !hideCaptionForTransition) {
    drawCaption(ctx, w, h, activeSlot, activeSlot.caption, body, light, accent);
  }
  if (!hideOnFinale) {
    drawProgress(ctx, w, h, time, total, accent, light);
  }
}
