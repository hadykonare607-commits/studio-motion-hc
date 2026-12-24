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
  progress,
} from '@/src/motion/easing';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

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

function drawDjidaBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  obsidian: string,
  magenta: string,
  roseGlow: string
): void {
  ctx.save();
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, obsidian);
  bgGrad.addColorStop(1, '#160717');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Signature neon-magenta & soft pink radial spotlights matching Djida Store UI
  for (let i = 0; i < 3; i++) {
    const cx = w * (0.18 + i * 0.32 + Math.sin(time * 0.35 + i * 1.2) * 0.06);
    const cy = h * (0.28 + (i % 2) * 0.42 + Math.cos(time * 0.28 + i) * 0.1);
    const r = Math.max(w, h) * (0.34 + i * 0.08);
    const col = i % 2 === 0 ? magenta : roseGlow;
    const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    g.addColorStop(0, `${col}2c`);
    g.addColorStop(0.65, `${col}12`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparkleStar(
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
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.restore();
}

function drawGlassCard(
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
  ctx.shadowColor = dark ? 'rgba(0, 0, 0, 0.58)' : 'rgba(225, 29, 116, 0.14)';
  ctx.shadowBlur = dark ? 34 : 26;
  ctx.shadowOffsetY = 12;

  roundRectPath(ctx, x, y, w, h, r);
  if (dark) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(30, 14, 34, 0.94)');
    grad.addColorStop(1, 'rgba(12, 7, 16, 0.98)');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#ffffff';
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 1.6;
  ctx.strokeStyle =
    borderColor ?? (dark ? 'rgba(225, 29, 116, 0.42)' : 'rgba(225, 29, 116, 0.2)');
  ctx.stroke();
  ctx.restore();
}

function drawDjidaLogoBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  project: StudioProject,
  logoImg: HTMLImageElement | null,
  obsidian: string,
  magenta: string,
  displayFont: string
): void {
  const r = size / 2;
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.45);
  halo.addColorStop(0, `${magenta}44`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'rgba(225, 29, 116, 0.35)';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = Math.max(2.5, size * 0.032);
  ctx.strokeStyle = magenta;
  ctx.stroke();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.clip();
    const imgRatio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
    const box = r * 1.84;
    let dw = box;
    let dh = box;
    if (imgRatio > 1) dh = box / imgRatio;
    else dw = box * imgRatio;
    ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `800 ${Math.round(size * 0.36)}px ${displayFont}`;
    ctx.fillStyle = obsidian;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(project.companyName || 'DS'), cx, cy + 2);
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

  const spaceW = fontSize * 0.27;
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

  lines.forEach((line, lIdx) => {
    const lineY = startY + lIdx * lineH;
    let cursorX = align === 'center' ? cx - line.width / 2 : cx;
    line.items.forEach(({ w, idx, width }) => {
      const wStart = start + idx * 0.042;
      const wp = easeOutExpo(progress(time, wStart, wStart + 0.3));
      if (wp > 0.01) {
        const isLast = idx >= words.length - 2 && words.length > 3;
        ctx.save();
        ctx.globalAlpha *= wp;
        ctx.translate(cursorX + width / 2, lineY + lerp(14, 0, wp));
        const sc = lerp(1.1, 1, wp);
        ctx.scale(sc, sc);
        ctx.fillStyle = isLast ? accentColor : color;
        ctx.fillText(w, -width / 2, 0);
        ctx.restore();
      }
      cursorX += width + spaceW;
    });
  });
  ctx.restore();
}

function drawNeonToggle(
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
  ctx.fillStyle = p > 0.5 ? activeColor : '#2d1c33';
  if (p > 0.5) {
    ctx.shadowColor = activeColor;
    ctx.shadowBlur = 14 * p;
  }
  ctx.fill();
  ctx.shadowBlur = 0;

  const knobR = h * 0.37;
  const kx = lerp(x + h * 0.5, x + w - h * 0.5, p);
  ctx.beginPath();
  ctx.arc(kx, y + h / 2, knobR, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawBoutiquePhoneMockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pw: number,
  ph: number,
  project: StudioProject,
  assets: StudioAssets,
  obsidian: string,
  magenta: string,
  roseGlow: string,
  bodyFont: string,
  scrollOffset = 0
): void {
  const gridUrl = project.mockupImages?.[0];
  const gridImg = gridUrl ? assets.extraImages?.[gridUrl] : undefined;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = `${magenta}55`;
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;

  roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 32);
  ctx.fillStyle = '#09060d';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = magenta;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const ix = -pw / 2 + 10;
  const iy = -ph / 2 + 10;
  const iw = pw - 20;
  const ih = ph - 20;

  ctx.save();
  roundRectPath(ctx, ix, iy, iw, ih, 24);
  ctx.clip();
  ctx.fillStyle = obsidian;
  ctx.fillRect(ix, iy, iw, ih);

  // Header inside iPhone
  ctx.fillStyle = '#140919';
  ctx.fillRect(ix, iy, iw, 74);
  drawDjidaLogoBadge(ctx, ix + 34, iy + 40, 36, project, assets.logoImg, obsidian, magenta, bodyFont);
  ctx.textAlign = 'left';
  ctx.font = `800 13px ${bodyFont}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Djida Store', ix + 60, iy + 36);
  ctx.font = `700 9.5px "JetBrains Mono", monospace`;
  ctx.fillStyle = roseGlow;
  ctx.fillText('LA ROSE DU RAFFINEMENT', ix + 60, iy + 52);

  if (gridImg && gridImg.complete && gridImg.naturalWidth > 0) {
    drawImageCover(ctx, gridImg, ix + 8, iy + 82, iw - 16, ih * 0.44, 14, true);
  }

  const items = [
    { title: 'Gamme Luxury Cocoa', price: '7 000 FCFA' },
    { title: 'Blanchiment dentaire', price: '3 500 FCFA' },
    { title: 'Kit Lèvres Roses', price: '2 500 FCFA' },
    { title: 'Parfum Collection', price: '2 000 FCFA' },
  ];
  const listStartY = gridImg && gridImg.complete && gridImg.naturalWidth > 0 ? iy + 88 + ih * 0.46 : iy + 90;
  items.forEach((it, idx) => {
    const cyCard = listStartY + idx * 54 - scrollOffset * 0.55;
    roundRectPath(ctx, ix + 10, cyCard, iw - 20, 46, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = `${magenta}55`;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `700 11px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(it.title, ix + 20, cyCard + 18, iw - 108);
    ctx.font = `800 11px "JetBrains Mono", monospace`;
    ctx.fillStyle = roseGlow;
    ctx.fillText(it.price, ix + 20, cyCard + 35);

    roundRectPath(ctx, ix + iw - 82, cyCard + 11, 62, 24, 12);
    ctx.fillStyle = magenta;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `800 9.5px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Voir', ix + iw - 51, cyCard + 25);
  });
  ctx.restore();

  roundRectPath(ctx, -28, -ph / 2 + 16, 56, 12, 6);
  ctx.fillStyle = '#030205';
  ctx.fill();
  ctx.restore();
}

export function renderDjidaStoreMasterFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const activeSlot = slots.find((s) => time >= s.start && time < s.end) ?? slots[slots.length - 1];
  const dur = Math.max(0.25, activeSlot.end - activeSlot.start);
  const p = clamp((time - activeSlot.start) / dur);

  const isPortrait = h > w;
  const fs = isPortrait ? 0.78 : w < 1100 ? 0.92 : 1;
  const displayFont = getDisplayFont(project.fontPairing);
  const bodyFont = getBodyFont(project.fontPairing);

  const uid = activeSlot.uid;
  const customSceneBg = project.sceneBgColors?.[uid];
  const obsidian = customSceneBg || project.bgColor || '#0b070e';
  const magenta = project.accentColor || '#e11d74';
  const roseGlow = project.secondaryColor || '#f472b6';
  const whiteClean = customSceneBg || project.surfaceColor || '#ffffff';
  const customInk = project.textColor;

  const sceneAlpha =
    Math.min(1, progress(p, 0, 0.08) * 1.4) * (1 - progress(p, 0.94, 1) * 0.2);

  const gridImg = project.mockupImages?.[0]
    ? assets.extraImages?.[project.mockupImages[0]]
    : undefined;
  const heroImg = project.mockupImages?.[1]
    ? assets.extraImages?.[project.mockupImages[1]]
    : undefined;
  const tiktokImg = project.mockupImages?.[2]
    ? assets.extraImages?.[project.mockupImages[2]]
    : undefined;

  ctx.save();

  // =========================================================================
  // SCENE 1 (hook): Logo DS Glamour + Ticker Boutique + Accroche Beauté
  // =========================================================================
  if (activeSlot.key === 'hook') {
    if (p < 0.34) {
      ctx.fillStyle = whiteClean;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const opP = progress(p, 0, 0.34);

      drawSparkleStar(ctx, w * 0.25, h * 0.28, 16, 5, time * 1.6, magenta);
      drawSparkleStar(ctx, w * 0.76, h * 0.26, 20, 6, -time * 1.3, roseGlow);
      drawSparkleStar(ctx, w * 0.72, h * 0.68, 12, 4, time * 2.1, magenta);

      withElementTransform(ctx, w, h, project, uid, 'ds-hook-logo', w / 2, h * 0.38, () => {
        ctx.save();
        const pop = easeOutBack(progress(opP, 0, 0.45));
        ctx.translate(w / 2, h * 0.38);
        ctx.scale(pop, pop);
        drawDjidaLogoBadge(
          ctx,
          0,
          0,
          Math.round((isPortrait ? 165 : 195) * fs),
          project,
          assets.logoImg,
          obsidian,
          magenta,
          displayFont
        );
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-tag', w / 2, h * 0.68, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(30 * fs)}px ${displayFont}`;
        ctx.fillStyle = customInk || obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.companyName || 'DJIDA STORE', w / 2, h * 0.63, w * 0.85);

        const pillW = Math.min(w * 0.86, 480);
        roundRectPath(ctx, w / 2 - pillW / 2, h * 0.7, pillW, 40, 20);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(
          project.hookTag || 'LA ROSE DU RAFFINEMENT · COSMÉTIQUES',
          w / 2,
          h * 0.7 + 21,
          pillW - 24
        );
        ctx.restore();
      });
    } else {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const gP = progress(p, 0.34, 1);

      drawSparkleStar(ctx, w * 0.14, h * 0.2, 18, 6, time * 1.4, roseGlow);
      drawSparkleStar(ctx, w * 0.86, h * 0.24, 15, 5, -time * 1.8, magenta);

      const cw = Math.min(w * 0.88, isPortrait ? 620 : 880);
      const ch = isPortrait ? 310 : 285;
      const cardY = h * 0.42;

      withElementTransform(ctx, w, h, project, uid, 'ds-hook-logo', w / 2, cardY, () => {
        ctx.save();
        const sc = lerp(0.92, 1, easeOutExpo(progress(gP, 0, 0.28)));
        ctx.translate(w / 2, cardY);
        ctx.scale(sc, sc);
        drawGlassCard(ctx, -cw / 2, -ch / 2, cw, ch, 26, true, `${magenta}88`);
        drawDjidaLogoBadge(
          ctx,
          -cw / 2 + 64,
          -ch / 2 + 54,
          64,
          project,
          assets.logoImg,
          obsidian,
          magenta,
          displayFont
        );

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = roseGlow;
        ctx.fillText('LA ROSE DU RAFFINEMENT · SÉNÉGAL', -cw / 2 + 110, -ch / 2 + 46, cw - 140);
        ctx.font = `600 ${Math.round(12 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('TEINT · LAIT DE CORPS · LÈVRES · PARFUMS · SAVONS', -cw / 2 + 110, -ch / 2 + 68, cw - 140);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-headline', w / 2, cardY + 28, () => {
        drawKineticWords(
          ctx,
          project.hookHeadline,
          w / 2,
          cardY + 26,
          cw * 0.86,
          Math.round(36 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + dur * 0.35
        );
      });

      // Signature scrolling marquee bar seen on Djida Store website
      withElementTransform(ctx, w, h, project, uid, 'hook-subline', w / 2, h * 0.78, () => {
        ctx.save();
        const bPop = easeOutBack(progress(gP, 0.2, 0.58));
        const bw = Math.min(w * 0.88, 860);
        ctx.translate(w / 2, h * 0.78);
        ctx.scale(bPop, bPop);
        roundRectPath(ctx, -bw / 2, -30, bw, 60, 18);
        ctx.fillStyle = magenta;
        ctx.fill();

        ctx.font = `800 ${Math.round(15 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.hookSubline, 0, 1, bw - 34);
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 2 (tension): Pourquoi Djida Store ? (Split avec vraie vitrine d'accueil)
  // =========================================================================
  else if (activeSlot.key === 'tension') {
    if (p < 0.54) {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const tP = progress(p, 0, 0.54);

      const leftX = isPortrait ? w / 2 : w * 0.29;
      const leftY = isPortrait ? h * 0.25 : h * 0.44;
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', leftX, leftY, () => {
        drawKineticWords(
          ctx,
          project.tensionHeadline,
          leftX,
          leftY,
          isPortrait ? w * 0.84 : w * 0.42,
          Math.round(35 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.05,
          isPortrait ? 'center' : 'left'
        );
      });

      const rightX = isPortrait ? w / 2 : w * 0.73;
      const rightY = isPortrait ? h * 0.65 : h * 0.5;
      const rw = isPortrait ? w * 0.86 : w * 0.45;
      const rh = isPortrait ? h * 0.34 : h * 0.62;
      withElementTransform(ctx, w, h, project, uid, 'ds-tension-screen', rightX, rightY, () => {
        ctx.save();
        drawGlassCard(ctx, rightX - rw / 2, rightY - rh / 2, rw, rh, 24, true, magenta);
        const screenImg = heroImg || assets.teamImgs[0];
        if (screenImg && screenImg.complete && screenImg.naturalWidth > 0) {
          drawImageCover(ctx, screenImg, rightX - rw / 2 + 10, rightY - rh / 2 + 10, rw - 20, rh - 20, 18, true);
        } else {
          ctx.textAlign = 'center';
          ctx.font = `800 22px ${displayFont}`;
          ctx.fillStyle = roseGlow;
          ctx.fillText('BIENVENUE CHEZ DJIDA STORE', rightX, rightY);
        }
        // Floating sparkle badge
        drawSparkleStar(ctx, rightX - rw / 2 + 14, rightY + rh / 2 - 14, 24, 7, time * 2, magenta);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'tension-bad', w / 2, h * 0.86, () => {
        ctx.save();
        const pillW = Math.min(w * 0.86, 460);
        const pillP = easeOutBack(progress(tP, 0.24, 0.68));
        ctx.translate(w / 2, h * 0.86);
        ctx.scale(pillP, pillP);
        roundRectPath(ctx, -pillW / 2, -25, pillW, 50, 25);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = magenta;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.font = `800 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.tensionQuoteBad, 0, 1, pillW - 36);
        ctx.restore();
      });
    } else {
      ctx.fillStyle = magenta;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const vP = progress(p, 0.54, 1);

      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, Math.min(w, h) * 0.35 * (0.94 + Math.sin(time * 3) * 0.04), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w / 2, h * 0.48, () => {
        drawKineticWords(
          ctx,
          project.tensionVerdict,
          w / 2,
          h * 0.48,
          w * 0.78,
          Math.round(40 * fs),
          displayFont,
          customInk || '#ffffff',
          '#09050e',
          time,
          activeSlot.start + dur * 0.55
        );
      });

      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(vP, 0.2, 0.65));
      roundRectPath(ctx, w / 2 - 170, h * 0.75, 340, 38, 19);
      ctx.fillStyle = '#09050e';
      ctx.fill();
      ctx.font = `800 13px "JetBrains Mono", monospace`;
      ctx.fillStyle = roseGlow;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DJIDA STORE · 100% AUTHENTIQUE', w / 2, h * 0.75 + 20);
      ctx.restore();
    }
  }

  // =========================================================================
  // SCENE 3 (solution): Boutique Live + 4 Catégories Switches ON
  // =========================================================================
  else if (activeSlot.key === 'solution') {
    if (p < 0.46) {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const sP = progress(p, 0, 0.46);

      withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w / 2, h * 0.22, () => {
        ctx.save();
        const kw = Math.min(w * 0.88, 600);
        const pop = easeOutBack(progress(sP, 0, 0.42));
        ctx.translate(w / 2, h * 0.22);
        ctx.scale(pop, pop);
        roundRectPath(ctx, -kw / 2, -25, kw, 50, 25);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.solutionKicker, 0, 1, kw - 34);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'solution-headline', w / 2, h * 0.46, () => {
        drawKineticWords(
          ctx,
          project.solutionHeadline,
          w / 2,
          h * 0.46,
          w * 0.84,
          Math.round(37 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.08
        );
      });

      if (gridImg && gridImg.complete && gridImg.naturalWidth > 0) {
        withElementTransform(ctx, w, h, project, uid, 'ds-sol-grid', w / 2, h * 0.77, () => {
          ctx.save();
          const gw = Math.min(w * 0.72, 540);
          const gh = isPortrait ? 180 : 190;
          const gPop = easeOutExpo(progress(sP, 0.2, 0.75));
          ctx.globalAlpha *= gPop;
          drawGlassCard(ctx, w / 2 - gw / 2, h * 0.77 - gh / 2, gw, gh, 20, true, roseGlow);
          drawImageCover(ctx, gridImg, w / 2 - gw / 2 + 8, h * 0.77 - gh / 2 + 8, gw - 16, gh - 16, 14, true);
          ctx.restore();
        });
      }
    } else {
      ctx.fillStyle = whiteClean;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const swP = progress(p, 0.46, 1);

      const rawSteps = project.solutionSubline
        .split(/[·•|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const steps =
        rawSteps.length >= 2
          ? rawSteps.slice(0, 4)
          : [
              '1. Soins Teint & Collagène',
              '2. Parfums & Brumes Signature',
              '3. Lèvres Roses & Savons Bio',
              '4. Livraison & Commande WhatsApp',
            ];

      withElementTransform(ctx, w, h, project, uid, 'solution-subline', w / 2, h * 0.5, () => {
        ctx.save();
        const pw = Math.min(w * 0.88, 690);
        const rowH = isPortrait ? 76 : 82;
        const gap = 14;
        const totalH = steps.length * rowH + (steps.length - 1) * gap;
        const startY = h * 0.52 - totalH / 2;

        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.round(15 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = magenta;
        ctx.fillText('NOS UNIVERS BEAUTÉ EN 1 CLIC', w / 2, startY - 34);

        steps.forEach((step, idx) => {
          const ry = startY + idx * (rowH + gap);
          const slideP = easeOutExpo(progress(swP, idx * 0.1, 0.35 + idx * 0.1));
          const toggleOn = easeOutExpo(progress(swP, 0.24 + idx * 0.12, 0.52 + idx * 0.12));

          ctx.save();
          ctx.globalAlpha *= slideP;
          drawGlassCard(ctx, w / 2 - pw / 2, ry, pw, rowH, 18, false, `${magenta}44`);

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(21 * fs)}px ${displayFont}`;
          ctx.fillStyle = customInk || obsidian;
          ctx.textBaseline = 'middle';
          ctx.fillText(step, w / 2 - pw / 2 + 28, ry + rowH / 2, pw - 140);

          drawNeonToggle(ctx, w / 2 + pw / 2 - 96, ry + rowH / 2 - 17, 68, 34, toggleOn, magenta);
          ctx.restore();
        });
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 4 (metrics): Chiffres Boutique + iPhone 3D Catalogue
  // =========================================================================
  else if (activeSlot.key === 'metrics') {
    drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const mP = progress(p, 0, 1);

    const leftX = isPortrait ? w / 2 : w * 0.36;
    withElementTransform(ctx, w, h, project, uid, 'metrics-headline', leftX, h * 0.15, () => {
      ctx.save();
      const tx = isPortrait ? leftX : leftX - w * 0.28;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = roseGlow;
      ctx.fillText('ESPACE-HADY · VITRINE DJIDA STORE', tx, h * 0.105, w * 0.6);

      ctx.font = `800 ${Math.round(28 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || '#ffffff';
      ctx.fillText(project.metricsHeadline, tx, h * 0.165, isPortrait ? w * 0.88 : w * 0.56);
      ctx.restore();
    });

    const cardW = isPortrait ? w * 0.86 : w * 0.53;
    const cardX = isPortrait ? w / 2 : w * 0.35;
    project.metrics.forEach((m, idx) => {
      const cy = (isPortrait ? h * 0.32 : h * 0.35) + idx * (isPortrait ? 96 : 122);
      const cPop = easeOutExpo(progress(mP, 0.06 + idx * 0.14, 0.38 + idx * 0.14));
      if (cPop <= 0.02) return;

      withElementTransform(ctx, w, h, project, uid, `metric-${idx}`, cardX, cy, () => {
        ctx.save();
        ctx.globalAlpha *= cPop;
        drawGlassCard(ctx, cardX - cardW / 2, cy - 44, cardW, 92, 20, true, `${magenta}77`);

        roundRectPath(ctx, cardX - cardW / 2 + 16, cy - 26, 114, 52, 14);
        ctx.fillStyle = idx === 1 ? '#ffffff' : magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(24 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = idx === 1 ? obsidian : '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.value, cardX - cardW / 2 + 73, cy + 1, 102);

        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(16.5 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(m.label, cardX - cardW / 2 + 148, cy + 1, cardW - 172);
        ctx.restore();
      });
    });

    if (!isPortrait) {
      const phX = w * 0.79;
      const phY = h * 0.52;
      withElementTransform(ctx, w, h, project, uid, 'ds-metrics-phone', phX, phY, () => {
        const scrollOff = lerp(0, 70, easeInOutCubic(mP));
        drawBoutiquePhoneMockup(
          ctx,
          phX,
          phY,
          242,
          448,
          project,
          assets,
          obsidian,
          magenta,
          roseGlow,
          bodyFont,
          scrollOff
        );
      });
    }
  }

  // =========================================================================
  // SCENE 5 (pillars): Nos Produits Phares & Tarifs FCFA
  // =========================================================================
  else if (activeSlot.key === 'pillars') {
    ctx.fillStyle = whiteClean;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const pP = progress(p, 0, 1);

    const visX = isPortrait ? w / 2 : w * 0.23;
    const visY = isPortrait ? h * 0.21 : h * 0.52;
    withElementTransform(ctx, w, h, project, uid, 'ds-pillars-card', visX, visY, () => {
      ctx.save();
      const bw = isPortrait ? w * 0.84 : 265;
      const bh = isPortrait ? 130 : 400;
      drawGlassCard(ctx, visX - bw / 2, visY - bh / 2, bw, bh, 24, true, magenta);

      if (gridImg && gridImg.complete && gridImg.naturalWidth > 0 && !isPortrait) {
        drawImageCover(ctx, gridImg, visX - bw / 2 + 10, visY - bh / 2 + 10, bw - 20, bh * 0.52, 18, true);
        drawDjidaLogoBadge(ctx, visX, visY + 72, 68, project, assets.logoImg, obsidian, magenta, displayFont);
        ctx.textAlign = 'center';
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = roseGlow;
        ctx.fillText('20+ PRODUITS EN STOCK', visX, visY + 132);
        ctx.font = `700 11px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Prix doux dès 250 FCFA', visX, visY + 154);
      } else {
        drawDjidaLogoBadge(ctx, visX, visY - 12, 72, project, assets.logoImg, obsidian, magenta, displayFont);
      }
      ctx.restore();
    });

    const listX = isPortrait ? w / 2 : w * 0.64;
    withElementTransform(ctx, w, h, project, uid, 'pillars-headline', listX, h * 0.16, () => {
      ctx.save();
      ctx.font = `800 ${Math.round(25 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || obsidian;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      ctx.fillText(project.pillarsHeadline, isPortrait ? listX : listX - 220, h * 0.16, w * 0.56);
      ctx.restore();
    });

    project.pillars.forEach((pl, idx) => {
      const py = (isPortrait ? h * 0.42 : h * 0.34) + idx * (isPortrait ? 92 : 124);
      const rowP = easeOutExpo(progress(pP, 0.05 + idx * 0.14, 0.36 + idx * 0.14));
      if (rowP <= 0.02) return;

      withElementTransform(ctx, w, h, project, uid, `pillar-title-${idx}`, listX, py, () => {
        ctx.save();
        ctx.globalAlpha *= rowP;
        const cardX = isPortrait ? w * 0.08 : listX - 225;
        const cardW = isPortrait ? w * 0.84 : w * 0.54;
        drawGlassCard(ctx, cardX, py - 44, cardW, 96, 18, false, `${magenta}44`);

        roundRectPath(ctx, cardX + 18, py - 22, 46, 46, 14);
        ctx.fillStyle = idx === 1 ? obsidian : magenta;
        ctx.fill();
        ctx.font = `800 16px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${idx + 1}`, cardX + 41, py + 2);

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(21 * fs)}px ${displayFont}`;
        ctx.fillStyle = customInk || obsidian;
        ctx.fillText(pl.title, cardX + 80, py - 12, cardW - 102);

        ctx.font = `600 ${Math.round(14 * fs)}px ${bodyFont}`;
        ctx.fillStyle = magenta;
        ctx.fillText(pl.subtitle, cardX + 80, py + 18, cardW - 102);
        ctx.restore();
      });
    });
  }

  // =========================================================================
  // SCENE 6 (team): Avis Clients 5★ + Communauté TikTok @queenaidadia
  // =========================================================================
  else if (activeSlot.key === 'team') {
    if (p < 0.44) {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
      ctx.fillStyle = '#facc15';
      ctx.fillText('★ ★ ★ ★ ★   AVIS CLIENT VÉRIFIÉ', w / 2, h * 0.24);
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'team-headline', w / 2, h * 0.5, () => {
        drawKineticWords(
          ctx,
          project.teamHeadline,
          w / 2,
          h * 0.5,
          w * 0.82,
          Math.round(36 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.06
        );
      });
    } else {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const bP = progress(p, 0.44, 1);
      const pct = Math.round(lerp(0, 100, easeOutExpo(progress(bP, 0.04, 0.62))));

      const barW = isPortrait ? w * 0.84 : 600;
      const barY = h * 0.34;

      withElementTransform(ctx, w, h, project, uid, 'ds-social-gauge', w / 2, barY, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(64 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pct}%`, w / 2, barY - 62);

        ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = roseGlow;
        ctx.fillText('SATISFACTION CLIENT · LIVRAISON & QUALITÉ AU RENDEZ-VOUS', w / 2, barY - 26);

        roundRectPath(ctx, w / 2 - barW / 2, barY - 8, barW, 24, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fill();

        const fw = Math.max(24, (barW * pct) / 100);
        roundRectPath(ctx, w / 2 - barW / 2, barY - 8, fw, 24, 12);
        const grad = ctx.createLinearGradient(w / 2 - barW / 2, 0, w / 2 + barW / 2, 0);
        grad.addColorStop(0, magenta);
        grad.addColorStop(1, roseGlow);
        ctx.fillStyle = grad;
        ctx.shadowColor = magenta;
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      });

      project.team.forEach((card, idx) => {
        const px = isPortrait ? w / 2 : w / 2 + (idx === 0 ? -202 : 202);
        const py = isPortrait ? h * 0.64 + idx * 102 : h * 0.69;
        withElementTransform(ctx, w, h, project, uid, `team-${idx}-name`, px, py, () => {
          ctx.save();
          const pw = isPortrait ? w * 0.84 : 374;
          const ph = 118;
          drawGlassCard(ctx, px - pw / 2, py - ph / 2, pw, ph, 22, true, idx === 0 ? magenta : '#25D366');

          if (idx === 0 && tiktokImg && tiktokImg.complete && tiktokImg.naturalWidth > 0) {
            drawImageCover(ctx, tiktokImg, px - pw / 2 + 14, py - 32, 64, 64, 14, true);
          } else {
            roundRectPath(ctx, px - pw / 2 + 14, py - 26, 52, 52, 14);
            ctx.fillStyle = idx === 0 ? magenta : '#25D366';
            ctx.fill();
            ctx.font = `800 13px "JetBrains Mono", monospace`;
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(idx === 0 ? 'TikTok' : 'WA', px - pw / 2 + 40, py + 1);
          }

          const txOff = idx === 0 && tiktokImg && tiktokImg.complete && tiktokImg.naturalWidth > 0 ? 90 : 78;
          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(16 * fs)}px ${displayFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(card.name, px - pw / 2 + txOff, py - 22, pw - txOff - 14);

          ctx.font = `800 11.5px "JetBrains Mono", monospace`;
          ctx.fillStyle = idx === 0 ? roseGlow : '#4ade80';
          ctx.fillText(card.role, px - pw / 2 + txOff, py + 2, pw - txOff - 14);

          ctx.font = `500 12px ${bodyFont}`;
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(card.quote, px - pw / 2 + txOff, py + 26, pw - txOff - 14);
          ctx.restore();
        });
      });
    }
  }

  // =========================================================================
  // SCENE 7 (cta): Commande Directe WhatsApp + TikTok @queenaidadia + Dakar
  // =========================================================================
  else {
    if (p < 0.34) {
      ctx.fillStyle = whiteClean;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const dmP = progress(p, 0, 0.34);

      withElementTransform(ctx, w, h, project, uid, 'ds-cta-pill', w / 2, h * 0.5, () => {
        ctx.save();
        const pop = easeOutBack(progress(dmP, 0, 0.5));
        ctx.translate(w / 2, h * 0.5);
        ctx.scale(pop, pop);

        roundRectPath(ctx, -165, -92, 330, 36, 18);
        ctx.fillStyle = '#25D366';
        ctx.fill();
        ctx.font = `800 12px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#052e16';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('COMMANDE DIRECTE SUR WHATSAPP', 0, -74);

        const pillW = Math.min(w * 0.9, 540);
        drawGlassCard(ctx, -pillW / 2, -38, pillW, 84, 42, false, magenta);
        drawDjidaLogoBadge(ctx, -pillW / 2 + 44, 4, 54, project, assets.logoImg, obsidian, magenta, displayFont);

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(20 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = obsidian;
        ctx.fillText(project.contactPhone || '+221 77 811 96 99', -pillW / 2 + 86, -4, pillW - 150);
        ctx.font = `700 13px ${bodyFont}`;
        ctx.fillStyle = magenta;
        ctx.fillText('@queenaidadia · Réponse immédiate', -pillW / 2 + 86, 20, pillW - 150);

        ctx.beginPath();
        ctx.arc(pillW / 2 - 40, 4, 22, 0, Math.PI * 2);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 17px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('→', pillW / 2 - 40, 5);
        ctx.restore();
      });
    } else {
      drawDjidaBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const finP = progress(p, 0.34, 1);

      drawSparkleStar(ctx, w * 0.14, h * 0.22, 18, 6, time * 1.5, roseGlow);
      drawSparkleStar(ctx, w * 0.86, h * 0.22, 18, 6, -time * 1.5, magenta);

      const pad = Math.min(w, h) * 0.042;
      ctx.save();
      ctx.strokeStyle = `${magenta}99`;
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 20);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'cta-logo', w / 2, h * 0.21, () => {
        ctx.save();
        const lPop = easeOutBack(progress(finP, 0, 0.3));
        ctx.translate(w / 2, h * 0.21);
        ctx.scale(lPop, lPop);
        drawDjidaLogoBadge(
          ctx,
          0,
          0,
          Math.round((isPortrait ? 92 : 112) * fs),
          project,
          assets.logoImg,
          obsidian,
          magenta,
          displayFont
        );
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w / 2, h * 0.45, () => {
        drawKineticWords(
          ctx,
          project.slogan || 'La Rose du Raffinement.',
          w / 2,
          h * 0.43,
          w * 0.84,
          Math.round(44 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + dur * 0.35
        );

        ctx.save();
        ctx.globalAlpha *= easeOutExpo(progress(finP, 0.16, 0.45));
        ctx.font = `600 ${Math.round(15 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.fillText(
          project.ctaHeadline || 'Commandez vos coups de cœur beauté en un message.',
          w / 2,
          h * 0.54,
          w * 0.84
        );
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-button', w / 2, h * 0.67, () => {
        ctx.save();
        const bw = Math.min(w * 0.78, 410);
        const btnScale = easeOutBack(progress(finP, 0.18, 0.5));
        ctx.translate(w / 2, h * 0.67);
        ctx.scale(btnScale, btnScale);
        roundRectPath(ctx, -bw / 2, -27, bw, 54, 27);
        const btnGrad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        btnGrad.addColorStop(0, magenta);
        btnGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = btnGrad;
        ctx.shadowColor = magenta;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = `800 ${Math.round(17 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${project.ctaButtonText} →`, 0, 1, bw - 34);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'cta-phone', w / 2, h * 0.82, () => {
        ctx.save();
        ctx.globalAlpha *= easeOutExpo(progress(finP, 0.24, 0.58));
        ctx.font = `800 ${Math.round(18 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(
          `WhatsApp : ${project.contactPhone}   ·   TikTok : @queenaidadia`,
          w / 2,
          h * 0.79,
          w * 0.88
        );
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = roseGlow;
        ctx.fillText(
          `${project.contactWebsite || 'espace-hady.onrender.com/vitrine-djida-store'} · Dakar, Rufisque`,
          w / 2,
          h * 0.85,
          w * 0.88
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
