import { getActiveSlot, StudioAssets } from '@/src/motion/canvasPrimitives';
import { drawCinematicFinish, withAlpha } from '@/src/motion/cinematic';
import { clamp, easeInOutCubic, easeOutExpo } from '@/src/motion/easing';
import {
  renderCanvasOverlays,
  renderVideoEffects,
} from '@/src/motion/renderOverlaysAndEffects';
import { renderTroiscoupsFrame } from '@/src/motion/renderTroiscoupsTemplate';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

type CinematicTransition = 'fade' | 'whip-left' | 'push-up' | 'zoom-flash' | 'wipe' | 'iris';

const DEFAULT_TRANSITIONS: Record<string, CinematicTransition> = {
  tension: 'whip-left',
  solution: 'zoom-flash',
  metrics: 'wipe',
  pillars: 'push-up',
  team: 'zoom-flash',
  cta: 'iris',
};

const TRANSITION_DURATION = 0.52;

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
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const { ctx, canvas } = layer;
  const dpr = canvas.width / w;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  renderTroiscoupsFrame(ctx, w, h, time, project, slots, assets, showSubtitles);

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

function pickTransition(
  activeSlot: ComputedSceneSlot,
  project: StudioProject
): CinematicTransition | null {
  const sceneIndex = Number.parseInt(activeSlot.index, 10);
  if (!Number.isFinite(sceneIndex) || sceneIndex <= 1) return null;

  const configured = project.sceneEffects?.[activeSlot.uid]?.transition;
  if (configured && configured !== 'cut') {
    switch (configured) {
      case 'fade':
        return 'fade';
      case 'zoom-in':
        return 'zoom-flash';
      case 'slide-left':
        return 'whip-left';
      case 'wipe':
        return 'wipe';
      default:
        return null;
    }
  }

  return DEFAULT_TRANSITIONS[activeSlot.key] ?? 'zoom-flash';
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
  const glow = ctx.createLinearGradient(x - w * 0.09, 0, x + w * 0.09, 0);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(0.5, withAlpha(accent, 0.3 * strength));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - w * 0.09, 0, w * 0.18, h);

  ctx.fillStyle = `rgba(255,255,255,${(0.9 * strength).toFixed(3)})`;
  ctx.fillRect(x - 1.2, 0, 2.4, h);
  ctx.restore();
}

function compositeTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: CinematicTransition,
  localT: number,
  accent: string,
  prev: SceneLayer,
  curr: SceneLayer
): void {
  const raw = clamp(localT / TRANSITION_DURATION, 0, 1);

  if (kind === 'fade') {
    const q = easeOutExpo(raw);
    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, 0, 0, 1, 1 - q * 0.85);
    drawLayer(ctx, curr, w, h, 0, 0, 1, q);
    return;
  }

  if (kind === 'whip-left') {
    const q = easeInOutCubic(raw);
    const speed = Math.sin(Math.PI * raw);
    const blur = 8 * speed;
    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, -w * 0.52 * q, 0, 1, 1, blur * 0.3);
    drawLayer(ctx, curr, w, h, w * (1 - q), 0, 1, 1, blur);
    drawSeam(ctx, w, h, w * (1 - q), accent, speed);
    return;
  }

  if (kind === 'push-up') {
    const q = easeInOutCubic(raw);
    const speed = Math.sin(Math.PI * raw);
    const blur = 9 * speed;
    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, 0, -h * 0.32 * q, 1, 1, blur * 0.45);
    drawLayer(ctx, curr, w, h, 0, h * (1 - q), 1, 1, blur);
    drawSeam(ctx, w, h, 0, accent, 0);
    return;
  }

  if (kind === 'zoom-flash') {
    const q = easeOutExpo(raw);
    const flash = clamp(1 - localT / 0.16, 0, 1);
    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, w, h);
    drawLayer(ctx, prev, w, h, 0, 0, 1 + 0.09 * easeInOutCubic(raw), 1 - q * 0.9);
    drawLayer(ctx, curr, w, h, 0, 0, 1.12 - 0.12 * q, q);
    if (flash > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255,255,255,${(flash * 0.68).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    return;
  }

  if (kind === 'wipe') {
    const q = easeInOutCubic(raw);
    drawLayer(ctx, prev, w, h, 0, 0, 1, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w * q, h);
    ctx.clip();
    drawLayer(ctx, curr, w, h, 0, 0, 1, 1);
    ctx.restore();

    const edge = w * q;
    ctx.save();
    const trail = ctx.createLinearGradient(edge - w * 0.12, 0, edge, 0);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(1, withAlpha(accent, 0.32));
    ctx.fillStyle = trail;
    ctx.fillRect(edge - w * 0.12, 0, w * 0.12, h);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(edge - 1.5, 0, 3, h);
    ctx.restore();
    return;
  }

  // Iris reveal, centered on the CTA block.
  const q = easeInOutCubic(raw);
  const cx = w * 0.64;
  const cy = h * 0.48;
  const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 24;
  const radius = maxR * q;
  drawLayer(ctx, prev, w, h, 0, 0, 1, 1);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  drawLayer(ctx, curr, w, h, 0, 0, 1, 1);
  ctx.restore();
  if (radius > 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(accent, 0.45);
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function renderTroiscoupsCinematicFrame(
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
  const transition = pickTransition(activeSlot, project);

  if (!transition || localT >= TRANSITION_DURATION) {
    renderTroiscoupsFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
    renderCanvasOverlays(ctx, w, h, time, project, activeSlot, assets);
    renderVideoEffects(ctx, w, h, time, project, undefined, activeSlot);
    drawCinematicFinish(ctx, w, h, time);
    return;
  }

  const sceneIndex = Number.parseInt(activeSlot.index, 10);
  const prevSlot = slots[sceneIndex - 2] ?? slots[0];
  const prevTime = Math.max(prevSlot.start, prevSlot.end - 0.001);
  const pair = getLayerPair(ctx, w, h);

  paintSceneLayer(pair.prev, w, h, prevTime, project, slots, assets, false);
  // Captions stay off during the transition: two captions overlapping mid-wipe reads as a bug.
  paintSceneLayer(pair.curr, w, h, time, project, slots, assets, false);

  const accent = project.accentColor || '#60a5fa';
  compositeTransition(ctx, w, h, transition, localT, accent, pair.prev, pair.curr);
  drawCinematicFinish(ctx, w, h, time);
}
