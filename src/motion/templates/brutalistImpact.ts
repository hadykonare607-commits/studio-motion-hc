import {
  drawBackgroundMediaLayer,
  drawStandardSceneBody,
  drawSubtitlesBar,
  getActiveSlot,
  StudioAssets,
} from '@/src/motion/canvasPrimitives';
import {
  clamp,
  easeInOutCubic,
  easeOutExpo,
  progress,
} from '@/src/motion/easing';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export function renderBrutalistImpactFrame(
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

  // 1. Bold high-contrast color-inversion flashes
  const invertBeat = Math.floor(time * 1.6) % 7 === 3 && activeSlot.key !== 'team';
  ctx.fillStyle = isTension ? '#23060a' : invertBeat ? accentColor : bgColor;
  ctx.fillRect(0, 0, w, h);

  drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

  // Diagonal structural slash
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = invertBeat ? '#000000' : accentColor;
  ctx.beginPath();
  ctx.moveTo(w * 0.65, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w * 0.45, h);
  ctx.lineTo(w * 0.1, h);
  ctx.closePath();
  ctx.fill();

  // Kinetic top & bottom ticker ribbon
  const tickerText = `${project.companyName} · ${project.sector} · ${project.slogan} · `;
  ctx.globalAlpha = 0.25;
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillStyle = invertBeat ? '#09090b' : accentColor;
  const offset = (time * 95) % 420;
  for (let x = -420 + offset; x < w + 420; x += 420) {
    ctx.fillText(tickerText, x, 26);
    ctx.fillText(tickerText, w - x - 420, h - 18);
  }
  ctx.restore();

  // 2. Fast brutalist cut transitions
  const enter = easeOutExpo(progress(time, activeSlot.start, activeSlot.start + 0.18));
  const exit = easeInOutCubic(progress(time, activeSlot.end - 0.16, activeSlot.end));
  const sceneAlpha = clamp(enter * (1 - exit), 0, 1);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;
  drawStandardSceneBody(ctx, w, h, time, project, activeSlot, assets, enter, {
    primaryTextColor: invertBeat ? '#09090b' : '#ffffff',
    mutedTextColor: invertBeat ? 'rgba(9,9,11,0.75)' : 'rgba(255,255,255,0.78)',
    cardBg: invertBeat ? 'rgba(9,9,11,0.92)' : 'rgba(13, 19, 30, 0.86)',
    invertBrutal: invertBeat,
  });
  ctx.restore();

  if (showSubtitles) {
    const isPortrait = h > w;
    const isSquare = Math.abs(w - h) < 20;
    const fontScale = isPortrait ? 0.8 : isSquare ? 0.92 : 1;
    drawSubtitlesBar(ctx, w, h, activeSlot.caption, fontScale);
  }
}
