import {
  drawBackgroundMediaLayer,
  drawBokehOrbs,
  drawStandardSceneBody,
  drawSubtitlesBar,
  getActiveSlot,
  StudioAssets,
} from '@/src/motion/canvasPrimitives';
import {
  clamp,
  easeInOutCubic,
  easeOutExpo,
  lerpColor,
  progress,
} from '@/src/motion/easing';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export function renderDataStoryFrame(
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
  const isTension = activeSlot.key === 'tension';
  const { bgColor, accentColor } = project;

  // 1. Analytic radial backdrop
  const activeBg = isTension ? lerpColor(bgColor, '#2b070b', 0.65) : bgColor;
  ctx.fillStyle = activeBg;
  ctx.fillRect(0, 0, w, h);

  const spotX = w * (0.5 + Math.sin(time * 0.35) * 0.14);
  const spotY = h * (0.45 + Math.cos(time * 0.28) * 0.1);
  const rad = ctx.createRadialGradient(spotX, spotY, 20, spotX, spotY, Math.max(w, h) * 0.68);
  rad.addColorStop(0, isTension ? 'rgba(220, 38, 38, 0.28)' : `${accentColor}33`);
  rad.addColorStop(0.6, activeBg);
  rad.addColorStop(1, '#040609');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

  // 2. Technical coordinate grid + animated trend spline
  ctx.save();
  ctx.strokeStyle = `${accentColor}16`;
  ctx.lineWidth = 1;
  const step = 52;
  for (let x = 0; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = `${accentColor}38`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 24) {
    const nx = x / w;
    const y = h * 0.82 - Math.pow(nx, 1.4) * h * 0.26 - Math.sin(nx * 8 + time * 1.4) * 18;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  drawBokehOrbs(ctx, w, h, time, accentColor, isTension);

  // 3. Smooth data transition envelope
  const enter = easeOutExpo(progress(time, activeSlot.start, activeSlot.start + 0.42));
  const exit = easeInOutCubic(progress(time, activeSlot.end - 0.38, activeSlot.end));
  const sceneAlpha = clamp(enter * (1 - exit), 0, 1);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;
  drawStandardSceneBody(ctx, w, h, time, project, activeSlot, assets, enter, {
    primaryTextColor: '#ffffff',
    mutedTextColor: 'rgba(255,255,255,0.78)',
    cardBg: 'rgba(13, 19, 30, 0.86)',
  });
  ctx.restore();

  if (showSubtitles) {
    const isPortrait = h > w;
    const isSquare = Math.abs(w - h) < 20;
    const fontScale = isPortrait ? 0.8 : isSquare ? 0.92 : 1;
    drawSubtitlesBar(ctx, w, h, activeSlot.caption, fontScale);
  }
}
