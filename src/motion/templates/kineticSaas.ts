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

const GLOBE_POINTS = Array.from({ length: 190 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 190);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const lat = Math.PI / 2 - phi;
  const lon = theta % (Math.PI * 2);
  const land =
    Math.sin(lon * 2.1 + 0.4) * Math.cos(lat * 2.4) +
      0.55 * Math.cos(lon * 3.8 - lat * 1.7) >
    -0.05;
  return { phi, theta, land };
});

export function renderKineticSaasFrame(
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

  // 1. Atmospheric gradient backdrop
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

  // 2. 3D speed lines during tension
  if (isTension) {
    ctx.save();
    const vpX = w * 0.5;
    const vpY = h * 0.42;
    [-480, -240, -90, 90, 240, 480].forEach((off) => {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(vpX + off * 0.04, vpY);
      ctx.lineTo(vpX + off * 1.4, h);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 3. 3D dot-matrix globe on CTA/Solution
  if (activeSlot.key === 'cta' || activeSlot.key === 'solution') {
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.32;
    const rot = time * 0.55;
    GLOBE_POINTS.forEach((pt) => {
      const theta = pt.theta + rot;
      const x0 = Math.sin(pt.phi) * Math.cos(theta);
      const y0 = Math.cos(pt.phi);
      const z0 = Math.sin(pt.phi) * Math.sin(theta);
      if (z0 < -0.2) return;
      const depth = clamp((z0 + 0.2) / 1.2);
      ctx.fillStyle = pt.land ? accentColor : `${secondaryColor}55`;
      ctx.globalAlpha = (pt.land ? 0.42 : 0.12) * depth;
      ctx.beginPath();
      ctx.arc(cx + x0 * r, cy - y0 * r, pt.land ? 2.1 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  drawBokehOrbs(ctx, w, h, time, accentColor, isTension);

  // 4. Scene envelope with kinetic zoom
  const enter = easeOutExpo(progress(time, activeSlot.start, activeSlot.start + 0.42));
  const exit = easeInOutCubic(progress(time, activeSlot.end - 0.38, activeSlot.end));
  const sceneAlpha = clamp(enter * (1 - exit), 0, 1);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;
  const sc = lerp(0.94, 1, enter) + lerp(0, 0.07, exit);
  ctx.translate(w / 2, h / 2);
  ctx.scale(sc, sc);
  ctx.translate(-w / 2, -h / 2);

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
