import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutExpo,
  lerp,
  progress,
} from '@/src/motion/easing';
import {
  BackgroundImageConfig,
  ComputedSceneSlot,
  ElementTransform,
  FontPairingId,
  StudioProject,
  VideoStyleId,
} from '@/src/types/studio';

export interface StudioAssets {
  logoImg: HTMLImageElement | null;
  teamImgs: [HTMLImageElement | null, HTMLImageElement | null];
  extraImages?: Record<string, HTMLImageElement>;
}

export function getElementTransform(
  project: StudioProject,
  slotUid: string,
  elementId: string
): ElementTransform {
  return (
    project.elementTransforms?.[slotUid]?.[elementId] ?? {
      dx: 0,
      dy: 0,
      scale: 1,
    }
  );
}

export function withElementTransform(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: StudioProject,
  slotUid: string,
  elementId: string,
  anchorX: number,
  anchorY: number,
  drawFn: () => void
): void {
  const tr = getElementTransform(project, slotUid, elementId);
  if (tr.hidden) return;
  const needTransform = tr.dx !== 0 || tr.dy !== 0 || tr.scale !== 1;
  const hasOpacity = tr.opacity !== undefined && tr.opacity < 0.999;
  if (!needTransform && !hasOpacity) {
    drawFn();
    return;
  }
  ctx.save();
  if (hasOpacity) {
    ctx.globalAlpha *= clamp(tr.opacity ?? 1, 0, 1);
  }
  if (needTransform) {
    ctx.translate(anchorX + tr.dx * w, anchorY + tr.dy * h);
    ctx.scale(tr.scale, tr.scale);
    ctx.translate(-anchorX, -anchorY);
  }
  drawFn();
  ctx.restore();
}

export function resolveActiveBackgroundConfig(
  project: StudioProject,
  slotUid: string
): BackgroundImageConfig | null {
  const sceneBg = project.sceneBackgrounds?.[slotUid];
  if (sceneBg?.imageUrl) return sceneBg;
  if (project.globalBackground?.imageUrl) return project.globalBackground;
  return null;
}

export function drawBackgroundMediaLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  assets: StudioAssets
): void {
  const customSolid = project.sceneBgColors?.[activeSlot.uid];
  if (customSolid) {
    ctx.save();
    ctx.fillStyle = customSolid;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const bg = resolveActiveBackgroundConfig(project, activeSlot.uid);
  if (!bg || !bg.imageUrl) return;
  const img = assets.extraImages?.[bg.imageUrl];
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const slotDur = Math.max(0.5, activeSlot.end - activeSlot.start);
  const localP = clamp((time - activeSlot.start) / slotDur, 0, 1);
  const zoom = bg.kenBurns ? 1 + localP * 0.08 : 1;

  ctx.save();
  ctx.globalAlpha = clamp(bg.opacity, 0, 1);
  if (bg.blur > 0.5) {
    ctx.filter = `blur(${bg.blur.toFixed(1)}px)`;
  }

  const ir = img.width / Math.max(1, img.height);
  const cr = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  if (bg.fit === 'contain') {
    if (ir > cr) {
      dw = w * zoom;
      dh = dw / ir;
    } else {
      dh = h * zoom;
      dw = dh * ir;
    }
  } else {
    if (ir > cr) {
      dh = h * zoom;
      dw = dh * ir;
    } else {
      dw = w * zoom;
      dh = dw / ir;
    }
  }
  const dx = (w - dw) / 2;
  const dy = (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();

  if (bg.scrimOpacity > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(4, 7, 14, ${clamp(bg.scrimOpacity, 0, 0.92).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

export const BOKEH_ORBS = Array.from({ length: 14 }, (_, i) => ({
  x: ((i * 73 + 19) % 100) / 100,
  y: ((i * 41 + 13) % 100) / 100,
  r: 50 + (i % 5) * 34,
  sx: (i % 2 === 0 ? 1 : -1) * (0.01 + (i % 4) * 0.004),
  sy: (i % 3 === 0 ? -1 : 1) * (0.008 + (i % 3) * 0.003),
  a: 0.06 + (i % 4) * 0.03,
}));

export function getActiveSlot(slots: ComputedSceneSlot[], time: number): ComputedSceneSlot {
  for (let i = slots.length - 1; i >= 0; i--) {
    if (time >= slots[i].start) return slots[i];
  }
  return slots[0];
}

export function getDisplayFont(pairing: FontPairingId): string {
  switch (pairing) {
    case 'luxury-serif':
      return '"Playfair Display", Georgia, serif';
    case 'brutalist-display':
      return '"Syne", "Plus Jakarta Sans", sans-serif';
    case 'tech-mono':
      return '"JetBrains Mono", monospace';
    case 'modern-sans':
    default:
      return '"Plus Jakarta Sans", sans-serif';
  }
}

export function getBodyFont(pairing: FontPairingId): string {
  return pairing === 'tech-mono'
    ? '"JetBrains Mono", monospace'
    : '"Plus Jakarta Sans", sans-serif';
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  alignTop = true
): void {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();
  const ir = img.width / Math.max(1, img.height);
  const br = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (ir > br) {
    dh = h;
    dw = h * ir;
    dx = x - (dw - w) / 2;
  } else {
    dw = w;
    dh = w / ir;
    dy = alignTop ? y : y - (dh - h) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

export function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  boxSize: number
): void {
  const ir = img.width / Math.max(1, img.height);
  const w = ir >= 1 ? boxSize : boxSize * ir;
  const h = ir >= 1 ? boxSize / ir : boxSize;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'HC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  project: StudioProject,
  logoImg: HTMLImageElement | null
): void {
  const half = size / 2;
  ctx.save();
  ctx.shadowColor = project.accentColor;
  ctx.shadowBlur = 28;
  drawRoundedRect(ctx, cx - half, cy - half, size, size, size * 0.22);
  ctx.fillStyle = project.bgColor;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(1.5, size * 0.025);
  ctx.strokeStyle = project.accentColor;
  ctx.stroke();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    ctx.save();
    drawRoundedRect(ctx, cx - half + 4, cy - half + 4, size - 8, size - 8, size * 0.18);
    ctx.clip();
    drawImageContain(ctx, logoImg, cx, cy, size * 0.72);
    ctx.restore();
  } else {
    ctx.font = `800 ${Math.round(size * 0.38)}px ${getDisplayFont(project.fontPairing)}`;
    ctx.fillStyle = project.accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(project.companyName), cx, cy + 2);
  }
  ctx.restore();
}

export function drawKineticLines(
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
  styleId: VideoStyleId,
  align: 'center' | 'left' = 'center',
  weight = '700'
): void {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  ctx.save();
  ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceW = fontSize * 0.28;
  const lineH = fontSize * 1.2;

  const lines: { items: { w: string; idx: number; width: number }[]; width: number }[] = [];
  let cur: { w: string; idx: number; width: number }[] = [];
  let curW = 0;

  words.forEach((w, idx) => {
    const ww = ctx.measureText(w).width;
    const needed = cur.length > 0 ? ww + spaceW : ww;
    if (cur.length > 0 && curW + needed > maxWidth) {
      lines.push({ items: cur, width: curW });
      cur = [{ w, idx, width: ww }];
      curW = ww;
    } else {
      cur.push({ w, idx, width: ww });
      curW += needed;
    }
  });
  if (cur.length > 0) lines.push({ items: cur, width: curW });

  const totalH = lines.length * lineH;
  const startY = cy - totalH / 2 + lineH / 2;

  const stagger = styleId === 'brutalist-impact' ? 0.045 : styleId === 'editorial-prestige' ? 0.09 : 0.065;
  const wordDur = styleId === 'brutalist-impact' ? 0.22 : 0.36;

  lines.forEach((line, lIdx) => {
    const lineY = startY + lIdx * lineH;
    let cursorX = align === 'center' ? cx - line.width / 2 : cx;

    line.items.forEach(({ w, idx, width }) => {
      const wStart = start + idx * stagger;
      const p = easeOutExpo(progress(time, wStart, wStart + wordDur));
      if (p > 0.01) {
        const isLastEmphasis = idx === words.length - 1 || idx === words.length - 2;
        const sc = styleId === 'brutalist-impact' ? lerp(1.35, 1, p) : lerp(1.14, 1, p);
        const dy = styleId === 'editorial-prestige' ? lerp(18, 0, p) : lerp(10, 0, p);
        const blur = styleId === 'brutalist-impact' ? 0 : (1 - p) * 7;

        ctx.save();
        ctx.globalAlpha *= p;
        if (blur > 0.4) ctx.filter = `blur(${blur.toFixed(1)}px)`;
        ctx.translate(cursorX + width / 2, lineY + dy);
        ctx.scale(sc, sc);
        ctx.fillStyle = isLastEmphasis && words.length > 3 ? accentColor : color;
        ctx.fillText(w, -width / 2, 0);
        ctx.restore();
      }
      cursorX += width + spaceW;
    });
  });

  ctx.restore();
}

export function drawBokehOrbs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  accentColor: string,
  isTension: boolean
): void {
  ctx.save();
  BOKEH_ORBS.forEach((b) => {
    const bx = (((b.x + time * b.sx) % 1.2) + 1.2) % 1.2 - 0.1;
    const by = (((b.y + time * b.sy) % 1.2) + 1.2) % 1.2 - 0.1;
    const x = bx * w;
    const y = by * h;
    const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
    g.addColorStop(0, isTension ? '#ef4444' : accentColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = b.a;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export function drawSubtitlesBar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  caption: string,
  fontScale: number
): void {
  ctx.save();
  ctx.font = `500 ${Math.round(15 * fontScale)}px "Plus Jakarta Sans", sans-serif`;
  const maxSubW = w * 0.86;
  const textW = Math.min(maxSubW, ctx.measureText(caption).width + 44);
  drawRoundedRect(ctx, (w - textW) / 2, h - 54, textW, 36, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, w / 2, h - 36, textW - 24);
  ctx.restore();
}

export interface StandardSceneColors {
  primaryTextColor: string;
  mutedTextColor: string;
  cardBg: string;
  invertBrutal?: boolean;
}

export function drawStandardSceneBody(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  assets: StudioAssets,
  enter: number,
  colors: StandardSceneColors
): void {
  const isPortrait = h > w;
  const isSquare = Math.abs(w - h) < 20;
  const fontScale = isPortrait ? 0.8 : isSquare ? 0.92 : 1;
  const displayFont = getDisplayFont(project.fontPairing);
  const bodyFont = getBodyFont(project.fontPairing);
  const { styleId, accentColor } = project;
  const { primaryTextColor, mutedTextColor, cardBg, invertBrutal = false } = colors;

  const localStart = activeSlot.start;
  const slotDur = activeSlot.end - activeSlot.start;
  const maxTextW = isPortrait ? w * 0.84 : w * 0.78;

  if (activeSlot.key === 'hook') {
    const pillP = easeOutBack(progress(time, localStart + 0.05, localStart + 0.55));
    const showBadgeFirst = styleId === 'kinetic-saas' && time < localStart + Math.min(1.2, slotDur * 0.28);

    if (showBadgeFirst) {
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'hook-tag', w / 2, h / 2, () => {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(lerp(0.6, 1, pillP), lerp(0.6, 1, pillP));
        const bw = Math.min(w * 0.7, 360);
        drawRoundedRect(ctx, -bw / 2, -52, bw, 104, 52);
        ctx.fillStyle = 'rgba(10, 15, 24, 0.72)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = accentColor;
        ctx.stroke();
        ctx.font = `800 ${Math.round(44 * fontScale)}px ${displayFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.hookTag || 'POV :', 0, 2);
        ctx.restore();
      });
    } else {
      const textStart = styleId === 'kinetic-saas' ? localStart + Math.min(1.0, slotDur * 0.22) : localStart + 0.1;
      const tagY = isPortrait ? h * 0.28 : h * 0.26;
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'hook-tag', w / 2, tagY, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        ctx.font = `700 ${Math.round(16 * fontScale)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = invertBrutal ? '#09090b' : accentColor;
        ctx.textAlign = 'center';
        ctx.fillText(`${project.hookTag} · ${project.hookClock}`, w / 2, tagY);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, activeSlot.uid, 'hook-headline', w / 2, h * 0.48, () => {
        drawKineticLines(
          ctx,
          project.hookHeadline,
          w / 2,
          h * 0.48,
          maxTextW,
          Math.round((styleId === 'brutalist-impact' ? 52 : 46) * fontScale),
          displayFont,
          primaryTextColor,
          invertBrutal ? '#09090b' : accentColor,
          time,
          textStart,
          styleId
        );
      });

      const subP = easeOutExpo(progress(time, textStart + 0.4, textStart + 1.0));
      const subY = isPortrait ? h * 0.72 : h * 0.74;
      if (subP > 0.02) {
        withElementTransform(ctx, w, h, project, activeSlot.uid, 'hook-subline', w / 2, subY, () => {
          ctx.save();
          ctx.globalAlpha *= subP;
          ctx.font = `600 ${Math.round(17 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = mutedTextColor;
          ctx.textAlign = 'center';
          ctx.fillText(project.hookSubline, w / 2, subY);
          ctx.restore();
        });
      }
    }
  } else if (activeSlot.key === 'tension') {
    const headY = isPortrait ? h * 0.26 : h * 0.25;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'tension-headline', w / 2, headY, () => {
      drawKineticLines(
        ctx,
        project.tensionHeadline,
        w / 2,
        headY,
        maxTextW,
        Math.round(38 * fontScale),
        displayFont,
        primaryTextColor,
        '#fca5a5',
        time,
        localStart + 0.08,
        styleId
      );
    });

    const c1 = easeOutExpo(progress(time, localStart + 0.55, localStart + 1.15));
    const c2 = easeOutBack(progress(time, localStart + 1.35, localStart + 2.0));
    const cardW = isPortrait ? w * 0.82 : Math.min(640, w * 0.58);
    const offset = isPortrait ? 0 : 75;

    if (c1 > 0.02) {
      const cy1 = isPortrait ? h * 0.48 : h * 0.5;
      const cx1 = w / 2 + offset;
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'tension-bad', cx1, cy1, () => {
        ctx.save();
        ctx.globalAlpha *= c1;
        ctx.translate(cx1 + lerp(30, 0, c1), cy1);
        drawRoundedRect(ctx, -cardW / 2, -46, cardW, 92, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fill();
        ctx.font = `600 ${Math.round(19 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#18181b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`« ${project.tensionQuoteBad.slice(0, 52)} »`, 0, 0, cardW - 40);
        ctx.restore();
      });
    }

    if (c2 > 0.02) {
      const cy2 = isPortrait ? h * 0.65 : h * 0.7;
      const cx2 = w / 2 - offset;
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'tension-verdict', cx2, cy2, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(c2);
        ctx.translate(cx2 + lerp(-30, 0, c2), cy2);
        drawRoundedRect(ctx, -cardW / 2, -46, cardW, 92, 20);
        ctx.fillStyle = '#18090c';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ef4444';
        ctx.stroke();
        ctx.font = `700 ${Math.round(20 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#fca5a5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.tensionVerdict.slice(0, 52), 0, 0, cardW - 40);
        ctx.restore();
      });
    }
  } else if (activeSlot.key === 'solution') {
    const logoP = easeOutBack(progress(time, localStart + 0.08, localStart + 0.7));
    const logoY = isPortrait ? h * 0.25 : h * 0.24;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'solution-logo', w / 2, logoY, () => {
      drawBrandMark(
        ctx,
        w / 2,
        logoY,
        Math.round(108 * fontScale * lerp(0.7, 1, clamp(logoP))),
        project,
        assets.logoImg
      );
    });

    const kickY = isPortrait ? h * 0.36 : h * 0.38;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'solution-kicker', w / 2, kickY, () => {
      ctx.save();
      ctx.globalAlpha *= enter;
      ctx.font = `700 ${Math.round(14 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = invertBrutal ? '#09090b' : accentColor;
      ctx.textAlign = 'center';
      ctx.fillText(project.solutionKicker, w / 2, kickY);
      ctx.restore();
    });

    const headY = isPortrait ? h * 0.54 : h * 0.57;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'solution-headline', w / 2, headY, () => {
      drawKineticLines(
        ctx,
        project.solutionHeadline,
        w / 2,
        headY,
        maxTextW,
        Math.round(42 * fontScale),
        displayFont,
        primaryTextColor,
        invertBrutal ? '#09090b' : accentColor,
        time,
        localStart + 0.35,
        styleId
      );
    });

    const subP = easeOutExpo(progress(time, localStart + 0.9, localStart + 1.5));
    const subY = isPortrait ? h * 0.76 : h * 0.8;
    if (subP > 0.02) {
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'solution-subline', w / 2, subY, () => {
        ctx.save();
        ctx.globalAlpha *= subP;
        ctx.font = `500 ${Math.round(18 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = mutedTextColor;
        ctx.textAlign = 'center';
        ctx.fillText(project.solutionSubline, w / 2, subY);
        ctx.restore();
      });
    }
  } else if (activeSlot.key === 'metrics') {
    const headY = isPortrait ? h * 0.18 : h * 0.2;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'metrics-headline', w / 2, headY, () => {
      drawKineticLines(
        ctx,
        project.metricsHeadline,
        w / 2,
        headY,
        maxTextW,
        Math.round(36 * fontScale),
        displayFont,
        primaryTextColor,
        invertBrutal ? '#09090b' : accentColor,
        time,
        localStart + 0.08,
        styleId
      );
    });

    const count = 3;
    const cols = isPortrait ? 1 : 3;
    const cardW = isPortrait ? w * 0.76 : (w * 0.82) / count - 20;
    const cardH = isPortrait ? 145 : 220;

    project.metrics.forEach((m, idx) => {
      const mp = easeOutBack(progress(time, localStart + 0.3 + idx * 0.2, localStart + 0.9 + idx * 0.2));
      if (mp < 0.01) return;

      const cx = cols === 1 ? w / 2 : w * 0.5 + (idx - 1) * (cardW + 24);
      const cy = cols === 1 ? h * 0.36 + idx * (cardH + 22) : h * 0.55;

      withElementTransform(ctx, w, h, project, activeSlot.uid, `metric-val-${idx}`, cx, cy, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(mp);
        ctx.translate(cx, cy + lerp(28, 0, mp));
        ctx.scale(lerp(0.84, 1, mp), lerp(0.84, 1, mp));
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
        ctx.fillStyle = cardBg;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `${accentColor}55`;
        ctx.stroke();

        const barW = (cardW - 48) * easeOutExpo(progress(time, localStart + 0.5 + idx * 0.15, localStart + 1.5 + idx * 0.15));
        drawRoundedRect(ctx, -cardW / 2 + 24, cardH / 2 - 26, Math.max(8, barW), 5, 3);
        ctx.fillStyle = accentColor;
        ctx.fill();

        ctx.font = `800 ${Math.round((isPortrait ? 44 : 58) * fontScale)}px ${
          styleId === 'data-story' ? '"JetBrains Mono", monospace' : displayFont
        }`;
        ctx.fillStyle = accentColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.value, 0, -16);

        ctx.font = `600 ${Math.round(17 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(m.label, 0, 34, cardW - 36);
        ctx.restore();
      });
    });
  } else if (activeSlot.key === 'pillars') {
    const headY = isPortrait ? h * 0.18 : h * 0.21;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'pillars-headline', w / 2, headY, () => {
      drawKineticLines(
        ctx,
        project.pillarsHeadline,
        w / 2,
        headY,
        maxTextW,
        Math.round(36 * fontScale),
        displayFont,
        primaryTextColor,
        invertBrutal ? '#09090b' : accentColor,
        time,
        localStart + 0.08,
        styleId
      );
    });

    const cols = isPortrait ? 1 : 3;
    const cardW = isPortrait ? w * 0.78 : (w * 0.82) / 3 - 20;
    const cardH = isPortrait ? 150 : 230;

    project.pillars.forEach((pl, idx) => {
      const pp = easeOutBack(progress(time, localStart + 0.3 + idx * 0.18, localStart + 0.9 + idx * 0.18));
      if (pp < 0.01) return;
      const cx = cols === 1 ? w / 2 : w * 0.5 + (idx - 1) * (cardW + 24);
      const cy = cols === 1 ? h * 0.36 + idx * (cardH + 22) : h * 0.56;

      withElementTransform(ctx, w, h, project, activeSlot.uid, `pillar-title-${idx}`, cx, cy, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(pp);
        ctx.translate(cx, cy + lerp(26, 0, pp));
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
        ctx.fillStyle = cardBg;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `${accentColor}48`;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = `700 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = accentColor;
        ctx.fillText(`0${idx + 1}`, -cardW / 2 + 26, -cardH / 2 + 34);

        ctx.font = `800 ${Math.round(24 * fontScale)}px ${displayFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(pl.title, -cardW / 2 + 26, 4, cardW - 52);

        ctx.font = `500 ${Math.round(16 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText(pl.subtitle, -cardW / 2 + 26, 42, cardW - 52);
        ctx.restore();
      });
    });
  } else if (activeSlot.key === 'team') {
    const headY = isPortrait ? h * 0.15 : h * 0.19;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'team-headline', w / 2, headY, () => {
      drawKineticLines(
        ctx,
        project.teamHeadline,
        w / 2,
        headY,
        maxTextW,
        Math.round(38 * fontScale),
        displayFont,
        primaryTextColor,
        invertBrutal ? '#09090b' : accentColor,
        time,
        localStart + 0.08,
        styleId
      );
    });

    const cardW = isPortrait ? w * 0.84 : Math.min(500, w * 0.42);
    const cardH = isPortrait ? 235 : 250;

    project.team.forEach((member, idx) => {
      const mp = easeOutBack(progress(time, localStart + 0.35 + idx * 0.22, localStart + 1.0 + idx * 0.22));
      if (mp < 0.01) return;
      const cx = isPortrait ? w / 2 : w / 2 + (idx === 0 ? -cardW / 2 - 20 : cardW / 2 + 20);
      const cy = isPortrait ? h * 0.38 + idx * (cardH + 28) : h * 0.56;

      withElementTransform(ctx, w, h, project, activeSlot.uid, `team-${idx}-name`, cx, cy, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(mp);
        ctx.translate(cx, cy + lerp(24, 0, mp));
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 24);
        ctx.fillStyle = cardBg;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `${accentColor}50`;
        ctx.stroke();

        const img = assets.teamImgs[idx];
        const photoW = isPortrait ? 112 : 126;
        const photoH = cardH - 44;
        const px = -cardW / 2 + 22;
        const py = -photoH / 2;

        if (img && img.complete && img.naturalWidth > 0) {
          drawImageCover(ctx, img, px, py, photoW, photoH, 16, true);
        } else {
          drawRoundedRect(ctx, px, py, photoW, photoH, 16);
          ctx.fillStyle = `${accentColor}22`;
          ctx.fill();
          ctx.font = `800 32px ${displayFont}`;
          ctx.fillStyle = accentColor;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(getInitials(member.name), px + photoW / 2, py + photoH / 2);
        }

        const tx = px + photoW + 22;
        const tw = cardW - photoW - 64;
        ctx.textAlign = 'left';
        ctx.font = `600 12px "JetBrains Mono", monospace`;
        ctx.fillStyle = accentColor;
        ctx.fillText(member.role.toUpperCase(), tx, -52, tw);

        ctx.font = `800 ${Math.round(23 * fontScale)}px ${displayFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(member.name, tx, -16, tw);

        ctx.font = `500 ${Math.round(15 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        const words = member.quote.split(' ');
        let l1 = '';
        let l2 = '';
        words.forEach((wd) => {
          if (ctx.measureText(l1 + ' ' + wd).width < tw) l1 = l1 ? `${l1} ${wd}` : wd;
          else l2 = l2 ? `${l2} ${wd}` : wd;
        });
        ctx.fillText(`« ${l1}`, tx, 26, tw);
        if (l2) ctx.fillText(`${l2} »`, tx, 50, tw);

        ctx.restore();
      });
    });
  } else if (activeSlot.key === 'cta') {
    const brandP = easeOutBack(progress(time, localStart + 0.08, localStart + 0.65));
    const btnP = easeOutExpo(progress(time, localStart + 0.55, localStart + 1.15));
    const cursorP = easeInOutCubic(progress(time, localStart + 1.0, localStart + 1.65));
    const clickPulse = Math.sin(progress(time, localStart + 1.6, localStart + 2.0) * Math.PI);

    const logoY = isPortrait ? h * 0.22 : h * 0.22;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'cta-logo', w / 2, logoY, () => {
      ctx.save();
      ctx.globalAlpha *= clamp(brandP);
      drawBrandMark(ctx, w / 2, logoY, Math.round(98 * fontScale), project, assets.logoImg);
      ctx.restore();
    });

    const compY = isPortrait ? h * 0.34 : h * 0.37;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'cta-company', w / 2, compY, () => {
      ctx.save();
      ctx.globalAlpha *= clamp(brandP);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(52 * fontScale)}px ${displayFont}`;
      ctx.fillStyle = primaryTextColor;
      ctx.fillText(project.companyName, w / 2, compY, w * 0.88);
      ctx.restore();
    });

    const slogY = isPortrait ? h * 0.41 : h * 0.45;
    withElementTransform(ctx, w, h, project, activeSlot.uid, 'cta-slogan', w / 2, slogY, () => {
      ctx.save();
      ctx.globalAlpha *= clamp(brandP);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(18 * fontScale)}px ${bodyFont}`;
      ctx.fillStyle = invertBrutal ? '#09090b' : accentColor;
      ctx.fillText(project.slogan, w / 2, slogY, w * 0.86);
      ctx.restore();
    });

    if (btnP > 0.02) {
      const btnW = Math.min(w * 0.78, 430);
      const btnH = 66;
      const btnY = isPortrait ? h * 0.56 : h * 0.6;
      const sc = lerp(0.86, 1, btnP) - clickPulse * 0.05;

      withElementTransform(ctx, w, h, project, activeSlot.uid, 'cta-button', w / 2, btnY, () => {
        ctx.save();
        ctx.globalAlpha *= btnP;
        ctx.translate(w / 2, btnY);
        ctx.scale(sc, sc);
        drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, 33);
        ctx.fillStyle = invertBrutal ? '#09090b' : accentColor;
        ctx.fill();
        ctx.font = `800 ${Math.round(21 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = invertBrutal ? '#ffffff' : '#090d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${project.ctaButtonText} →`, 0, 1, btnW - 36);
        ctx.restore();

        if (cursorP > 0.02) {
          ctx.save();
          ctx.globalAlpha *= clamp(cursorP * 2);
          const cx = w / 2 + btnW * 0.34 + lerp(70, 0, cursorP);
          const cy = btnY + 14 + lerp(55, 0, cursorP);
          ctx.translate(cx, cy);
          ctx.scale(1 - clickPulse * 0.16, 1 - clickPulse * 0.16);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(18, 10);
          ctx.lineTo(10, 13);
          ctx.lineTo(6, 22);
          ctx.closePath();
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#090d14';
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    const contactP = easeOutExpo(progress(time, localStart + 0.9, localStart + 1.5));
    const phoneY = isPortrait ? h * 0.72 : h * 0.76;
    if (contactP > 0.02) {
      withElementTransform(ctx, w, h, project, activeSlot.uid, 'cta-phone', w / 2, phoneY, () => {
        ctx.save();
        ctx.globalAlpha *= contactP;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(18 * fontScale)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = primaryTextColor;
        ctx.fillText(project.contactPhone, w / 2, phoneY);
        ctx.font = `500 ${Math.round(15 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = mutedTextColor;
        ctx.fillText(
          `${project.contactEmail}${project.contactWebsite ? ` · ${project.contactWebsite}` : ''}`,
          w / 2,
          isPortrait ? h * 0.77 : h * 0.82
        );
        ctx.restore();
      });
    }
  }
}
