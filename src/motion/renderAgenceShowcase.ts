import {
  drawBackgroundMediaLayer,
  getBodyFont,
  getDisplayFont,
  getElementTransform,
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

export type AgenceAssets = StudioAssets;

function hexLuminance(hex: string): number {
  const c = hex.replace('#', '');
  if (c.length !== 6) return 0.1;
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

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

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  zoom = 1
): void {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.clip();
  const ir = img.width / Math.max(1, img.height);
  const br = w / Math.max(1, h);
  let dw = w * zoom;
  let dh = h * zoom;
  if (ir > br) {
    dh = h * zoom;
    dw = dh * ir;
  } else {
    dw = w * zoom;
    dh = dw / ir;
  }
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) * 0.28;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawFourPointStar(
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
  ctx.fill();
  ctx.restore();
}

function drawInlineBadgeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  mode: 'printer' | 'laptop',
  primaryColor: string,
  accentColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (mode === 'printer') {
    // Stylized print/ink drop badge matching frame 00:01
    roundRectPath(ctx, -size * 0.48, -size * 0.42, size * 0.96, size * 0.84, size * 0.22);
    ctx.fillStyle = primaryColor;
    ctx.fill();
    roundRectPath(ctx, -size * 0.26, -size * 0.56, size * 0.52, size * 0.22, 4);
    ctx.fillStyle = accentColor;
    ctx.fill();
    roundRectPath(ctx, -size * 0.26, size * 0.1, size * 0.52, size * 0.42, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else {
    // Stylized designer laptop icon matching frame 00:03
    roundRectPath(ctx, -size * 0.46, -size * 0.4, size * 0.92, size * 0.64, size * 0.14);
    ctx.fillStyle = primaryColor;
    ctx.fill();
    roundRectPath(ctx, -size * 0.22, -size * 0.2, size * 0.44, size * 0.26, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    roundRectPath(ctx, -size * 0.62, size * 0.3, size * 1.24, size * 0.14, 4);
    ctx.fillStyle = accentColor;
    ctx.fill();
  }
  ctx.restore();
}

function drawColorPixelLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  project: StudioProject,
  logoImg: HTMLImageElement | null,
  heroBlue: string,
  heroRed: string,
  midGrad: string,
  displayFont: string,
  textColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const box = 114;
    const ir = logoImg.width / Math.max(1, logoImg.height);
    const dw = ir >= 1 ? box : box * ir;
    const dh = ir >= 1 ? box / ir : box;
    ctx.drawImage(logoImg, -dw / 2, -dh / 2 - 14, dw, dh);
  } else {
    // 3 playful pixel blocks signature
    const sq = 16;
    roundRectPath(ctx, -30, -58, sq, sq, 3);
    ctx.fillStyle = heroRed;
    ctx.fill();
    roundRectPath(ctx, -9, -66, sq, sq, 3);
    ctx.fillStyle = midGrad;
    ctx.fill();
    roundRectPath(ctx, 12, -54, sq, sq, 3);
    ctx.fillStyle = '#facc15';
    ctx.fill();

    ctx.font = `800 52px ${displayFont}`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(project.companyName, 0, -2, 540);
  }
  ctx.restore();
}

function drawKineticTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  color: string,
  accentColor: string,
  displayFont: string,
  time: number,
  start: number,
  align: 'left' | 'center' = 'center'
): void {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  ctx.save();
  ctx.font = `800 ${fontSize}px ${displayFont}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceW = fontSize * 0.28;
  const lineH = fontSize * 1.18;
  const lines: { items: { w: string; idx: number; width: number }[]; width: number }[] = [];
  let cur: { w: string; idx: number; width: number }[] = [];
  let curW = 0;

  words.forEach((w, idx) => {
    const ww = ctx.measureText(w).width;
    const need = cur.length > 0 ? ww + spaceW : ww;
    if (cur.length > 0 && curW + need > maxWidth) {
      lines.push({ items: cur, width: curW });
      cur = [{ w, idx, width: ww }];
      curW = ww;
    } else {
      cur.push({ w, idx, width: ww });
      curW += need;
    }
  });
  if (cur.length > 0) lines.push({ items: cur, width: curW });

  const totalH = lines.length * lineH;
  const startY = y - totalH / 2 + lineH / 2;

  lines.forEach((line, lIdx) => {
    const ly = startY + lIdx * lineH;
    let cx = align === 'center' ? x - line.width / 2 : x;

    line.items.forEach(({ w, idx, width }) => {
      const wStart = start + idx * 0.045;
      const p = easeOutExpo(progress(time, wStart, wStart + 0.26));
      if (p > 0.01) {
        const isLast = idx >= words.length - 2;
        const sc = lerp(1.16, 1, p);
        const dy = lerp(12, 0, p);
        ctx.save();
        ctx.globalAlpha *= p;
        ctx.translate(cx + width / 2, ly + dy);
        ctx.scale(sc, sc);
        ctx.fillStyle = isLast && words.length > 2 ? accentColor : color;
        ctx.fillText(w, -width / 2, 0);
        ctx.restore();
      }
      cx += width + spaceW;
    });
  });

  ctx.restore();
}

function getMockupImg(
  project: StudioProject,
  assets: AgenceAssets,
  idx: 0 | 1 | 2
): HTMLImageElement | null {
  const url = project.mockupImages?.[idx];
  if (url && assets.extraImages?.[url]?.complete && assets.extraImages[url].naturalWidth > 0) {
    return assets.extraImages[url];
  }
  return null;
}

function drawPhoneMockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phoneW: number,
  phoneH: number,
  project: StudioProject,
  assets: AgenceAssets,
  heroBlue: string,
  heroRed: string,
  bodyFont: string,
  scrollOffset: number,
  mode: 'services' | 'portfolio'
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;

  // Outer titanium white chassis
  roundRectPath(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, phoneW * 0.14);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  // Inner bezel
  const pad = phoneW * 0.04;
  const scrW = phoneW - pad * 2;
  const scrH = phoneH - pad * 2;
  const scrX = -scrW / 2;
  const scrY = -scrH / 2;

  roundRectPath(ctx, scrX, scrY, scrW, scrH, phoneW * 0.11);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Screen content (scrolls smoothly)
  ctx.save();
  ctx.translate(0, -scrollOffset);

  // Top App Banner
  ctx.fillStyle = mode === 'services' ? heroRed : heroBlue;
  ctx.fillRect(scrX, scrY, scrW, scrH * 0.25);

  ctx.textAlign = 'left';
  ctx.font = `800 ${Math.round(phoneW * 0.065)}px ${bodyFont}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(project.companyName, scrX + 16, scrY + scrH * 0.12, scrW - 32);

  ctx.font = `500 ${Math.round(phoneW * 0.042)}px ${bodyFont}`;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(
    mode === 'services' ? 'Nos Prestations & Tarifs' : 'Réalisations & Projets',
    scrX + 16,
    scrY + scrH * 0.19,
    scrW - 32
  );

  if (mode === 'services') {
    const cardsY = scrY + scrH * 0.29;
    const gap = 10;
    const cellW = (scrW - 32 - gap) / 2;
    const cellH = scrH * 0.12;
    const gridMetrics = [
      project.metrics[0],
      project.metrics[1],
      project.metrics[2],
      { value: '100%', label: 'Sur mesure' },
    ];
    gridMetrics.forEach((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const gx = scrX + 16 + col * (cellW + gap);
      const gy = cardsY + row * (cellH + gap);
      roundRectPath(ctx, gx, gy, cellW, cellH, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = `800 ${Math.round(phoneW * 0.08)}px ${bodyFont}`;
      ctx.fillStyle = heroBlue;
      ctx.fillText(m.value, gx + 10, gy + cellH * 0.42, cellW - 16);

      ctx.font = `600 ${Math.round(phoneW * 0.038)}px ${bodyFont}`;
      ctx.fillStyle = '#475569';
      ctx.fillText(m.label, gx + 10, gy + cellH * 0.74, cellW - 16);
    });

    // Optional uploaded mockup preview inside featured service card
    const featuredImg = getMockupImg(project, assets, 0);
    if (featuredImg) {
      const imgY = cardsY + 2 * (cellH + gap) + 12;
      drawCoverImage(ctx, featuredImg, scrX + 16, imgY, scrW - 32, scrH * 0.19, 12);
    }

    project.pillars.forEach((pl, idx) => {
      const baseOff = featuredImg ? scrH * 0.21 : 0;
      const py = cardsY + 2 * (cellH + gap) + 14 + baseOff + idx * (scrH * 0.155);
      roundRectPath(ctx, scrX + 16, py, scrW - 32, scrH * 0.13, 12);
      ctx.fillStyle = idx === 0 ? '#eff6ff' : '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? `${heroBlue}55` : '#e2e8f0';
      ctx.stroke();

      ctx.font = `700 ${Math.round(phoneW * 0.05)}px ${bodyFont}`;
      ctx.fillStyle = '#0f172a';
      ctx.fillText(pl.title, scrX + 28, py + scrH * 0.05, scrW - 56);
      ctx.font = `500 ${Math.round(phoneW * 0.038)}px ${bodyFont}`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(pl.subtitle, scrX + 28, py + scrH * 0.095, scrW - 56);
    });
  } else {
    // Portfolio realization cards (with custom uploaded mockup images when provided!)
    const startY = scrY + scrH * 0.29;
    const cardColors = [heroRed, heroBlue, project.secondaryColor || '#f59e0b'];
    project.pillars.forEach((pl, idx) => {
      const py = startY + idx * (scrH * 0.24);
      roundRectPath(ctx, scrX + 16, py, scrW - 32, scrH * 0.21, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      const customImg = getMockupImg(project, assets, (idx % 3) as 0 | 1 | 2);
      if (customImg) {
        drawCoverImage(ctx, customImg, scrX + 24, py + 10, scrW - 48, scrH * 0.11, 8);
      } else {
        roundRectPath(ctx, scrX + 24, py + 10, scrW - 48, scrH * 0.11, 8);
        ctx.fillStyle = cardColors[idx % cardColors.length];
        ctx.fill();

        ctx.font = `800 ${Math.round(phoneW * 0.052)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(pl.title, scrX + 34, py + scrH * 0.06, scrW - 68);
      }

      ctx.font = `700 ${Math.round(phoneW * 0.044)}px ${bodyFont}`;
      ctx.fillStyle = '#0f172a';
      ctx.fillText(pl.title, scrX + 24, py + scrH * 0.155, scrW - 48);

      ctx.font = `500 ${Math.round(phoneW * 0.036)}px ${bodyFont}`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(pl.subtitle, scrX + 24, py + scrH * 0.19, scrW - 48);
    });
  }

  ctx.restore();

  // Dynamic Island pill at top
  roundRectPath(ctx, -phoneW * 0.16, scrY + 10, phoneW * 0.32, 14, 7);
  ctx.fillStyle = '#09090b';
  ctx.fill();

  // Signature floating green WhatsApp CTA badge
  ctx.beginPath();
  ctx.arc(scrX + scrW - 26, scrY + scrH - 28, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#22c55e';
  ctx.fill();
  ctx.font = `800 13px ${bodyFont}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✓', scrX + scrW - 26, scrY + scrH - 27);

  ctx.restore();
}

function drawMacBookAndPhoneMockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  laptopW: number,
  project: StudioProject,
  assets: AgenceAssets,
  heroBlue: string,
  heroRed: string,
  bodyFont: string,
  localProgress: number
): void {
  const laptopH = laptopW * 0.62;

  ctx.save();
  ctx.translate(cx, cy);

  // 1. MacBook Screen Chassis
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;
  roundRectPath(ctx, -laptopW / 2, -laptopH / 2, laptopW, laptopH, 16);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Inner Laptop Display
  const pad = 12;
  const sw = laptopW - pad * 2;
  const sh = laptopH - pad * 2;
  const sx = -sw / 2;
  const sy = -sh / 2;

  ctx.save();
  roundRectPath(ctx, sx, sy, sw, sh, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Top nav inside MacBook screen
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx, sy, sw, 36);
  ctx.font = `800 13px ${bodyFont}`;
  ctx.fillStyle = heroBlue;
  ctx.textAlign = 'left';
  ctx.fillText(project.companyName, sx + 16, sy + 22);

  roundRectPath(ctx, sx + sw - 124, sy + 8, 110, 20, 6);
  ctx.fillStyle = heroRed;
  ctx.fill();
  ctx.font = `700 10px ${bodyFont}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('Devis gratuit', sx + sw - 69, sy + 21);

  const bodyY = sy + 42;
  const bodyH = sh - 50;

  // First sub-beat: Catalogue / Formations banner (0..0.46)
  // Second sub-beat: Interactive Devis Form (0.46..1)
  const formBlend = easeInOutCubic(progress(localProgress, 0.42, 0.56));

  if (formBlend < 0.99) {
    ctx.save();
    ctx.globalAlpha = 1 - formBlend;
    // Hero banner
    const heroImg = getMockupImg(project, assets, 1) ?? assets.teamImgs[1] ?? assets.teamImgs[0];
    roundRectPath(ctx, sx + 14, bodyY, sw - 28, bodyH * 0.48, 10);
    ctx.fillStyle = heroBlue;
    ctx.fill();
    if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
      drawCoverImage(ctx, heroImg, sx + 14, bodyY, sw - 28, bodyH * 0.48, 10);
      ctx.fillStyle = 'rgba(10, 20, 48, 0.45)';
      roundRectPath(ctx, sx + 14, bodyY, sw - 28, bodyH * 0.48, 10);
      ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.font = `800 16px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(project.slogan || project.companyName, sx + 28, bodyY + bodyH * 0.24, sw - 56);
    ctx.font = `500 11px ${bodyFont}`;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillText(project.sector, sx + 28, bodyY + bodyH * 0.37, sw - 56);

    // 3 cards below hero
    const cw = (sw - 48) / 3;
    project.pillars.forEach((pl, i) => {
      const px = sx + 14 + i * (cw + 10);
      const py = bodyY + bodyH * 0.54;
      roundRectPath(ctx, px, py, cw, bodyH * 0.42, 8);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      roundRectPath(ctx, px + 8, py + 8, cw - 16, 26, 5);
      ctx.fillStyle = i === 0 ? heroBlue : i === 1 ? heroRed : project.secondaryColor || '#f59e0b';
      ctx.fill();

      ctx.font = `700 11px ${bodyFont}`;
      ctx.fillStyle = '#0f172a';
      ctx.fillText(pl.title, px + 8, py + 50, cw - 16);
      ctx.font = `500 9px ${bodyFont}`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(pl.subtitle, px + 8, py + 66, cw - 16);
    });
    ctx.restore();
  }

  if (formBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = formBlend;
    const colW = (sw - 36) / 2;

    // Left: Interactive Devis Form
    roundRectPath(ctx, sx + 14, bodyY, colW, bodyH, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `800 14px ${bodyFont}`;
    ctx.fillStyle = '#0f172a';
    ctx.fillText(project.ctaButtonText, sx + 26, bodyY + 26, colW - 24);

    const fill1 = progress(localProgress, 0.52, 0.72);
    const fill2 = progress(localProgress, 0.65, 0.85);
    [
      { label: project.contactEmail, p: fill1, yOff: 48 },
      { label: project.contactPhone, p: fill2, yOff: 84 },
    ].forEach((row) => {
      roundRectPath(ctx, sx + 26, bodyY + row.yOff, colW - 24, 24, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.stroke();
      const chars = Math.floor(row.label.length * row.p);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#334155';
      ctx.fillText(row.label.slice(0, chars), sx + 34, bodyY + row.yOff + 15, colW - 38);
    });

    roundRectPath(ctx, sx + 26, bodyY + 122, colW - 24, 28, 6);
    ctx.fillStyle = heroRed;
    ctx.fill();
    ctx.font = `700 11px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('Envoyer la demande →', sx + 26 + (colW - 24) / 2, bodyY + 139);

    // Right: Team / Mockup card
    const rx = sx + 22 + colW;
    const rightImg = getMockupImg(project, assets, 2) ?? assets.teamImgs[0];
    if (rightImg && rightImg.complete && rightImg.naturalWidth > 0) {
      drawCoverImage(ctx, rightImg, rx, bodyY, colW, bodyH * 0.62, 10, 1.05);
    } else {
      roundRectPath(ctx, rx, bodyY, colW, bodyH * 0.62, 10);
      ctx.fillStyle = heroBlue;
      ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.font = `700 12px ${bodyFont}`;
    ctx.fillStyle = '#0f172a';
    ctx.fillText(project.team[0].name, rx + 4, bodyY + bodyH * 0.74, colW - 8);
    ctx.font = `500 10px ${bodyFont}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(project.team[0].role, rx + 4, bodyY + bodyH * 0.87, colW - 8);
    ctx.restore();
  }

  ctx.restore();

  // Aluminum MacBook Base lip
  roundRectPath(ctx, -laptopW * 0.57, laptopH / 2 - 2, laptopW * 1.14, 18, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  roundRectPath(ctx, -laptopW * 0.1, laptopH / 2 - 2, laptopW * 0.2, 6, 3);
  ctx.fillStyle = '#94a3b8';
  ctx.fill();

  // 2. Overlapping iPhone on the Left
  const miniPhoneW = laptopW * 0.25;
  const miniPhoneH = miniPhoneW * 2.02;
  drawPhoneMockup(
    ctx,
    -laptopW * 0.45,
    laptopH * 0.12,
    miniPhoneW,
    miniPhoneH,
    project,
    assets,
    heroBlue,
    heroRed,
    bodyFont,
    localProgress * 45,
    'portfolio'
  );

  ctx.restore();
}

export function renderAgenceShowcaseFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: AgenceAssets,
  showSubtitles: boolean
): void {
  let activeSlot = slots[0];
  for (let i = slots.length - 1; i >= 0; i--) {
    if (time >= slots[i].start) {
      activeSlot = slots[i];
      break;
    }
  }

  const isPortrait = h > w;
  const isSquare = Math.abs(w - h) < 20;
  const fontScale = isPortrait ? 0.78 : isSquare ? 0.92 : 1;
  const uid = activeSlot.uid;

  const displayFont = getDisplayFont(project.fontPairing);
  const bodyFont = getBodyFont(project.fontPairing);

  // 100% Editable Palette: honors every color the user chooses
  const heroBlue = project.bgColor || '#0b57ff';
  const heroRed = project.accentColor || '#dc1420';
  const midGrad = project.secondaryColor || '#9333ea';
  const studioWhite = project.surfaceColor || '#f8fafc';
  const isSurfaceLight = hexLuminance(studioWhite) > 0.42;
  const inkDark = project.textColor
    ? project.textColor
    : isSurfaceLight
    ? '#0f172a'
    : '#ffffff';
  const inkLight = project.textColor && hexLuminance(project.textColor) > 0.45
    ? project.textColor
    : '#ffffff';

  const localStart = activeSlot.start;
  const slotDur = Math.max(0.5, activeSlot.end - activeSlot.start);
  const localT = time - localStart;
  const localP = clamp(localT / slotDur, 0, 1);

  // ==================== 1. HOOK (White Kinetic Opener A -> Kinetic Opener B) ====================
  if (activeSlot.key === 'hook') {
    ctx.fillStyle = studioWhite;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    const hasSubline = project.hookSubline.trim().length > 0;
    const phaseB = hasSubline && localP >= 0.48;

    withElementTransform(ctx, w, h, project, uid, 'hook-tag', w / 2, h * 0.24, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(localT, 0, 0.3));
      ctx.font = `700 ${Math.round(15 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = heroBlue;
      ctx.textAlign = 'center';
      ctx.fillText(project.hookTag || project.companyName, w / 2, h * 0.24);
      ctx.restore();
    });

    if (!phaseB) {
      const whipOut = hasSubline ? easeInOutCubic(progress(localP, 0.41, 0.48)) : 0;
      const popIn = easeOutExpo(progress(localT, 0, 0.32));

      withElementTransform(ctx, w, h, project, uid, 'hook-headline', w / 2, h * 0.48, () => {
        ctx.save();
        ctx.translate(w / 2, h * 0.48);
        const sc = lerp(0.92, 1, popIn) + whipOut * 0.28;
        ctx.scale(sc, sc);
        ctx.globalAlpha *= 1 - whipOut;

        drawKineticTextBlock(
          ctx,
          project.hookHeadline,
          0,
          0,
          w * 0.78,
          Math.round(50 * fontScale),
          inkDark,
          heroRed,
          displayFont,
          time,
          localStart + 0.04,
          'center'
        );

        const iconP = easeOutBack(progress(localT, 0.2, 0.55));
        if (iconP > 0.02) {
          ctx.save();
          ctx.scale(iconP, iconP);
          drawInlineBadgeIcon(
            ctx,
            0,
            -h * 0.14,
            Math.round(40 * fontScale),
            'printer',
            heroBlue,
            heroRed
          );
          ctx.restore();
        }
        ctx.restore();
      });
    } else {
      const enterB = easeOutExpo(progress(localP, 0.48, 0.6));
      withElementTransform(ctx, w, h, project, uid, 'hook-subline', w / 2, h * 0.49, () => {
        ctx.save();
        ctx.translate(w / 2, h * 0.49);
        const sc = lerp(1.16, 1, enterB);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= enterB;

        drawKineticTextBlock(
          ctx,
          project.hookSubline,
          0,
          0,
          w * 0.78,
          Math.round(48 * fontScale),
          inkDark,
          midGrad,
          displayFont,
          time,
          localStart + slotDur * 0.49,
          'center'
        );

        const iconP = easeOutBack(progress(localP, 0.55, 0.72));
        if (iconP > 0.02) {
          ctx.save();
          ctx.scale(iconP, iconP);
          drawInlineBadgeIcon(
            ctx,
            0,
            -h * 0.14,
            Math.round(42 * fontScale),
            'laptop',
            midGrad,
            heroBlue
          );
          ctx.restore();
        }
        ctx.restore();
      });
    }

    // Playful 3 colored brand pixels under text
    withElementTransform(ctx, w, h, project, uid, 'hook-pixels', w / 2, h * 0.74, () => {
      const sq = Math.round(14 * fontScale);
      [heroRed, heroBlue, midGrad].forEach((col, i) => {
        roundRectPath(ctx, w / 2 + (i - 1) * (sq + 8) - sq / 2, h * 0.74, sq, sq, 3);
        ctx.fillStyle = col;
        ctx.fill();
      });
    });
  }

  // ==================== 2. TENSION (Split White + Photo + Rotating Brand Star) ====================
  else if (activeSlot.key === 'tension') {
    ctx.fillStyle = studioWhite;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    const enter = easeOutExpo(progress(localT, 0, 0.45));
    const starRot = time * 0.7;

    if (isPortrait) {
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', w * 0.5, h * 0.22, () => {
        drawKineticTextBlock(
          ctx,
          project.tensionHeadline,
          w * 0.1,
          h * 0.22,
          w * 0.8,
          Math.round(38 * fontScale),
          inkDark,
          heroBlue,
          displayFont,
          time,
          localStart + 0.08,
          'left'
        );
      });

      withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w * 0.5, h * 0.36, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        ctx.font = `700 ${Math.round(20 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = heroRed;
        ctx.textAlign = 'left';
        ctx.fillText(project.tensionVerdict, w * 0.1, h * 0.36, w * 0.8);
        ctx.restore();
      });

      const photoBoxX = w * 0.1;
      const photoBoxY = h * 0.44;
      const photoBoxW = w * 0.8;
      const photoBoxH = h * 0.42;
      withElementTransform(ctx, w, h, project, uid, 'tension-bad', w * 0.5, h * 0.65, () => {
        if (assets.teamImgs[0] && assets.teamImgs[0].complete && assets.teamImgs[0].naturalWidth > 0) {
          drawCoverImage(ctx, assets.teamImgs[0], photoBoxX, photoBoxY, photoBoxW, photoBoxH, 24, 1 + localP * 0.08);
        } else {
          roundRectPath(ctx, photoBoxX, photoBoxY, photoBoxW, photoBoxH, 24);
          ctx.fillStyle = '#e2e8f0';
          ctx.fill();
        }
      });
      withElementTransform(ctx, w, h, project, uid, 'tension-star', photoBoxX + 18, photoBoxY + photoBoxH - 18, () => {
        drawFourPointStar(ctx, photoBoxX + 18, photoBoxY + photoBoxH - 18, 48, 18, starRot, heroBlue);
      });
    } else {
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', w * 0.27, h * 0.4, () => {
        drawKineticTextBlock(
          ctx,
          project.tensionHeadline,
          w * 0.07,
          h * 0.4,
          w * 0.4,
          Math.round(46 * fontScale),
          inkDark,
          heroBlue,
          displayFont,
          time,
          localStart + 0.08,
          'left'
        );
      });

      const verdictP = easeOutExpo(progress(localT, 0.4, 0.95));
      if (verdictP > 0.02) {
        withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w * 0.27, h * 0.65, () => {
          ctx.save();
          ctx.globalAlpha *= verdictP;
          ctx.font = `700 ${Math.round(20 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = heroRed;
          ctx.textAlign = 'left';
          ctx.fillText(project.tensionVerdict, w * 0.07, h * 0.65, w * 0.4);
          ctx.restore();
        });
      }

      const photoBoxX = w * 0.52;
      const photoBoxY = h * 0.12;
      const photoBoxW = w * 0.42;
      const photoBoxH = h * 0.76;
      const slideX = lerp(60, 0, enter);
      withElementTransform(ctx, w, h, project, uid, 'tension-bad', w * 0.73, h * 0.5, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        if (assets.teamImgs[0] && assets.teamImgs[0].complete && assets.teamImgs[0].naturalWidth > 0) {
          drawCoverImage(ctx, assets.teamImgs[0], photoBoxX + slideX, photoBoxY, photoBoxW, photoBoxH, 28, 1 + localP * 0.08);
        } else {
          roundRectPath(ctx, photoBoxX + slideX, photoBoxY, photoBoxW, photoBoxH, 28);
          ctx.fillStyle = '#dbeafe';
          ctx.fill();
        }
        ctx.restore();
      });
      withElementTransform(ctx, w, h, project, uid, 'tension-star', photoBoxX + 8, photoBoxY + photoBoxH - 22, () => {
        drawFourPointStar(ctx, photoBoxX + slideX + 8, photoBoxY + photoBoxH - 22, 68, 22, starRot, heroBlue);
      });
    }
  }

  // ==================== 3. SOLUTION (Blue Logo Reveal -> Dashed Tree -> Split "Avec un rendu Professionnel") ====================
  else if (activeSlot.key === 'solution') {
    if (localP < 0.68) {
      ctx.fillStyle = heroBlue;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88);
      ctx.restore();

      if (localP < 0.28) {
        const logoP = easeOutBack(progress(localP, 0, 0.16));
        withElementTransform(ctx, w, h, project, uid, 'solution-logo', w / 2, h * 0.44, () => {
          drawColorPixelLogo(
            ctx,
            w / 2,
            h * 0.44,
            clamp(logoP) * fontScale,
            project,
            assets.logoImg,
            heroBlue,
            heroRed,
            midGrad,
            displayFont,
            inkLight
          );
        });

        withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w / 2, h * 0.64, () => {
          ctx.save();
          ctx.globalAlpha *= easeOutExpo(progress(localP, 0.08, 0.22));
          ctx.font = `600 ${Math.round(18 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.textAlign = 'center';
          ctx.fillText(project.solutionKicker || project.sector, w / 2, h * 0.64, w * 0.82);
          ctx.restore();
        });
      } else {
        const treeP = progress(localP, 0.28, 0.66);
        const hubX = isPortrait ? w * 0.5 : w * 0.25;
        const hubY = isPortrait ? h * 0.22 : h * 0.5;
        const hubR = Math.round((isPortrait ? 58 : 74) * fontScale);

        withElementTransform(ctx, w, h, project, uid, 'solution-logo', hubX, hubY, () => {
          ctx.save();
          ctx.shadowColor = 'rgba(255,255,255,0.45)';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.arc(hubX, hubY, hubR, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.stroke();

          ctx.font = `800 ${Math.round(18 * fontScale)}px ${displayFont}`;
          ctx.fillStyle = inkLight;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(project.companyName, hubX, hubY, hubR * 1.7);
          ctx.restore();
        });

        const capW = isPortrait ? w * 0.78 : w * 0.42;
        const capH = Math.round(74 * fontScale);

        project.pillars.forEach((pl, idx) => {
          const nodeP = easeOutBack(progress(treeP, idx * 0.16, idx * 0.16 + 0.34));
          if (nodeP < 0.02) return;

          const targetX = isPortrait ? w * 0.5 : w * 0.69;
          const targetY = isPortrait
            ? h * 0.45 + idx * (capH + 26)
            : h * 0.5 + (idx - 1) * (capH + 34);

          if (
            !getElementTransform(project, uid, 'solution-logo').hidden &&
            !getElementTransform(project, uid, `pillar-title-${idx}`).hidden
          ) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.72)';
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = -time * 24;
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (isPortrait) {
              ctx.moveTo(hubX, hubY + hubR);
              ctx.lineTo(targetX, targetY - capH / 2);
            } else {
              const midX = hubX + hubR + (targetX - capW / 2 - (hubX + hubR)) * 0.45;
              ctx.moveTo(hubX + hubR, hubY);
              ctx.lineTo(midX, hubY);
              ctx.lineTo(midX, targetY);
              ctx.lineTo(targetX - capW / 2, targetY);
            }
            ctx.stroke();
            ctx.restore();
          }

          withElementTransform(ctx, w, h, project, uid, `pillar-title-${idx}`, targetX, targetY, () => {
            ctx.save();
            ctx.globalAlpha *= clamp(nodeP);
            ctx.translate(targetX, targetY);
            ctx.scale(lerp(0.85, 1, clamp(nodeP)), lerp(0.85, 1, clamp(nodeP)));
            ctx.shadowColor = 'rgba(147, 197, 253, 0.75)';
            ctx.shadowBlur = 18;
            roundRectPath(ctx, -capW / 2, -capH / 2, capW, capH, capH / 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.stroke();

            ctx.font = `700 ${Math.round(23 * fontScale)}px ${bodyFont}`;
            ctx.fillStyle = inkLight;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(pl.title, 0, 1, capW - 44);
            ctx.restore();
          });
        });
      }
    } else {
      // Phase C (68-100%): Exact match to 00:11-00:14 Split White Photo Left + "Avec un rendu Professionnel"
      ctx.fillStyle = studioWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      const enterC = easeOutExpo(progress(localP, 0.68, 0.84));
      const proImg = assets.teamImgs[1] ?? assets.teamImgs[0];

      if (isPortrait) {
        withElementTransform(ctx, w, h, project, uid, 'solution-photo', w * 0.5, h * 0.34, () => {
          if (proImg && proImg.complete && proImg.naturalWidth > 0) {
            drawCoverImage(ctx, proImg, w * 0.1, h * 0.14, w * 0.8, h * 0.4, 24, 1 + (localP - 0.68) * 0.16);
          } else {
            roundRectPath(ctx, w * 0.1, h * 0.14, w * 0.8, h * 0.4, 24);
            ctx.fillStyle = '#dbeafe';
            ctx.fill();
          }
        });
        withElementTransform(ctx, w, h, project, uid, 'solution-headline', w * 0.5, h * 0.66, () => {
          drawKineticTextBlock(
            ctx,
            project.solutionHeadline,
            w * 0.1,
            h * 0.66,
            w * 0.8,
            Math.round(36 * fontScale),
            inkDark,
            heroBlue,
            displayFont,
            time,
            localStart + slotDur * 0.7,
            'left'
          );
        });
      } else {
        const px = w * 0.06;
        const py = h * 0.12;
        const pw = w * 0.44;
        const ph = h * 0.76;
        withElementTransform(ctx, w, h, project, uid, 'solution-photo', w * 0.28, h * 0.5, () => {
          ctx.save();
          ctx.globalAlpha *= enterC;
          if (proImg && proImg.complete && proImg.naturalWidth > 0) {
            drawCoverImage(ctx, proImg, px + lerp(-50, 0, enterC), py, pw, ph, 26, 1 + (localP - 0.68) * 0.14);
          } else {
            roundRectPath(ctx, px + lerp(-50, 0, enterC), py, pw, ph, 26);
            ctx.fillStyle = '#dbeafe';
            ctx.fill();
          }
          ctx.restore();
        });

        withElementTransform(ctx, w, h, project, uid, 'solution-headline', w * 0.73, h * 0.45, () => {
          drawKineticTextBlock(
            ctx,
            project.solutionHeadline,
            w * 0.55,
            h * 0.45,
            w * 0.39,
            Math.round(42 * fontScale),
            inkDark,
            heroBlue,
            displayFont,
            time,
            localStart + slotDur * 0.7,
            'left'
          );
        });

        withElementTransform(ctx, w, h, project, uid, 'solution-subline', w * 0.73, h * 0.72, () => {
          ctx.save();
          ctx.globalAlpha *= enterC;
          ctx.font = `600 ${Math.round(18 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = heroRed;
          ctx.textAlign = 'left';
          ctx.fillText(project.solutionSubline, w * 0.55, h * 0.72, w * 0.39);
          ctx.restore();
        });
      }
    }
  }

  // ==================== 4. METRICS (Gradient Search Bar -> Crimson Red iPhone Prestations) ====================
  else if (activeSlot.key === 'metrics') {
    if (localP < 0.34) {
      // Phase A: Gradient Search Bar typing URL + click cursor (matches 00:14-00:17)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, heroBlue);
      grad.addColorStop(0.55, midGrad);
      grad.addColorStop(1, heroRed);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      [0.22, 0.78].forEach((ry) => {
        ctx.beginPath();
        ctx.moveTo(0, h * ry);
        ctx.lineTo(w, h * ry);
        ctx.stroke();
      });
      ctx.restore();

      const barP = easeOutBack(progress(localP, 0, 0.14));
      const urlText = project.contactWebsite
        ? project.contactWebsite.startsWith('www.')
          ? project.contactWebsite
          : `www.${project.contactWebsite}`
        : `www.${project.companyName.toLowerCase().replace(/\s+/g, '')}.com`;

      const typeP = progress(localP, 0.06, 0.25);
      const visibleUrl = urlText.slice(0, Math.max(1, Math.floor(urlText.length * typeP)));
      const barW = Math.min(w * 0.84, 720) * clamp(barP);
      const barH = Math.round(84 * fontScale);

      withElementTransform(ctx, w, h, project, uid, 'metrics-website', w / 2, h / 2, () => {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        roundRectPath(ctx, -barW / 2, -barH / 2, barW, barH, barH / 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.font = `700 ${Math.round(30 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(visibleUrl + (Math.floor(time * 5) % 2 === 0 ? '|' : ''), -barW / 2 + 34, 2, barW - 110);

        const iconX = barW / 2 - 42;
        ctx.beginPath();
        ctx.arc(iconX, -3, 12 * fontScale, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(iconX + 9 * fontScale, 6 * fontScale);
        ctx.lineTo(iconX + 18 * fontScale, 15 * fontScale);
        ctx.stroke();

        const curP = easeInOutCubic(progress(localP, 0.18, 0.32));
        if (curP > 0.02) {
          const curX = lerp(w * 0.25, iconX - 4, curP);
          const curY = lerp(h * 0.24, 10, curP);
          ctx.translate(curX, curY);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(22, 12);
          ctx.lineTo(12, 16);
          ctx.lineTo(8, 28);
          ctx.closePath();
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }
        ctx.restore();
      });
    } else {
      // Phase B: Crimson Red 3D iPhone Mockup + Kinetic Prestations
      ctx.fillStyle = heroRed;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      const enter = easeOutExpo(progress(localP, 0.34, 0.48));
      const slideShift = easeInOutCubic(progress(localP, 0.44, 0.58));

      const phoneW = isPortrait ? w * 0.48 : Math.min(285, w * 0.23);
      const phoneH = phoneW * 2.02;
      const phoneX = isPortrait ? w * 0.5 : lerp(w * 0.5, w * 0.72, slideShift);
      const phoneY = isPortrait ? h * 0.62 : h * 0.5;

      if (slideShift > 0.05) {
        withElementTransform(ctx, w, h, project, uid, 'metrics-headline', isPortrait ? w * 0.5 : w * 0.28, isPortrait ? h * 0.2 : h * 0.42, () => {
          ctx.save();
          ctx.globalAlpha *= slideShift;
          drawKineticTextBlock(
            ctx,
            project.metricsHeadline,
            isPortrait ? w * 0.1 : w * 0.08,
            isPortrait ? h * 0.2 : h * 0.42,
            isPortrait ? w * 0.8 : w * 0.44,
            Math.round(40 * fontScale),
            inkLight,
            '#fde047',
            displayFont,
            time,
            localStart + slotDur * 0.45,
            'left'
          );
          ctx.restore();
        });

        const activeMIdx = Math.min(2, Math.floor(progress(localP, 0.48, 0.99) * 3));
        const m = project.metrics[activeMIdx];
        withElementTransform(ctx, w, h, project, uid, `metric-val-${activeMIdx}`, isPortrait ? w * 0.5 : w * 0.28, isPortrait ? h * 0.33 : h * 0.64, () => {
          ctx.save();
          ctx.globalAlpha *= slideShift;
          ctx.font = `700 ${Math.round(22 * fontScale)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#fde047';
          ctx.textAlign = 'left';
          ctx.fillText(
            `${m.value} — ${m.label}`,
            isPortrait ? w * 0.1 : w * 0.08,
            isPortrait ? h * 0.33 : h * 0.64,
            isPortrait ? w * 0.8 : w * 0.44
          );
          ctx.restore();
        });
      }

      withElementTransform(ctx, w, h, project, uid, 'metrics-phone', phoneX, phoneY, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        drawPhoneMockup(
          ctx,
          phoneX,
          phoneY + lerp(60, 0, enter),
          phoneW,
          phoneH,
          project,
          assets,
          heroBlue,
          heroRed,
          bodyFont,
          progress(localP, 0.36, 0.98) * 75,
          'services'
        );
        ctx.restore();
      });
    }
  }

  // ==================== 5. PILLARS (White Flash -> Electric Blue iPhone Portfolio) ====================
  else if (activeSlot.key === 'pillars') {
    if (localP < 0.22) {
      ctx.fillStyle = studioWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      withElementTransform(ctx, w, h, project, uid, 'pillars-headline', w / 2, h / 2, () => {
        drawKineticTextBlock(
          ctx,
          project.pillarsHeadline,
          w / 2,
          h / 2,
          w * 0.8,
          Math.round(44 * fontScale),
          inkDark,
          heroBlue,
          displayFont,
          time,
          localStart + 0.02,
          'center'
        );
      });
    } else {
      ctx.fillStyle = heroBlue;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      const enter = easeOutExpo(progress(localP, 0.22, 0.38));
      const phoneW = isPortrait ? w * 0.48 : Math.min(285, w * 0.23);
      const phoneH = phoneW * 2.02;
      const phoneX = isPortrait ? w * 0.5 : w * 0.28;
      const phoneY = isPortrait ? h * 0.63 : h * 0.5;

      withElementTransform(ctx, w, h, project, uid, 'pillars-phone', phoneX, phoneY, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        drawPhoneMockup(
          ctx,
          phoneX,
          phoneY + lerp(45, 0, enter),
          phoneW,
          phoneH,
          project,
          assets,
          heroBlue,
          heroRed,
          bodyFont,
          progress(localP, 0.25, 0.95) * 95,
          'portfolio'
        );
        ctx.restore();
      });

      const startX = isPortrait ? w * 0.1 : w * 0.5;
      const startY = isPortrait ? h * 0.14 : h * 0.32;
      const itemGap = isPortrait ? 52 : 92;

      project.pillars.forEach((pl, idx) => {
        const ip = easeOutExpo(progress(localP, 0.28 + idx * 0.16, 0.42 + idx * 0.16));
        if (ip < 0.02) return;
        withElementTransform(ctx, w, h, project, uid, `pillar-title-${idx}`, startX + 120, startY + idx * itemGap, () => {
          ctx.save();
          ctx.globalAlpha *= ip;
          ctx.translate(lerp(30, 0, ip), 0);
          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(30 * fontScale)}px ${displayFont}`;
          ctx.fillStyle = inkLight;
          ctx.fillText(pl.title, startX, startY + idx * itemGap, isPortrait ? w * 0.8 : w * 0.42);
          ctx.font = `500 ${Math.round(17 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = 'rgba(255,255,255,0.82)';
          ctx.fillText(
            pl.subtitle,
            startX,
            startY + idx * itemGap + 28 * fontScale,
            isPortrait ? w * 0.8 : w * 0.42
          );
          ctx.restore();
        });
      });
    }
  }

  // ==================== 6. TEAM (White Flash -> MacBook Pro + iPhone Dual Mockup) ====================
  else if (activeSlot.key === 'team') {
    if (localP < 0.2) {
      ctx.fillStyle = studioWhite;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      withElementTransform(ctx, w, h, project, uid, 'team-headline', w / 2, h / 2, () => {
        drawKineticTextBlock(
          ctx,
          project.teamHeadline,
          w / 2,
          h / 2,
          w * 0.82,
          Math.round(42 * fontScale),
          inkDark,
          heroBlue,
          displayFont,
          time,
          localStart + 0.02,
          'center'
        );
      });
    } else {
      ctx.fillStyle = heroBlue;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

      const enter = easeOutExpo(progress(localP, 0.2, 0.38));
      const laptopW = isPortrait ? w * 0.72 : Math.min(620, w * 0.52);

      const laptopAnchorX = isPortrait ? w * 0.56 : w * 0.53;
      const laptopAnchorY = isPortrait ? h * 0.44 : h * 0.48;
      withElementTransform(ctx, w, h, project, uid, 'team-laptop', laptopAnchorX, laptopAnchorY, () => {
        ctx.save();
        ctx.globalAlpha *= enter;
        drawMacBookAndPhoneMockup(
          ctx,
          laptopAnchorX,
          laptopAnchorY + lerp(55, 0, enter),
          laptopW,
          project,
          assets,
          heroBlue,
          heroRed,
          bodyFont,
          progress(localP, 0.24, 0.94)
        );
        ctx.restore();
      });

      const capAlpha = easeOutExpo(progress(localP, 0.35, 0.52));
      withElementTransform(ctx, w, h, project, uid, 'team-0-name', w / 2, isPortrait ? h * 0.78 : h * 0.86, () => {
        ctx.save();
        ctx.globalAlpha *= capAlpha;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(18 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = inkLight;
        ctx.fillText(
          `${project.team[0].name} · ${project.team[1].name}`,
          w / 2,
          isPortrait ? h * 0.78 : h * 0.86,
          w * 0.86
        );
        ctx.restore();
      });
    }
  }

  // ==================== 7. CTA FINALE (Blue -> Secondary -> Accent Gradient) ====================
  else if (activeSlot.key === 'cta') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, heroBlue);
    grad.addColorStop(0.55, midGrad);
    grad.addColorStop(1, heroRed);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);

    const ringR = ((time * 75) % (Math.min(w, h) * 0.55)) + 60;
    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.36, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    const logoP = easeOutBack(progress(localT, 0.05, 0.55));
    withElementTransform(ctx, w, h, project, uid, 'cta-logo', w / 2, isPortrait ? h * 0.3 : h * 0.32, () => {
      drawColorPixelLogo(
        ctx,
        w / 2,
        isPortrait ? h * 0.3 : h * 0.32,
        clamp(logoP) * fontScale,
        project,
        assets.logoImg,
        heroBlue,
        heroRed,
        midGrad,
        displayFont,
        inkLight
      );
    });

    withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w / 2, isPortrait ? h * 0.44 : h * 0.46, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(localT, 0.25, 0.75));
      ctx.font = `600 ${Math.round(24 * fontScale)}px ${displayFont}`;
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.textAlign = 'center';
      ctx.fillText(project.slogan, w / 2, isPortrait ? h * 0.44 : h * 0.46, w * 0.84);
      ctx.restore();
    });

    const btnP = easeOutExpo(progress(localT, 0.45, 0.95));
    if (btnP > 0.02) {
      const btnW = Math.min(w * 0.8, 410);
      const btnH = 60;
      const btnY = isPortrait ? h * 0.58 : h * 0.62;
      withElementTransform(ctx, w, h, project, uid, 'cta-button', w / 2, btnY, () => {
        ctx.save();
        ctx.globalAlpha *= btnP;
        ctx.translate(w / 2, btnY);
        ctx.scale(lerp(0.88, 1, btnP), lerp(0.88, 1, btnP));
        roundRectPath(ctx, -btnW / 2, -btnH / 2, btnW, btnH, 30);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.font = `800 ${Math.round(20 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${project.ctaButtonText} →`, 0, 1, btnW - 36);
        ctx.restore();
      });
    }

    const contactP = easeOutExpo(progress(localT, 0.7, 1.2));
    if (contactP > 0.02) {
      withElementTransform(ctx, w, h, project, uid, 'cta-phone', w / 2, isPortrait ? h * 0.75 : h * 0.79, () => {
        ctx.save();
        ctx.globalAlpha *= contactP;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(17 * fontScale)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = inkLight;
        ctx.fillText(
          `${project.contactPhone}${project.contactEmail ? ` · ${project.contactEmail}` : ''}`,
          w / 2,
          isPortrait ? h * 0.75 : h * 0.79,
          w * 0.9
        );
        ctx.restore();
      });
    }
  }

  // Optional clean subtitles bar
  if (showSubtitles) {
    ctx.save();
    ctx.font = `500 ${Math.round(15 * fontScale)}px ${bodyFont}`;
    const maxSubW = w * 0.86;
    const textW = Math.min(maxSubW, ctx.measureText(activeSlot.caption).width + 44);
    roundRectPath(ctx, (w - textW) / 2, h - 54, textW, 36, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(activeSlot.caption, w / 2, h - 36, textW - 24);
    ctx.restore();
  }
}
