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

function drawRenaitreBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  navy: string,
  teal: string,
  gold: string
): void {
  ctx.save();
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, navy);
  bgGrad.addColorStop(1, '#061a38');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft healing emerald & golden light arcs
  for (let i = 0; i < 3; i++) {
    const cx = w * (0.22 + i * 0.28 + Math.sin(time * 0.24 + i * 1.1) * 0.05);
    const cy = h * (0.48 + Math.cos(time * 0.2 + i * 1.5) * 0.14);
    const r = Math.max(w, h) * (0.38 + i * 0.09);
    const col = i % 2 === 0 ? teal : gold;
    const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.7, `${col}26`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawButterflyMotif(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  flapAngle: number,
  teal: string,
  gold: string,
  alpha = 0.22
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha *= alpha;
  const wingSpread = 0.85 + Math.sin(flapAngle) * 0.15;

  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir * wingSpread, 1);

    // Upper wing
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(size * 0.35, -size * 0.72, size * 1.05, -size * 0.56, size * 0.9, -size * 0.04);
    ctx.bezierCurveTo(size * 0.6, size * 0.18, size * 0.2, size * 0.12, 0, 0);
    ctx.fillStyle = teal;
    ctx.fill();

    // Lower wing
    ctx.beginPath();
    ctx.moveTo(0, size * 0.05);
    ctx.bezierCurveTo(size * 0.52, size * 0.08, size * 0.72, size * 0.58, size * 0.24, size * 0.62);
    ctx.bezierCurveTo(size * 0.08, size * 0.52, size * 0.02, size * 0.25, 0, size * 0.05);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawElevatedCard(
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
  ctx.shadowColor = dark ? 'rgba(4, 15, 34, 0.52)' : 'rgba(11, 45, 92, 0.12)';
  ctx.shadowBlur = dark ? 36 : 26;
  ctx.shadowOffsetY = 12;

  roundRectPath(ctx, x, y, w, h, r);
  if (dark) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(15, 52, 102, 0.92)');
    grad.addColorStop(1, 'rgba(8, 28, 60, 0.96)');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#ffffff';
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 1.6;
  ctx.strokeStyle =
    borderColor ?? (dark ? 'rgba(217, 155, 43, 0.36)' : 'rgba(11, 45, 92, 0.12)');
  ctx.stroke();
  ctx.restore();
}

function drawRenaitreLogoMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  project: StudioProject,
  logoImg: HTMLImageElement | null,
  navy: string,
  teal: string,
  gold: string,
  displayFont: string
): void {
  const r = size / 2;
  ctx.save();

  // Outer protective glow ring (Emerald + Gold)
  const halo = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.48);
  halo.addColorStop(0, `${teal}3d`);
  halo.addColorStop(0.6, `${gold}24`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2);
  ctx.fill();

  // Pure white circular badge (matches the official RENAÎTRE circular emblem)
  ctx.shadowColor = 'rgba(11, 45, 92, 0.25)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Dual rim: deep navy + subtle gold hairline
  ctx.lineWidth = Math.max(2.5, size * 0.032);
  ctx.strokeStyle = navy;
  ctx.stroke();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
    ctx.clip();
    const imgRatio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
    const box = r * 1.88;
    let dw = box;
    let dh = box;
    if (imgRatio > 1) dh = box / imgRatio;
    else dw = box * imgRatio;
    ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `800 ${Math.round(size * 0.34)}px ${displayFont}`;
    ctx.fillStyle = navy;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(project.companyName || 'RN'), cx, cy + 2);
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
  const lineH = fontSize * 1.24;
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
      const wStart = start + idx * 0.048;
      const wp = easeOutExpo(progress(time, wStart, wStart + 0.34));
      if (wp > 0.01) {
        const isLast = idx >= words.length - 2 && words.length > 3;
        ctx.save();
        ctx.globalAlpha *= wp;
        ctx.translate(cursorX + width / 2, lineY + lerp(14, 0, wp));
        const sc = lerp(1.06, 1, wp);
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

function drawUnderlineSweep(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  sweepP: number,
  lineColor: string,
  dotColor: string
): void {
  const p = clamp(sweepP);
  if (p <= 0.01) return;
  const curW = width * p;
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3.5;
  ctx.shadowColor = lineColor;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + curW, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + curW, y, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = dotColor;
  ctx.fill();
  ctx.restore();
}

function drawHopeProgressToggle(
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
  ctx.fillStyle = p > 0.5 ? activeColor : '#cbd5e1';
  if (p > 0.5) {
    ctx.shadowColor = activeColor;
    ctx.shadowBlur = 12 * p;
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

function drawPhoneOrientationMockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pw: number,
  ph: number,
  project: StudioProject,
  assets: StudioAssets,
  navy: string,
  teal: string,
  gold: string,
  bodyFont: string,
  scrollOffset = 0
): void {
  const mockUrl = project.mockupImages?.[0];
  const mockImg = mockUrl ? assets.extraImages?.[mockUrl] : undefined;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(11, 45, 92, 0.36)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;

  roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 32);
  ctx.fillStyle = navy;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const ix = -pw / 2 + 10;
  const iy = -ph / 2 + 10;
  const iw = pw - 20;
  const ih = ph - 20;

  if (mockImg && mockImg.complete && mockImg.naturalWidth > 0) {
    drawImageCover(ctx, mockImg, ix, iy, iw, ih, 24, true);
  } else {
    ctx.save();
    roundRectPath(ctx, ix, iy, iw, ih, 24);
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(ix, iy, iw, ih);

    // Top Association RENAÎTRE Header
    ctx.fillStyle = navy;
    ctx.fillRect(ix, iy, iw, 88);
    drawRenaitreLogoMedallion(ctx, cx, iy + 38, 46, project, assets.logoImg, navy, teal, gold, bodyFont);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 11px ${bodyFont}`;
    ctx.textAlign = 'center';
    ctx.fillText('KËRU SOUTURA · ÉCOUTE SÛRE', cx, iy + 74, iw - 20);

    const cards = [
      { title: 'Accueil avec Humanité', desc: 'Sans jugement, respect total', col: teal },
      { title: 'Confidentialité Absolue', desc: 'Votre parole est protégée', col: navy },
      { title: 'Orientation Qualifiée', desc: 'Médicale, psy, sociale & justice', col: gold },
      { title: 'Soutien Communautaire', desc: 'Se relever ensemble', col: teal },
    ];
    cards.forEach((c, idx) => {
      const cyCard = iy + 110 + idx * 72 - scrollOffset;
      roundRectPath(ctx, ix + 14, cyCard, iw - 28, 60, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(11,45,92,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      roundRectPath(ctx, ix + 24, cyCard + 16, 10, 28, 5);
      ctx.fillStyle = c.col;
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.font = `800 12px ${bodyFont}`;
      ctx.fillStyle = navy;
      ctx.fillText(c.title, ix + 44, cyCard + 24, iw - 74);
      ctx.font = `500 10.5px ${bodyFont}`;
      ctx.fillStyle = '#475569';
      ctx.fillText(c.desc, ix + 44, cyCard + 42, iw - 74);
    });
    ctx.restore();
  }

  // Dynamic Island notch
  roundRectPath(ctx, -30, -ph / 2 + 16, 60, 13, 6.5);
  ctx.fillStyle = '#06152c';
  ctx.fill();
  ctx.restore();
}

export function renderRenaitreMasterFrame(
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

  // Official Association RENAÎTRE Colors
  const uid = activeSlot.uid;
  const customSceneBg = project.sceneBgColors?.[uid];
  const navy = customSceneBg || project.bgColor || '#0b2d5c';
  const teal = project.accentColor || '#157a67';
  const gold = project.secondaryColor || '#d99b2b';
  const softWhite = customSceneBg || project.surfaceColor || '#f8fafc';
  const customInk = project.textColor;

  const sceneAlpha =
    Math.min(1, progress(p, 0, 0.08) * 1.4) * (1 - progress(p, 0.94, 1) * 0.2);

  ctx.save();

  // =========================================================================
  // SCENE 1 (hook): Ouverture RENAÎTRE · KËRU SOUTURA – Le lieu sûr pour se relever
  // =========================================================================
  if (activeSlot.key === 'hook') {
    if (p < 0.36) {
      // Crisp bright emblem opening echoing the circular RENAÎTRE logo
      ctx.fillStyle = softWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const opP = progress(p, 0, 0.36);

      // Gentle butterfly motif behind medallion
      drawButterflyMotif(ctx, w / 2, h * 0.36, Math.round(130 * fs), time * 2.2, teal, gold, 0.12);

      withElementTransform(ctx, w, h, project, uid, 'rn-hook-medallion', w / 2, h * 0.37, () => {
        ctx.save();
        const pop = easeOutBack(progress(opP, 0, 0.48));
        ctx.translate(w / 2, h * 0.37);
        ctx.scale(pop, pop);
        drawRenaitreLogoMedallion(
          ctx,
          0,
          0,
          Math.round((isPortrait ? 155 : 185) * fs),
          project,
          assets.logoImg,
          navy,
          teal,
          gold,
          displayFont
        );
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-tag', w / 2, h * 0.66, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(28 * fs)}px ${displayFont}`;
        ctx.fillStyle = customInk || navy;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.companyName || 'ASSOCIATION RENAÎTRE', w / 2, h * 0.63, w * 0.85);

        const pillW = Math.min(w * 0.86, 540);
        roundRectPath(ctx, w / 2 - pillW / 2, h * 0.69, pillW, 40, 20);
        ctx.fillStyle = teal;
        ctx.fill();
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(project.hookTag || 'PROTÉGER • SOUTENIR • ACCOMPAGNER', w / 2, h * 0.69 + 21, pillW - 24);
        ctx.restore();
      });
    } else {
      // Deep Navy sanctuary opening with heartfelt headline + motto bar
      drawRenaitreBackdrop(ctx, w, h, time, navy, teal, gold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const gP = progress(p, 0.36, 1);

      drawButterflyMotif(ctx, w * 0.16, h * 0.22, 65, time * 1.8, teal, gold, 0.16);
      drawButterflyMotif(ctx, w * 0.85, h * 0.24, 58, time * 1.8 + 1.2, gold, teal, 0.15);

      const cw = Math.min(w * 0.88, isPortrait ? 620 : 880);
      const ch = isPortrait ? 315 : 295;
      const cardY = h * 0.43;

      withElementTransform(ctx, w, h, project, uid, 'rn-hook-medallion', w / 2, cardY, () => {
        ctx.save();
        const cardScale = lerp(0.93, 1, easeOutExpo(progress(gP, 0, 0.28)));
        ctx.translate(w / 2, cardY);
        ctx.scale(cardScale, cardScale);
        drawElevatedCard(ctx, -cw / 2, -ch / 2, cw, ch, 26, true, `${gold}66`);
        drawRenaitreLogoMedallion(
          ctx,
          -cw / 2 + 64,
          -ch / 2 + 54,
          68,
          project,
          assets.logoImg,
          navy,
          teal,
          gold,
          displayFont
        );

        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = gold;
        ctx.fillText('KËRU SOUTURA · LE LIEU SÛR', -cw / 2 + 114, -ch / 2 + 46, cw - 150);
        ctx.font = `600 ${Math.round(12 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(project.companyName || 'ASSOCIATION RENAÎTRE', -cw / 2 + 114, -ch / 2 + 68, cw - 150);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-headline', w / 2, cardY + 28, () => {
        drawKineticWords(
          ctx,
          project.hookHeadline,
          w / 2,
          cardY + 26,
          cw * 0.86,
          Math.round(34 * fs),
          displayFont,
          customInk || '#ffffff',
          gold,
          time,
          activeSlot.start + dur * 0.37
        );
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-subline', w / 2, h * 0.78, () => {
        ctx.save();
        const bPop = easeOutBack(progress(gP, 0.22, 0.62));
        const bw = Math.min(w * 0.88, 860);
        ctx.translate(w / 2, h * 0.78);
        ctx.scale(bPop, bPop);
        roundRectPath(ctx, -bw / 2, -32, bw, 64, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = teal;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = `700 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = navy;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.hookSubline, 0, 1, bw - 34);
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 2 (tension): Briser le Silence & l'Isolement
  // =========================================================================
  else if (activeSlot.key === 'tension') {
    if (p < 0.52) {
      ctx.fillStyle = softWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const tP = progress(p, 0, 0.52);

      // Left empathetic statement + underline
      const leftX = isPortrait ? w / 2 : w * 0.3;
      const leftY = isPortrait ? h * 0.27 : h * 0.45;
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', leftX, leftY, () => {
        drawKineticWords(
          ctx,
          project.tensionHeadline,
          leftX,
          leftY,
          isPortrait ? w * 0.84 : w * 0.44,
          Math.round(34 * fs),
          displayFont,
          customInk || navy,
          teal,
          time,
          activeSlot.start + 0.05,
          isPortrait ? 'center' : 'left'
        );
        drawUnderlineSweep(
          ctx,
          isPortrait ? w * 0.16 : leftX,
          leftY + 104,
          isPortrait ? w * 0.68 : w * 0.36,
          easeOutExpo(progress(tP, 0.18, 0.65)),
          teal,
          gold
        );
      });

      // Right card: Safe place visual / uploaded photo or official emblem card
      const rightX = isPortrait ? w / 2 : w * 0.74;
      const rightY = isPortrait ? h * 0.66 : h * 0.5;
      const rw = isPortrait ? w * 0.84 : w * 0.42;
      const rh = isPortrait ? h * 0.34 : h * 0.62;
      withElementTransform(ctx, w, h, project, uid, 'rn-tension-card', rightX, rightY, () => {
        ctx.save();
        drawElevatedCard(ctx, rightX - rw / 2, rightY - rh / 2, rw, rh, 24, true, teal);
        const photo = assets.teamImgs[0];
        if (photo && photo.complete && photo.naturalWidth > 0) {
          drawImageCover(ctx, photo, rightX - rw / 2 + 12, rightY - rh / 2 + 12, rw - 24, rh - 24, 18, false);
        } else {
          drawButterflyMotif(ctx, rightX, rightY - 26, Math.round(74 * fs), time * 2, teal, gold, 0.42);
          ctx.textAlign = 'center';
          ctx.font = `700 13px "JetBrains Mono", monospace`;
          ctx.fillStyle = gold;
          ctx.fillText('ESPACE SÛR & CONFIDENTIEL', rightX, rightY + 46, rw - 36);
          ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText('La parole libère et protège', rightX, rightY + 82, rw - 36);
        }
        ctx.restore();
      });

      // Bottom center transformation pill
      withElementTransform(ctx, w, h, project, uid, 'tension-bad', w / 2, h * 0.85, () => {
        ctx.save();
        const pillW = Math.min(w * 0.88, 520);
        const pillP = easeOutBack(progress(tP, 0.25, 0.72));
        ctx.translate(w / 2, h * 0.85);
        ctx.scale(pillP, pillP);
        roundRectPath(ctx, -pillW / 2, -26, pillW, 52, 26);
        ctx.fillStyle = navy;
        ctx.fill();
        ctx.strokeStyle = gold;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = `800 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.tensionQuoteBad, 0, 1, pillW - 36);
        ctx.restore();
      });
    } else {
      // Deep Navy Shield & Healing Verdict
      drawRenaitreBackdrop(ctx, w, h, time, navy, teal, gold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const vP = progress(p, 0.52, 1);

      // Concentric protective rings (Emerald + Gold)
      ctx.save();
      const radR = Math.min(w, h) * 0.34;
      ctx.strokeStyle = `${teal}66`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, radR * (0.94 + Math.sin(time * 2.2) * 0.04), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `${gold}55`;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, radR * 0.72, time * 0.4, time * 0.4 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w / 2, h * 0.48, () => {
        drawKineticWords(
          ctx,
          project.tensionVerdict,
          w / 2,
          h * 0.48,
          w * 0.78,
          Math.round(38 * fs),
          displayFont,
          customInk || '#ffffff',
          gold,
          time,
          activeSlot.start + dur * 0.53
        );
      });

      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(vP, 0.22, 0.65));
      roundRectPath(ctx, w / 2 - 190, h * 0.74, 380, 38, 19);
      ctx.fillStyle = teal;
      ctx.fill();
      ctx.font = `700 13px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RENAÎTRE · VOUS N’ÊTES PLUS SEUL(E)', w / 2, h * 0.74 + 20);
      ctx.restore();
    }
  }

  // =========================================================================
  // SCENE 3 (solution): Mission & 4 Engagements (Émeraude + Switches d'Espoir)
  // =========================================================================
  else if (activeSlot.key === 'solution') {
    if (p < 0.46) {
      drawRenaitreBackdrop(ctx, w, h, time, navy, teal, gold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const sP = progress(p, 0, 0.46);

      withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w / 2, h * 0.25, () => {
        ctx.save();
        const kw = Math.min(w * 0.88, 660);
        const pop = easeOutBack(progress(sP, 0, 0.42));
        ctx.translate(w / 2, h * 0.25);
        ctx.scale(pop, pop);
        roundRectPath(ctx, -kw / 2, -26, kw, 52, 26);
        ctx.fillStyle = teal;
        ctx.fill();
        ctx.strokeStyle = `${gold}99`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.font = `800 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.solutionKicker, 0, 1, kw - 36);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'solution-headline', w / 2, h * 0.54, () => {
        drawKineticWords(
          ctx,
          project.solutionHeadline,
          w / 2,
          h * 0.54,
          w * 0.82,
          Math.round(38 * fs),
          displayFont,
          customInk || '#ffffff',
          gold,
          time,
          activeSlot.start + 0.08
        );
      });
    } else {
      ctx.fillStyle = softWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const swP = progress(p, 0.46, 1);

      const rawSteps = project.solutionSubline
        .split(/[·•|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const commitments =
        rawSteps.length >= 2
          ? rawSteps.slice(0, 4)
          : [
              '1. Accueil avec humanité',
              '2. Écoute sans jugement',
              '3. Respect de vos décisions',
              '4. Orientation qualifiée',
            ];

      withElementTransform(ctx, w, h, project, uid, 'solution-subline', w / 2, h * 0.5, () => {
        ctx.save();
        const pw = Math.min(w * 0.88, 690);
        const rowH = isPortrait ? 76 : 82;
        const gap = 14;
        const totalH = commitments.length * rowH + (commitments.length - 1) * gap;
        const startY = h * 0.52 - totalH / 2;

        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.round(15 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = teal;
        ctx.fillText('NOS ENGAGEMENTS ENVERS VOUS', w / 2, startY - 34);

        commitments.forEach((step, idx) => {
          const ry = startY + idx * (rowH + gap);
          const slideP = easeOutExpo(progress(swP, idx * 0.1, 0.36 + idx * 0.1));
          const toggleOn = easeOutExpo(progress(swP, 0.24 + idx * 0.12, 0.54 + idx * 0.12));

          ctx.save();
          ctx.globalAlpha *= slideP;
          drawElevatedCard(ctx, w / 2 - pw / 2, ry, pw, rowH, 18, false, `${teal}55`);

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(21 * fs)}px ${displayFont}`;
          ctx.fillStyle = customInk || navy;
          ctx.textBaseline = 'middle';
          ctx.fillText(step, w / 2 - pw / 2 + 28, ry + rowH / 2, pw - 140);

          drawHopeProgressToggle(ctx, w / 2 + pw / 2 - 96, ry + rowH / 2 - 17, 68, 34, toggleOn, teal);
          ctx.restore();
        });
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 4 (metrics): Nos 6 Valeurs Fondamentales + Garanties + Aperçu Mobile
  // =========================================================================
  else if (activeSlot.key === 'metrics') {
    ctx.fillStyle = softWhite;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const mP = progress(p, 0, 1);

    const leftX = isPortrait ? w / 2 : w * 0.37;
    withElementTransform(ctx, w, h, project, uid, 'metrics-headline', leftX, h * 0.14, () => {
      ctx.save();
      ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = teal;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      const tx = isPortrait ? leftX : leftX - (w * 0.29);
      ctx.fillText('NOS 6 VALEURS : DIGNITÉ · SOLIDARITÉ · ÉCOUTE · CONFIDENTIALITÉ · ENGAGEMENT · RESPECT', tx, h * 0.11, w * 0.62);

      ctx.font = `800 ${Math.round(28 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || navy;
      ctx.fillText(project.metricsHeadline, tx, h * 0.165, isPortrait ? w * 0.88 : w * 0.56);
      ctx.restore();
    });

    // 3 Metric / Guarantee Cards
    const cardW = isPortrait ? w * 0.86 : w * 0.54;
    const cardX = isPortrait ? w / 2 : w * 0.36;
    project.metrics.forEach((m, idx) => {
      const cy = (isPortrait ? h * 0.31 : h * 0.35) + idx * (isPortrait ? 96 : 122);
      const cPop = easeOutExpo(progress(mP, 0.06 + idx * 0.14, 0.38 + idx * 0.14));
      if (cPop <= 0.02) return;

      withElementTransform(ctx, w, h, project, uid, `metric-${idx}`, cardX, cy, () => {
        ctx.save();
        ctx.globalAlpha *= cPop;
        const barColors = [navy, teal, gold];
        const badgeCol = barColors[idx % 3];
        drawElevatedCard(ctx, cardX - cardW / 2, cy - 44, cardW, 92, 20, true, `${badgeCol}88`);

        roundRectPath(ctx, cardX - cardW / 2 + 16, cy - 26, 108, 52, 14);
        ctx.fillStyle = badgeCol === navy ? teal : badgeCol;
        ctx.fill();
        ctx.font = `800 ${Math.round(24 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.value, cardX - cardW / 2 + 70, cy + 1, 96);

        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(16.5 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(m.label, cardX - cardW / 2 + 142, cy + 1, cardW - 166);
        ctx.restore();
      });
    });

    // Right 3D Phone Mockup (desktop)
    if (!isPortrait) {
      const phX = w * 0.79;
      const phY = h * 0.52;
      withElementTransform(ctx, w, h, project, uid, 'rn-metrics-phone', phX, phY, () => {
        const scrollOff = lerp(0, 68, easeInOutCubic(mP));
        drawPhoneOrientationMockup(ctx, phX, phY, 236, 440, project, assets, navy, teal, gold, bodyFont, scrollOff);
      });
    }
  }

  // =========================================================================
  // SCENE 5 (pillars): Nos Domaines d'Intervention
  // =========================================================================
  else if (activeSlot.key === 'pillars') {
    ctx.fillStyle = softWhite;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const pP = progress(p, 0, 1);

    // Left Brand Medallion Pillar Card
    const visX = isPortrait ? w / 2 : w * 0.23;
    const visY = isPortrait ? h * 0.21 : h * 0.52;
    withElementTransform(ctx, w, h, project, uid, 'rn-pillars-card', visX, visY, () => {
      ctx.save();
      const bw = isPortrait ? w * 0.82 : 258;
      const bh = isPortrait ? 132 : 395;
      drawElevatedCard(ctx, visX - bw / 2, visY - bh / 2, bw, bh, 24, true, teal);
      drawRenaitreLogoMedallion(
        ctx,
        visX,
        visY - (isPortrait ? 12 : 42),
        Math.round((isPortrait ? 64 : 108) * fs),
        project,
        assets.logoImg,
        navy,
        teal,
        gold,
        displayFont
      );
      if (!isPortrait) {
        ctx.textAlign = 'center';
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = gold;
        ctx.fillText('PROTÉGER • SOUTENIR', visX, visY + 56);
        ctx.fillText('ACCOMPAGNER', visX, visY + 78);

        roundRectPath(ctx, visX - 88, visY + 104, 176, 34, 17);
        ctx.fillStyle = teal;
        ctx.fill();
        ctx.font = `700 11px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('KËRU SOUTURA', visX, visY + 122);
      }
      ctx.restore();
    });

    const listX = isPortrait ? w / 2 : w * 0.64;
    withElementTransform(ctx, w, h, project, uid, 'pillars-headline', listX, h * 0.16, () => {
      ctx.save();
      ctx.font = `800 ${Math.round(25 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || navy;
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
        const cols = [navy, teal, gold];
        const accent = cols[idx % 3];
        drawElevatedCard(ctx, cardX, py - 44, cardW, 96, 18, false, `${accent}55`);

        roundRectPath(ctx, cardX + 18, py - 22, 46, 46, 14);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.font = `800 16px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${idx + 1}`, cardX + 41, py + 2);

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(21 * fs)}px ${displayFont}`;
        ctx.fillStyle = customInk || navy;
        ctx.fillText(pl.title, cardX + 80, py - 12, cardW - 102);

        ctx.font = `500 ${Math.round(14 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#475569';
        ctx.fillText(pl.subtitle, cardX + 80, py + 18, cardW - 102);
        ctx.restore();
      });
    });
  }

  // =========================================================================
  // SCENE 6 (team): Force Collective, Pôles & Soutien Communautaire
  // =========================================================================
  else if (activeSlot.key === 'team') {
    if (p < 0.42) {
      drawRenaitreBackdrop(ctx, w, h, time, navy, teal, gold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      drawButterflyMotif(ctx, w / 2, h * 0.48, Math.round(160 * fs), time * 1.6, teal, gold, 0.14);

      withElementTransform(ctx, w, h, project, uid, 'team-headline', w / 2, h * 0.47, () => {
        drawKineticWords(
          ctx,
          project.teamHeadline,
          w / 2,
          h * 0.46,
          w * 0.82,
          Math.round(40 * fs),
          displayFont,
          customInk || '#ffffff',
          gold,
          time,
          activeSlot.start + 0.06
        );
        drawUnderlineSweep(
          ctx,
          w * 0.25,
          h * 0.64,
          w * 0.5,
          easeOutExpo(progress(p, 0.14, 0.38)),
          teal,
          gold
        );
      });
    } else {
      ctx.fillStyle = softWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const bP = progress(p, 0.42, 1);
      const pct = Math.round(lerp(0, 100, easeOutExpo(progress(bP, 0.04, 0.65))));

      const barW = isPortrait ? w * 0.84 : 620;
      const barY = h * 0.35;

      withElementTransform(ctx, w, h, project, uid, 'rn-solidarity-gauge', w / 2, barY, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(68 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = navy;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pct}%`, w / 2, barY - 64);

        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = teal;
        ctx.fillText('ENGAGÉS POUR LA DIGNITÉ & LA RÉHABILITATION', w / 2, barY - 28);

        roundRectPath(ctx, w / 2 - barW / 2, barY - 8, barW, 24, 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();

        const fw = Math.max(24, (barW * pct) / 100);
        roundRectPath(ctx, w / 2 - barW / 2, barY - 8, fw, 24, 12);
        const grad = ctx.createLinearGradient(w / 2 - barW / 2, 0, w / 2 + barW / 2, 0);
        grad.addColorStop(0, navy);
        grad.addColorStop(0.55, teal);
        grad.addColorStop(1, gold);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      project.team.forEach((poleCard, idx) => {
        const px = isPortrait ? w / 2 : w / 2 + (idx === 0 ? -198 : 198);
        const py = isPortrait ? h * 0.64 + idx * 102 : h * 0.69;
        withElementTransform(ctx, w, h, project, uid, `team-${idx}-name`, px, py, () => {
          ctx.save();
          const pw = isPortrait ? w * 0.84 : 368;
          const ph = 114;
          const badgeColor = idx === 0 ? teal : gold;
          drawElevatedCard(ctx, px - pw / 2, py - ph / 2, pw, ph, 20, false, `${badgeColor}66`);

          roundRectPath(ctx, px - pw / 2 + 16, py - 24, 48, 48, 14);
          ctx.fillStyle = navy;
          ctx.fill();
          ctx.font = `800 15px "JetBrains Mono", monospace`;
          ctx.fillStyle = gold;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(idx === 0 ? 'ÉCOUTE' : 'RELAIS', px - pw / 2 + 40, py + 1, 42);

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(16 * fs)}px ${displayFont}`;
          ctx.fillStyle = navy;
          ctx.fillText(poleCard.name, px - pw / 2 + 78, py - 22, pw - 96);

          ctx.font = `700 12px "JetBrains Mono", monospace`;
          ctx.fillStyle = teal;
          ctx.fillText(poleCard.role, px - pw / 2 + 78, py + 1, pw - 96);

          ctx.font = `500 12px ${bodyFont}`;
          ctx.fillStyle = '#475569';
          ctx.fillText(poleCard.quote, px - pw / 2 + 78, py + 24, pw - 96);
          ctx.restore();
        });
      });
    }
  }

  // =========================================================================
  // SCENE 7 (cta): APPEL DU CŒUR FINAL — « Vous qui souffrez, vous qui vivez l'enfer : vous êtes les bienvenu(e)s »
  // =========================================================================
  else {
    if (p < 0.28) {
      // Soft light transition: warm reassurance badge before deep finale
      ctx.fillStyle = softWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const tP = progress(p, 0, 0.28);

      drawButterflyMotif(ctx, w / 2, h * 0.44, Math.round(110 * fs), time * 2, teal, gold, 0.16);

      withElementTransform(ctx, w, h, project, uid, 'rn-cta-warmpill', w / 2, h * 0.46, () => {
        ctx.save();
        const pop = easeOutBack(progress(tP, 0, 0.55));
        ctx.translate(w / 2, h * 0.46);
        ctx.scale(pop, pop);

        roundRectPath(ctx, -180, -108, 360, 38, 19);
        ctx.fillStyle = teal;
        ctx.fill();
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NE RESTEZ PLUS DANS LE SILENCE', 0, -89);

        const pillW = Math.min(w * 0.9, 640);
        drawElevatedCard(ctx, -pillW / 2, -46, pillW, 118, 26, false, gold);
        drawRenaitreLogoMedallion(
          ctx,
          -pillW / 2 + 58,
          13,
          68,
          project,
          assets.logoImg,
          navy,
          teal,
          gold,
          displayFont
        );

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
        ctx.fillStyle = navy;
        ctx.fillText('Këru Soutura vous ouvre ses portes.', -pillW / 2 + 112, -2, pillW - 140);
        ctx.font = `600 ${Math.round(14 * fs)}px ${bodyFont}`;
        ctx.fillStyle = teal;
        ctx.fillText('Écoute bienveillante · Confidentialité · Protection', -pillW / 2 + 112, 30, pillW - 140);
        ctx.restore();
      });
    } else {
      // Deep Sanctuary Navy + Emerald + Golden Hope Finale with explicit Welcome Call
      drawRenaitreBackdrop(ctx, w, h, time, navy, teal, gold);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const finP = progress(p, 0.28, 1);

      // Gentle butterfly & soft halo
      drawButterflyMotif(ctx, w * 0.14, h * 0.24, 62, time * 1.5, teal, gold, 0.18);
      drawButterflyMotif(ctx, w * 0.86, h * 0.24, 62, time * 1.5 + 1.5, gold, teal, 0.18);

      // Sanctuary Border Frame (Gold & Emerald double frame)
      const pad = Math.min(w, h) * 0.04;
      ctx.save();
      ctx.strokeStyle = `${gold}99`;
      ctx.lineWidth = 2;
      roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 20);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'cta-logo', w / 2, h * 0.18, () => {
        ctx.save();
        const lPop = easeOutBack(progress(finP, 0, 0.28));
        ctx.translate(w / 2, h * 0.18);
        ctx.scale(lPop, lPop);
        drawRenaitreLogoMedallion(
          ctx,
          0,
          0,
          Math.round((isPortrait ? 86 : 104) * fs),
          project,
          assets.logoImg,
          navy,
          teal,
          gold,
          displayFont
        );
        ctx.restore();
      });

      // Heartfelt direct welcome message for everyone who is suffering
      withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w / 2, h * 0.42, () => {
        drawKineticWords(
          ctx,
          project.ctaHeadline ||
            'À vous qui souffrez, à vous qui vivez l’enfer : vous êtes les bienvenu(e)s ici.',
          w / 2,
          h * 0.39,
          w * 0.84,
          Math.round((isPortrait ? 28 : 34) * fs),
          displayFont,
          customInk || '#ffffff',
          gold,
          time,
          activeSlot.start + dur * 0.29
        );

        ctx.save();
        ctx.globalAlpha *= easeOutExpo(progress(finP, 0.16, 0.45));
        ctx.font = `600 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#d1fae5';
        ctx.textAlign = 'center';
        ctx.fillText(
          project.slogan ||
            'Këru Soutura est votre refuge sûr pour souffler, parler sans jugement et vous relever.',
          w / 2,
          h * 0.54,
          w * 0.84
        );
        ctx.restore();
      });

      // Warm Gold & Emerald Call-to-action pill
      withElementTransform(ctx, w, h, project, uid, 'cta-button', w / 2, h * 0.67, () => {
        ctx.save();
        const bw = Math.min(w * 0.78, 430);
        const btnScale = easeOutBack(progress(finP, 0.18, 0.5));
        ctx.translate(w / 2, h * 0.67);
        ctx.scale(btnScale, btnScale);
        roundRectPath(ctx, -bw / 2, -27, bw, 54, 27);
        const btnGrad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        btnGrad.addColorStop(0, gold);
        btnGrad.addColorStop(1, '#f3b744');
        ctx.fillStyle = btnGrad;
        ctx.fill();

        ctx.font = `800 ${Math.round(17 * fs)}px ${bodyFont}`;
        ctx.fillStyle = navy;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${project.ctaButtonText} →`, 0, 1, bw - 34);
        ctx.restore();
      });

      // Clear accessible helplines from the PDF
      withElementTransform(ctx, w, h, project, uid, 'cta-phone', w / 2, h * 0.81, () => {
        ctx.save();
        ctx.globalAlpha *= easeOutExpo(progress(finP, 0.24, 0.58));
        ctx.font = `800 ${Math.round(21 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(
          `📞 ${project.contactPhone || '75 776 73 41  •  78 404 41 77'}`,
          w / 2,
          h * 0.79,
          w * 0.88
        );
        ctx.font = `700 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = gold;
        ctx.fillText(
          `${project.companyName || 'ASSOCIATION RENAÎTRE'}  ·  ${project.contactWebsite || 'KËRU SOUTURA – LE LIEU SÛR POUR SE RELEVER'}`,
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
