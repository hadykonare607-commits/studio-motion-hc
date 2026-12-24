import { clamp } from '@/src/motion/easing';

export type BackdropTone = 'dark' | 'blue' | 'light';

const grainCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern>();
let grainTile: HTMLCanvasElement | null = null;

function getGrainTile(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = Math.random() < 0.5 ? 255 : 0;
  }
  ctx.putImageData(img, 0, 0);
  grainTile = canvas;
  return canvas;
}

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
  }
  return hex;
}

export function drawVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strength = 0.42
): void {
  const g = ctx.createRadialGradient(
    w * 0.5,
    h * 0.46,
    Math.min(w, h) * 0.28,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.78
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.72, `rgba(0,0,0,${strength * 0.22})`);
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  opacity = 0.055
): void {
  let pattern = grainCache.get(ctx);
  if (!pattern) {
    pattern = ctx.createPattern(getGrainTile(), 'repeat') ?? undefined;
    if (pattern) grainCache.set(ctx, pattern);
  }
  if (!pattern) return;
  const frame = Math.floor(time * 24);
  const ox = (frame * 37) % 256;
  const oy = (frame * 61) % 256;
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = opacity;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w + 256, h + 256);
  ctx.restore();
}

export function drawCinematicFinish(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): void {
  drawVignette(ctx, w, h, 0.46);
  drawFilmGrain(ctx, w, h, time, 0.06);
}

export interface BackdropOptions {
  tone: BackdropTone;
  accent: string;
  glow: string;
  base?: string;
  seed?: number;
}

export function drawCinematicBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  options: BackdropOptions
): void {
  const { tone, accent, glow, seed = 0 } = options;
  const t = time + seed * 7.3;
  const diag = Math.max(w, h);

  ctx.save();
  ctx.fillStyle = tone === 'light' ? '#e9eef6' : '#05070d';
  ctx.fillRect(0, 0, w, h);

  if (tone === 'light') {
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#f3f6fa');
    base.addColorStop(0.5, '#e8eef7');
    base.addColorStop(1, '#dde7f3');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const halo = ctx.createRadialGradient(w * 0.18, h * 0.12, 10, w * 0.18, h * 0.12, diag * 0.7);
    halo.addColorStop(0, 'rgba(255,255,255,0.95)');
    halo.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    const cool = ctx.createRadialGradient(
      w * (0.82 + Math.sin(t * 0.18) * 0.03),
      h * (0.82 + Math.cos(t * 0.15) * 0.04),
      10,
      w * 0.82,
      h * 0.82,
      diag * 0.62
    );
    cool.addColorStop(0, withAlpha(glow, 0.24));
    cool.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cool;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(15,23,42,0.045)';
    ctx.lineWidth = 1;
    const step = Math.max(36, Math.round(w / 26));
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Slow, oversized glass halo for depth.
    const ringR = diag * 0.42;
    const ring = ctx.createRadialGradient(w * 0.68, h * 0.3, ringR * 0.55, w * 0.68, h * 0.3, ringR);
    ring.addColorStop(0, 'rgba(255,255,255,0)');
    ring.addColorStop(0.83, withAlpha(accent, 0.055));
    ring.addColorStop(0.95, 'rgba(255,255,255,0.16)');
    ring.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.3, ringR, 0, Math.PI * 2);
    ctx.fill();
  } else if (tone === 'blue') {
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#1a49df');
    base.addColorStop(0.46, '#123fd0');
    base.addColorStop(1, '#0a2aa2');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const halo = ctx.createRadialGradient(w * 0.16, h * 0.06, 10, w * 0.16, h * 0.06, diag * 0.7);
    halo.addColorStop(0, 'rgba(160,196,255,0.55)');
    halo.addColorStop(0.4, 'rgba(96,165,250,0.16)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    const shade = ctx.createRadialGradient(w * 0.95, h * 0.96, 10, w * 0.95, h * 0.96, diag * 0.75);
    shade.addColorStop(0, 'rgba(3,10,40,0.42)');
    shade.addColorStop(1, 'rgba(3,10,40,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.055)';
    ctx.lineWidth = Math.max(1, w * 0.0012);
    [0.34, 0.62, 0.96].forEach((ratio, i) => {
      ctx.beginPath();
      ctx.arc(
        w * (0.78 + Math.sin(t * 0.16 + i) * 0.03),
        h * (0.22 + Math.cos(t * 0.13 + i * 1.7) * 0.05),
        diag * ratio * 0.5,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    });
    ctx.restore();

    // Moving light beam.
    const beamX = ((t * 0.06) % 1.35) - 0.18;
    const beam = ctx.createLinearGradient(w * beamX, 0, w * (beamX + 0.28), h);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(0.5, 'rgba(255,255,255,0.07)');
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);
  } else {
    const base = ctx.createLinearGradient(0, 0, w * 0.8, h);
    base.addColorStop(0, '#080c15');
    base.addColorStop(0.5, '#0a1120');
    base.addColorStop(1, options.base ?? '#05070d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const g1x = w * (0.18 + Math.sin(t * 0.17) * 0.04);
    const g1y = h * (0.26 + Math.cos(t * 0.13) * 0.05);
    const g1 = ctx.createRadialGradient(g1x, g1y, 10, g1x, g1y, diag * 0.6);
    g1.addColorStop(0, withAlpha(accent, 0.34));
    g1.addColorStop(0.5, withAlpha(accent, 0.1));
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2x = w * (0.86 + Math.cos(t * 0.11) * 0.04);
    const g2y = h * (0.74 + Math.sin(t * 0.16) * 0.04);
    const g2 = ctx.createRadialGradient(g2x, g2y, 10, g2x, g2y, diag * 0.55);
    g2.addColorStop(0, withAlpha(glow, 0.22));
    g2.addColorStop(0.55, withAlpha(glow, 0.06));
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Fine dot grid.
    const gap = Math.max(28, Math.round(w / 30));
    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    for (let x = gap; x < w; x += gap) {
      for (let y = gap; y < h; y += gap) {
        ctx.fillRect(x, y, 1.4, 1.4);
      }
    }

    // Large translucent glass disc, upper right.
    const cx = w * (0.79 + Math.sin(t * 0.12) * 0.015);
    const cy = h * (0.24 + Math.cos(t * 0.14) * 0.02);
    const R = diag * 0.36;
    const disc = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.32, R * 0.1, cx, cy, R);
    disc.addColorStop(0, 'rgba(255,255,255,0.18)');
    disc.addColorStop(0.4, withAlpha(glow, 0.12));
    disc.addColorStop(0.82, 'rgba(10,18,40,0.18)');
    disc.addColorStop(1, 'rgba(255,255,255,0.02)');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = Math.max(1.2, w * 0.0015);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.94, Math.PI * 1.05, Math.PI * 1.62);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(accent, 0.28);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.7, Math.PI * 1.2, Math.PI * 1.48);
    ctx.stroke();

    // Ground haze.
    const haze = ctx.createLinearGradient(0, h * 0.55, 0, h);
    haze.addColorStop(0, 'rgba(22,69,216,0)');
    haze.addColorStop(1, withAlpha(accent, 0.09));
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
  }

  ctx.restore();
}

export function drawLightSweep(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progressValue: number,
  opacity = 0.5
): void {
  if (progressValue <= 0 || progressValue >= 1) return;
  const x = -w * 0.4 + progressValue * w * 1.8;
  const g = ctx.createLinearGradient(x - w * 0.18, 0, x + w * 0.18, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,255,255,${clamp(opacity, 0, 1)})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
