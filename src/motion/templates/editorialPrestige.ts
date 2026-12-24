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
  lerp,
  lerpColor,
  progress,
} from '@/src/motion/easing';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export function renderEditorialPrestigeFrame(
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
  const { bgColor, accentColor, secondaryColor } = project;

  // 1. Luxury atmospheric backdrop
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

  // 2. Architectural hairline perimeter frame + moving diagonal light sheen
  const pad = Math.min(w, h) * 0.045;
  ctx.save();
  ctx.strokeStyle = `${accentColor}44`;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const sheenX = ((time * 0.14) % 1.4 - 0.2) * w;
  const sheen = ctx.createLinearGradient(sheenX - 180, 0, sheenX + 180, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, `${secondaryColor}12`);
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  drawBokehOrbs(ctx, w, h, time, accentColor, isTension);

  // 3. Curtain wipe reveal envelope
  const enter = easeOutExpo(progress(time, activeSlot.start, activeSlot.start + 0.42));
  const exit = easeInOutCubic(progress(time, activeSlot.end - 0.38, activeSlot.end));
  const sceneAlpha = clamp(enter * (1 - exit), 0, 1);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;
  const wipeH = lerp(0, h, enter);
  ctx.beginPath();
  ctx.rect(0, (h - wipeH) / 2, w, wipeH);
  ctx.clip();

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
