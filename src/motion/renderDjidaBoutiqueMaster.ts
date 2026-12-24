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

export const DJIDA_BOUTIQUE_LOGO_URL = '/assets/aistudio/Plan_de_travail_1_e8a0eb47.png';
export const DJIDA_BOUTIQUE_GRID_URL = '/assets/djida/djida_boutique_grid.jpg';
export const DJIDA_BOUTIQUE_URL_SHORT = 'espace-hady.onrender.com/?vitrine=djida-store&page=boutique';

export interface DjidaProductItem {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  badge: string;
  imageUrl: string;
}

export const DJIDA_BOUTIQUE_PRODUCTS: DjidaProductItem[] = [
  {
    id: 'luxury-cocoa',
    title: 'Gamme Luxury Cocoa & Collagène',
    subtitle: 'Lait de corps, sérum éclat & savon',
    price: '7 000 F',
    badge: 'BEST-SELLER',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.40_d0f4a26b.jpeg',
  },
  {
    id: 'mousuf-rouge',
    title: 'Parfum Mousuf Sexy Rouge',
    subtitle: 'Eau de parfum & pochon signature',
    price: '5 000 F',
    badge: 'PARFUM',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.03_c9969978.jpeg',
  },
  {
    id: 'kit-levres',
    title: 'Kit Lèvres Roses Vaseina',
    subtitle: 'Baume réparateur & éclat naturel',
    price: '1 500 F',
    badge: 'SOIN LÈVRES',
    imageUrl: '/assets/aistudio/LIP_b5fa4fb1.jpeg',
  },
  {
    id: 'blanchiment-purple',
    title: 'Blanchiment Dentaire Purple',
    subtitle: 'Bandes correctrices 30 min',
    price: '3 500 F',
    badge: 'SOURIRE',
    imageUrl: '/assets/aistudio/DENT_47899eec.jpeg',
  },
  {
    id: 'savon-belle-dame',
    title: 'Savon Belle Dame Plus',
    subtitle: 'Savon africain miel & curcuma',
    price: '2 500 F',
    badge: 'TEINT',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.43_a2e359b9.jpeg',
  },
  {
    id: 'parfums-orientaux',
    title: 'Collection Parfums Orientaux',
    subtitle: 'Maaroof · Barakat Rouge · Yusra',
    price: '3 500 F',
    badge: 'ORIENTAL',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_20.00.13_1ecde695.jpeg',
  },
  {
    id: 'vaseline-mini',
    title: 'Vaseline Original 7g',
    subtitle: 'Soin douceur format poche',
    price: '250 F',
    badge: 'DÈS 250 F',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.39_654ede12.jpeg',
  },
  {
    id: 'eyfel-okyanus',
    title: 'Diffuseur & Brume Eyfel',
    subtitle: 'Senteurs fraîches & envoûtantes',
    price: '4 000 F',
    badge: 'EYFEL',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.59.21_ac6610f3.jpeg',
  },
  {
    id: 'mousuf-original',
    title: 'Parfum Mousuf Original',
    subtitle: 'Notes boisées & orientales',
    price: '5 000 F',
    badge: 'SIGNATURE',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.01_161fd812.jpeg',
  },
  {
    id: 'mousuf-ambre',
    title: 'Parfum Mousuf Ambré',
    subtitle: 'Sillage chaud longue tenue',
    price: '5 000 F',
    badge: 'NOUVEAUTÉ',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.04_f7fcfe86.jpeg',
  },
  {
    id: 'coffret-rifakhat',
    title: 'Coffret Cadeau Rifakhat',
    subtitle: 'Parfum + Trophy + Montre + Bracelet',
    price: '7 000 F',
    badge: 'COFFRET',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_17.04.09_2f67035f.jpeg',
  },
];

export const DJIDA_BOUTIQUE_ALL_ASSET_URLS: string[] = [
  DJIDA_BOUTIQUE_LOGO_URL,
  DJIDA_BOUTIQUE_GRID_URL,
  ...DJIDA_BOUTIQUE_PRODUCTS.map((p) => p.imageUrl),
];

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

function drawBoutiqueBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  obsidian: string,
  magenta: string,
  roseGlow: string
): void {
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, obsidian);
  bg.addColorStop(1, '#19081c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 3; i++) {
    const cx = w * (0.16 + i * 0.34 + Math.sin(time * 0.4 + i) * 0.05);
    const cy = h * (0.24 + (i % 2) * 0.48 + Math.cos(time * 0.32 + i) * 0.08);
    const r = Math.max(w, h) * (0.34 + i * 0.07);
    const col = i % 2 === 0 ? magenta : roseGlow;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
    grad.addColorStop(0, `${col}30`);
    grad.addColorStop(0.65, `${col}12`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparkle(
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
    const xm = Math.cos(aMid) * innerR;
    const ym = Math.sin(aMid) * innerR;
    if (i === 0) ctx.moveTo(x0, y0);
    else ctx.lineTo(x0, y0);
    ctx.quadraticCurveTo(xm * 0.45, ym * 0.45, xm, ym);
    const nextA = ((i + 1) * Math.PI) / 2;
    ctx.quadraticCurveTo(xm * 0.45, ym * 0.45, Math.cos(nextA) * outerR, Math.sin(nextA) * outerR);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.restore();
}

function drawGlassPanel(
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
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.58)' : 'rgba(225,29,116,0.16)';
  ctx.shadowBlur = dark ? 30 : 22;
  ctx.shadowOffsetY = 10;

  roundRectPath(ctx, x, y, w, h, r);
  if (dark) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(31, 13, 36, 0.94)');
    grad.addColorStop(1, 'rgba(11, 7, 15, 0.98)');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#ffffff';
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = borderColor ?? (dark ? 'rgba(225,29,116,0.45)' : 'rgba(225,29,116,0.22)');
  ctx.stroke();
  ctx.restore();
}

function drawLogoMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  project: StudioProject,
  assets: StudioAssets,
  obsidian: string,
  magenta: string,
  displayFont: string
): void {
  const logoImg = assets.logoImg || assets.extraImages?.[DJIDA_BOUTIQUE_LOGO_URL] || null;
  const r = size / 2;
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.42);
  halo.addColorStop(0, `${magenta}48`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'rgba(225, 29, 116, 0.35)';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = Math.max(2.4, size * 0.032);
  ctx.strokeStyle = magenta;
  ctx.stroke();

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.clip();
    const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
    const box = r * 1.76;
    let dw = box;
    let dh = box;
    if (ratio > 1) dh = box / ratio;
    else dw = box * ratio;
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
  const lineH = fontSize * 1.22;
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

  lines.forEach((line) => {
    const lineY = startY + lines.indexOf(line) * lineH;
    let cursorX = align === 'center' ? cx - line.width / 2 : cx;
    line.items.forEach(({ w, idx, width }) => {
      const wStart = start + idx * 0.04;
      const wp = easeOutExpo(progress(time, wStart, wStart + 0.28));
      if (wp > 0.01) {
        const isLast = idx >= words.length - 2 && words.length > 3;
        ctx.save();
        ctx.globalAlpha *= wp;
        ctx.translate(cursorX + width / 2, lineY + lerp(12, 0, wp));
        const sc = lerp(1.08, 1, wp);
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

function drawProductPhotoCard(
  ctx: CanvasRenderingContext2D,
  item: DjidaProductItem,
  x: number,
  y: number,
  w: number,
  h: number,
  assets: StudioAssets,
  magenta: string,
  roseGlow: string,
  obsidian: string,
  displayFont: string,
  bodyFont: string,
  darkCard = true
): void {
  const img = assets.extraImages?.[item.imageUrl];
  drawGlassPanel(ctx, x, y, w, h, 20, darkCard, `${magenta}70`);

  const imgPad = 10;
  const imgH = Math.max(60, h * 0.58);
  if (img && img.complete && img.naturalWidth > 0) {
    drawImageCover(ctx, img, x + imgPad, y + imgPad, w - imgPad * 2, imgH, 14, true);
  } else {
    ctx.save();
    roundRectPath(ctx, x + imgPad, y + imgPad, w - imgPad * 2, imgH, 14);
    ctx.fillStyle = `${magenta}22`;
    ctx.fill();
    ctx.restore();
  }

  // Price pill top-right inside card
  ctx.save();
  const pw = Math.min(w * 0.44, 108);
  const px = x + w - pw - 16;
  const py = y + 16;
  roundRectPath(ctx, px, py, pw, 26, 13);
  ctx.fillStyle = magenta;
  ctx.fill();
  ctx.font = `800 11px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.price, px + pw / 2, py + 14, pw - 10);

  // Badge top-left
  roundRectPath(ctx, x + 16, py, Math.min(w * 0.42, 98), 22, 11);
  ctx.fillStyle = 'rgba(11, 7, 15, 0.78)';
  ctx.fill();
  ctx.font = `800 9px "JetBrains Mono", monospace`;
  ctx.fillStyle = roseGlow;
  ctx.fillText(item.badge, x + 16 + Math.min(w * 0.42, 98) / 2, py + 12, 88);

  // Title & subtitle
  const textY = y + imgPad + imgH + 22;
  ctx.textAlign = 'left';
  ctx.font = `800 ${Math.round(Math.max(13, Math.min(18, w * 0.068)))}px ${displayFont}`;
  ctx.fillStyle = darkCard ? '#ffffff' : obsidian;
  ctx.fillText(item.title, x + 14, textY, w - 28);

  ctx.font = `500 ${Math.round(Math.max(11, Math.min(13, w * 0.05)))}px ${bodyFont}`;
  ctx.fillStyle = darkCard ? '#e2e8f0' : '#475569';
  ctx.fillText(item.subtitle, x + 14, textY + 22, w - 28);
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
    ctx.shadowBlur = 12 * p;
  }
  ctx.fill();
  ctx.shadowBlur = 0;

  const knobR = h * 0.36;
  const kx = lerp(x + h * 0.5, x + w - h * 0.5, p);
  ctx.beginPath();
  ctx.arc(kx, y + h / 2, knobR, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawOnlineBoutiquePhone(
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
  scrollOffset: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = `${magenta}55`;
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;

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

  // Browser URL bar inside mobile view
  ctx.fillStyle = '#170a1d';
  ctx.fillRect(ix, iy, iw, 74);
  roundRectPath(ctx, ix + 10, iy + 14, iw - 20, 22, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 8.5px "JetBrains Mono", monospace`;
  ctx.fillStyle = roseGlow;
  ctx.fillText('espace-hady.onrender.com/?vitrine=djida-store', ix + iw / 2, iy + 25, iw - 28);

  drawLogoMedallion(ctx, ix + 28, iy + 54, 28, project, assets, obsidian, magenta, bodyFont);
  ctx.textAlign = 'left';
  ctx.font = `800 12px ${bodyFont}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Djida Store · Boutique', ix + 48, iy + 54);

  // Scrollable real product cards inside smartphone
  const cards = [
    DJIDA_BOUTIQUE_PRODUCTS[0],
    DJIDA_BOUTIQUE_PRODUCTS[1],
    DJIDA_BOUTIQUE_PRODUCTS[2],
    DJIDA_BOUTIQUE_PRODUCTS[3],
    DJIDA_BOUTIQUE_PRODUCTS[4],
  ];
  cards.forEach((prod, idx) => {
    const cyCard = iy + 84 + idx * 78 - scrollOffset;
    if (cyCard + 70 < iy + 74 || cyCard > iy + ih) return;
    roundRectPath(ctx, ix + 10, cyCard, iw - 20, 68, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = `${magenta}55`;
    ctx.lineWidth = 1;
    ctx.stroke();

    const pImg = assets.extraImages?.[prod.imageUrl];
    if (pImg && pImg.complete && pImg.naturalWidth > 0) {
      drawImageCover(ctx, pImg, ix + 16, cyCard + 8, 52, 52, 10, true);
    }
    ctx.textAlign = 'left';
    ctx.font = `700 10.5px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(prod.title, ix + 76, cyCard + 25, iw - 96);

    ctx.font = `800 11px "JetBrains Mono", monospace`;
    ctx.fillStyle = roseGlow;
    ctx.fillText(prod.price, ix + 76, cyCard + 47);

    roundRectPath(ctx, ix + iw - 74, cyCard + 36, 56, 20, 10);
    ctx.fillStyle = magenta;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `800 8.5px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Panier +', ix + iw - 46, cyCard + 47);
  });

  ctx.restore();
  roundRectPath(ctx, -26, -ph / 2 + 14, 52, 10, 5);
  ctx.fillStyle = '#030205';
  ctx.fill();
  ctx.restore();
}

export function renderDjidaBoutiqueMasterFrame(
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

  ctx.save();

  // =========================================================================
  // SCENE 1 (hook - 00:00-00:05): Accroche Alerte Beauté + Logo DS + 4 Produits
  // =========================================================================
  if (activeSlot.key === 'hook') {
    if (p < 0.34) {
      ctx.fillStyle = whiteClean;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const opP = progress(p, 0, 0.34);

      drawSparkle(ctx, w * 0.22, h * 0.26, 17, 5, time * 1.6, magenta);
      drawSparkle(ctx, w * 0.78, h * 0.25, 20, 6, -time * 1.3, roseGlow);
      drawSparkle(ctx, w * 0.74, h * 0.72, 14, 4, time * 2, magenta);

      withElementTransform(ctx, w, h, project, uid, 'ds-hook-logo', w / 2, h * 0.36, () => {
        ctx.save();
        const pop = easeOutBack(progress(opP, 0, 0.45));
        ctx.translate(w / 2, h * 0.36);
        ctx.scale(pop, pop);
        drawLogoMedallion(
          ctx,
          0,
          0,
          Math.round((isPortrait ? 175 : 205) * fs),
          project,
          assets,
          obsidian,
          magenta,
          displayFont
        );
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'hook-tag', w / 2, h * 0.68, () => {
        ctx.save();
        const pillW = Math.min(w * 0.86, 520);
        roundRectPath(ctx, w / 2 - pillW / 2, h * 0.61, pillW, 42, 21);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          project.hookTag || 'ALERTE BEAUTÉ · SÉNÉGAL',
          w / 2,
          h * 0.61 + 22,
          pillW - 24
        );

        ctx.font = `800 ${Math.round(28 * fs)}px ${displayFont}`;
        ctx.fillStyle = customInk || obsidian;
        ctx.fillText('DJIDA STORE · LA BOUTIQUE EN LIGNE', w / 2, h * 0.73, w * 0.88);
        ctx.restore();
      });
    } else {
      drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const gP = progress(p, 0.34, 1);

      drawSparkle(ctx, w * 0.12, h * 0.18, 16, 5, time * 1.4, roseGlow);
      drawSparkle(ctx, w * 0.88, h * 0.22, 14, 4, -time * 1.8, magenta);

      withElementTransform(ctx, w, h, project, uid, 'hook-headline', w / 2, h * 0.24, () => {
        drawKineticWords(
          ctx,
          project.hookHeadline,
          w / 2,
          h * 0.23,
          w * 0.86,
          Math.round((isPortrait ? 30 : 34) * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + dur * 0.35
        );
      });

      // 4 real product miniatures fan-in showcasing boutique diversity
      const heroProds = [
        DJIDA_BOUTIQUE_PRODUCTS[0],
        DJIDA_BOUTIQUE_PRODUCTS[1],
        DJIDA_BOUTIQUE_PRODUCTS[2],
        DJIDA_BOUTIQUE_PRODUCTS[3],
      ];
      const count = isPortrait ? 2 : 4;
      const cardW = isPortrait ? w * 0.41 : Math.min(255, w * 0.205);
      const cardH = isPortrait ? 180 : 230;
      const gap = isPortrait ? 16 : 20;
      const totalRowW = count * cardW + (count - 1) * gap;
      const startX = w / 2 - totalRowW / 2;

      heroProds.slice(0, isPortrait ? 4 : 4).forEach((prod, idx) => {
        const col = isPortrait ? idx % 2 : idx;
        const row = isPortrait ? Math.floor(idx / 2) : 0;
        const px = startX + col * (cardW + gap);
        const py = (isPortrait ? h * 0.4 : h * 0.41) + row * (cardH + 14);
        const cPop = easeOutBack(progress(gP, idx * 0.08, 0.38 + idx * 0.08));
        if (cPop <= 0.02) return;
        ctx.save();
        ctx.globalAlpha *= clamp(cPop);
        ctx.translate(px + cardW / 2, py + cardH / 2);
        ctx.scale(lerp(0.84, 1, cPop), lerp(0.84, 1, cPop));
        ctx.translate(-(px + cardW / 2), -(py + cardH / 2));
        drawProductPhotoCard(
          ctx,
          prod,
          px,
          py,
          cardW,
          cardH,
          assets,
          magenta,
          roseGlow,
          obsidian,
          displayFont,
          bodyFont,
          true
        );
        ctx.restore();
      });

      // Bottom Boutique en ligne live pill
      withElementTransform(ctx, w, h, project, uid, 'hook-subline', w / 2, h * 0.87, () => {
        ctx.save();
        const bPop = easeOutExpo(progress(gP, 0.22, 0.6));
        const bw = Math.min(w * 0.9, 860);
        ctx.globalAlpha *= bPop;
        roundRectPath(ctx, w / 2 - bw / 2, h * 0.84, bw, 46, 23);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.hookSubline || `EN LIGNE MAINTENANT · ${DJIDA_BOUTIQUE_URL_SHORT}`, w / 2, h * 0.84 + 24, bw - 32);
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 2 (tension - 00:06-00:12): Le Déclic · Soins Testés & Parfums Authentiques
  // =========================================================================
  else if (activeSlot.key === 'tension') {
    if (p < 0.56) {
      drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const tP = progress(p, 0, 0.56);

      const leftX = isPortrait ? w / 2 : w * 0.28;
      const leftY = isPortrait ? h * 0.22 : h * 0.42;
      withElementTransform(ctx, w, h, project, uid, 'tension-headline', leftX, leftY, () => {
        drawKineticWords(
          ctx,
          project.tensionHeadline,
          leftX,
          leftY,
          isPortrait ? w * 0.86 : w * 0.41,
          Math.round(33 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.05,
          isPortrait ? 'center' : 'left'
        );
      });

      // Right triptych showcasing 3 authentic beauty & fragrance products
      const trio = [
        DJIDA_BOUTIQUE_PRODUCTS[4], // Savon Africain Belle Dame Plus
        DJIDA_BOUTIQUE_PRODUCTS[5], // Parfums Orientaux
        DJIDA_BOUTIQUE_PRODUCTS[6], // Vaseline Original 7g
      ];
      const rx = isPortrait ? w / 2 : w * 0.72;
      const ry = isPortrait ? h * 0.57 : h * 0.47;
      const rw = isPortrait ? w * 0.88 : w * 0.47;
      const rh = isPortrait ? h * 0.34 : h * 0.6;

      withElementTransform(ctx, w, h, project, uid, 'ds-tension-screen', rx, ry, () => {
        ctx.save();
        drawGlassPanel(ctx, rx - rw / 2, ry - rh / 2, rw, rh, 24, true, magenta);

        const itemW = (rw - 44) / 3;
        trio.forEach((prod, idx) => {
          const ix = rx - rw / 2 + 12 + idx * (itemW + 10);
          const iy = ry - rh / 2 + 14;
          const ih = rh - 28;
          const iPop = easeOutBack(progress(tP, idx * 0.12, 0.42 + idx * 0.12));
          ctx.save();
          ctx.globalAlpha *= clamp(iPop);
          const img = assets.extraImages?.[prod.imageUrl];
          if (img && img.complete && img.naturalWidth > 0) {
            drawImageCover(ctx, img, ix, iy, itemW, ih * 0.68, 14, true);
          }
          ctx.textAlign = 'center';
          ctx.font = `800 ${Math.round(12 * fs)}px ${displayFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(prod.title.split(' ').slice(0, 3).join(' '), ix + itemW / 2, iy + ih * 0.79, itemW - 8);
          ctx.font = `800 12px "JetBrains Mono", monospace`;
          ctx.fillStyle = roseGlow;
          ctx.fillText(prod.price, ix + itemW / 2, iy + ih * 0.91, itemW - 8);
          ctx.restore();
        });
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'tension-bad', w / 2, h * 0.86, () => {
        ctx.save();
        const pillW = Math.min(w * 0.86, 500);
        const pillP = easeOutBack(progress(tP, 0.22, 0.68));
        ctx.translate(w / 2, h * 0.86);
        ctx.scale(pillP, pillP);
        roundRectPath(ctx, -pillW / 2, -25, pillW, 50, 25);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = magenta;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.font = `800 ${Math.round(15 * fs)}px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.tensionQuoteBad, 0, 1, pillW - 32);
        ctx.restore();
      });
    } else {
      ctx.fillStyle = magenta;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const vP = progress(p, 0.56, 1);

      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, Math.min(w, h) * 0.36 * (0.94 + Math.sin(time * 3.2) * 0.04), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'tension-verdict', w / 2, h * 0.47, () => {
        drawKineticWords(
          ctx,
          project.tensionVerdict,
          w / 2,
          h * 0.47,
          w * 0.82,
          Math.round(37 * fs),
          displayFont,
          customInk || '#ffffff',
          '#0b070e',
          time,
          activeSlot.start + dur * 0.57
        );
      });

      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(vP, 0.16, 0.6));
      roundRectPath(ctx, w / 2 - 210, h * 0.74, 420, 40, 20);
      ctx.fillStyle = '#09050e';
      ctx.fill();
      ctx.font = `800 13px "JetBrains Mono", monospace`;
      ctx.fillStyle = roseGlow;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SOINS TESTÉS · PARFUMS ENVOÛTANTS · PRIX DOUX', w / 2, h * 0.74 + 21);
      ctx.restore();
    }
  }

  // =========================================================================
  // SCENE 3 (solution - 00:13-00:19): Simplicité · 4 Univers Beauté + Vignettes Produits
  // =========================================================================
  else if (activeSlot.key === 'solution') {
    if (p < 0.42) {
      drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const sP = progress(p, 0, 0.42);

      withElementTransform(ctx, w, h, project, uid, 'solution-kicker', w / 2, h * 0.18, () => {
        ctx.save();
        const kw = Math.min(w * 0.88, 600);
        const pop = easeOutBack(progress(sP, 0, 0.45));
        ctx.translate(w / 2, h * 0.18);
        ctx.scale(pop, pop);
        roundRectPath(ctx, -kw / 2, -24, kw, 48, 24);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round(13.5 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(project.solutionKicker, 0, 1, kw - 30);
        ctx.restore();
      });

      withElementTransform(ctx, w, h, project, uid, 'solution-headline', w / 2, h * 0.41, () => {
        drawKineticWords(
          ctx,
          project.solutionHeadline,
          w / 2,
          h * 0.41,
          w * 0.84,
          Math.round(35 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.08
        );
      });

      const gridImg = assets.extraImages?.[DJIDA_BOUTIQUE_GRID_URL];
      if (gridImg && gridImg.complete && gridImg.naturalWidth > 0) {
        withElementTransform(ctx, w, h, project, uid, 'ds-sol-grid', w / 2, h * 0.74, () => {
          ctx.save();
          const gw = Math.min(w * 0.76, 580);
          const gh = isPortrait ? 190 : 210;
          const gPop = easeOutExpo(progress(sP, 0.18, 0.75));
          ctx.globalAlpha *= gPop;
          drawGlassPanel(ctx, w / 2 - gw / 2, h * 0.74 - gh / 2, gw, gh, 22, true, roseGlow);
          drawImageCover(ctx, gridImg, w / 2 - gw / 2 + 8, h * 0.74 - gh / 2 + 8, gw - 16, gh - 16, 16, true);
          ctx.restore();
        });
      }
    } else {
      ctx.fillStyle = whiteClean;
      ctx.fillRect(0, 0, w, h);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const swP = progress(p, 0.42, 1);

      const rawSteps = project.solutionSubline
        .split(/[·•|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const steps =
        rawSteps.length >= 2
          ? rawSteps.slice(0, 4)
          : [
              '1. Teint, Collagène & Savons',
              '2. Parfums & Brumes Eyfel',
              '3. Lèvres Roses & Sourire',
              '4. Livraison Express 1 Clic WhatsApp',
            ];
      const thumbs = [
        DJIDA_BOUTIQUE_PRODUCTS[0].imageUrl,
        DJIDA_BOUTIQUE_PRODUCTS[7].imageUrl,
        DJIDA_BOUTIQUE_PRODUCTS[2].imageUrl,
        DJIDA_BOUTIQUE_PRODUCTS[10].imageUrl,
      ];

      withElementTransform(ctx, w, h, project, uid, 'solution-subline', w / 2, h * 0.51, () => {
        ctx.save();
        const pw = Math.min(w * 0.88, 720);
        const rowH = isPortrait ? 78 : 86;
        const gap = 14;
        const totalH = steps.length * rowH + (steps.length - 1) * gap;
        const startY = h * 0.53 - totalH / 2;

        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.round(14 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = magenta;
        ctx.fillText('TOUT VOTRE UNIVERS BEAUTÉ EN 1 CLIC', w / 2, startY - 32);

        steps.forEach((step, idx) => {
          const ry = startY + idx * (rowH + gap);
          const slideP = easeOutExpo(progress(swP, idx * 0.09, 0.34 + idx * 0.09));
          const toggleOn = easeOutExpo(progress(swP, 0.22 + idx * 0.11, 0.5 + idx * 0.11));

          ctx.save();
          ctx.globalAlpha *= slideP;
          drawGlassPanel(ctx, w / 2 - pw / 2, ry, pw, rowH, 18, false, `${magenta}44`);

          const thumbImg = assets.extraImages?.[thumbs[idx]];
          const thumbSize = rowH - 20;
          if (thumbImg && thumbImg.complete && thumbImg.naturalWidth > 0) {
            drawImageCover(ctx, thumbImg, w / 2 - pw / 2 + 12, ry + 10, thumbSize, thumbSize, 12, true);
          }

          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(20 * fs)}px ${displayFont}`;
          ctx.fillStyle = customInk || obsidian;
          ctx.textBaseline = 'middle';
          ctx.fillText(step, w / 2 - pw / 2 + 24 + thumbSize, ry + rowH / 2, pw - 140 - thumbSize);

          drawNeonToggle(ctx, w / 2 + pw / 2 - 94, ry + rowH / 2 - 17, 68, 34, toggleOn, magenta);
          ctx.restore();
        });
        ctx.restore();
      });
    }
  }

  // =========================================================================
  // SCENE 4 (metrics - 00:20-00:25): 1 000+ Produits · 30+ Catégories · 250 F – 7 000 F
  // =========================================================================
  else if (activeSlot.key === 'metrics') {
    drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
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
      ctx.fillText('BOUTIQUE EN LIGNE · ESPACE-HADY', tx, h * 0.105, w * 0.6);

      ctx.font = `800 ${Math.round(27 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || '#ffffff';
      ctx.fillText(project.metricsHeadline, tx, h * 0.165, isPortrait ? w * 0.88 : w * 0.56);
      ctx.restore();
    });

    const cardW = isPortrait ? w * 0.88 : w * 0.54;
    const cardX = isPortrait ? w / 2 : w * 0.35;
    project.metrics.forEach((m, idx) => {
      const cy = (isPortrait ? h * 0.32 : h * 0.35) + idx * (isPortrait ? 96 : 122);
      const cPop = easeOutExpo(progress(mP, 0.06 + idx * 0.14, 0.38 + idx * 0.14));
      if (cPop <= 0.02) return;

      withElementTransform(ctx, w, h, project, uid, `metric-${idx}`, cardX, cy, () => {
        ctx.save();
        ctx.globalAlpha *= cPop;
        drawGlassPanel(ctx, cardX - cardW / 2, cy - 44, cardW, 92, 20, true, `${magenta}77`);

        const badgeW = idx === 2 ? 156 : 126;
        roundRectPath(ctx, cardX - cardW / 2 + 16, cy - 26, badgeW, 52, 14);
        ctx.fillStyle = idx === 1 ? '#ffffff' : magenta;
        ctx.fill();
        ctx.font = `800 ${Math.round((idx === 2 ? 18 : 24) * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = idx === 1 ? obsidian : '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.value, cardX - cardW / 2 + 16 + badgeW / 2, cy + 1, badgeW - 12);

        ctx.textAlign = 'left';
        ctx.font = `700 ${Math.round(16 * fs)}px ${bodyFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(m.label, cardX - cardW / 2 + badgeW + 30, cy + 1, cardW - badgeW - 48);
        ctx.restore();
      });
    });

    if (!isPortrait) {
      const phX = w * 0.79;
      const phY = h * 0.52;
      withElementTransform(ctx, w, h, project, uid, 'ds-metrics-phone', phX, phY, () => {
        const scrollOff = lerp(0, 120, easeInOutCubic(mP));
        drawOnlineBoutiquePhone(
          ctx,
          phX,
          phY,
          252,
          466,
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
  // SCENE 5 (pillars - 00:26-00:31): Nos Best-Sellers (4 Vrais Produits Photo)
  // =========================================================================
  else if (activeSlot.key === 'pillars') {
    ctx.fillStyle = whiteClean;
    ctx.fillRect(0, 0, w, h);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const pP = progress(p, 0, 1);

    withElementTransform(ctx, w, h, project, uid, 'pillars-headline', w / 2, h * 0.13, () => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = magenta;
      ctx.fillText('SÉLECTION BEST-SELLERS · EN STOCK', w / 2, h * 0.085);
      ctx.font = `800 ${Math.round(30 * fs)}px ${displayFont}`;
      ctx.fillStyle = customInk || obsidian;
      ctx.fillText(project.pillarsHeadline, w / 2, h * 0.145, w * 0.88);
      ctx.restore();
    });

    const showcaseProducts = [
      DJIDA_BOUTIQUE_PRODUCTS[0], // Luxury Cocoa & Collagène
      DJIDA_BOUTIQUE_PRODUCTS[7], // Eyfel / Parfums
      DJIDA_BOUTIQUE_PRODUCTS[2], // Kit Lèvres Roses Vaseina
      DJIDA_BOUTIQUE_PRODUCTS[3], // Blanchiment Dentaire Purple
    ];

    const cols = isPortrait ? 2 : 4;
    const cardW = isPortrait ? w * 0.42 : Math.min(265, (w * 0.88 - 60) / 4);
    const cardH = isPortrait ? 245 : 370;
    const gap = isPortrait ? 18 : 20;
    const rowW = cols * cardW + (cols - 1) * gap;
    const startX = w / 2 - rowW / 2;

    showcaseProducts.forEach((prod, idx) => {
      const col = isPortrait ? idx % 2 : idx;
      const row = isPortrait ? Math.floor(idx / 2) : 0;
      const cx = startX + col * (cardW + gap) + cardW / 2;
      const cy = (isPortrait ? h * 0.37 : h * 0.54) + row * (cardH + 18);
      const pop = easeOutBack(progress(pP, idx * 0.09, 0.38 + idx * 0.09));
      if (pop <= 0.02) return;

      const hotId = idx < 3 ? `pillar-title-${idx}` : 'ds-pillars-card';
      withElementTransform(ctx, w, h, project, uid, hotId, cx, cy, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(pop);
        ctx.translate(cx, cy + lerp(28, 0, pop));
        ctx.scale(lerp(0.88, 1, pop), lerp(0.88, 1, pop));
        drawProductPhotoCard(
          ctx,
          prod,
          -cardW / 2,
          -cardH / 2,
          cardW,
          cardH,
          assets,
          magenta,
          roseGlow,
          obsidian,
          displayFont,
          bodyFont,
          false
        );
        ctx.restore();
      });
    });

    // Quick floating extra fragrances strip at bottom
    ctx.save();
    ctx.globalAlpha *= easeOutExpo(progress(pP, 0.35, 0.75));
    const stripW = Math.min(w * 0.86, 760);
    roundRectPath(ctx, w / 2 - stripW / 2, h * 0.86, stripW, 44, 22);
    ctx.fillStyle = obsidian;
    ctx.fill();
    ctx.font = `700 ${Math.round(13 * fs)}px ${bodyFont}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '+ Savon Belle Dame Plus · Mousuf Original, Rouge & Ambré · Coffrets Cadeaux Rifakhat',
      w / 2,
      h * 0.86 + 23,
      stripW - 28
    );
    ctx.restore();
  }

  // =========================================================================
  // SCENE 6 (team - 00:32-00:37): Preuve Sociale 100% + Dakar, Rufisque & Sénégal + Coffret
  // =========================================================================
  else if (activeSlot.key === 'team') {
    if (p < 0.38) {
      drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `800 ${Math.round(22 * fs)}px ${displayFont}`;
      ctx.fillStyle = '#facc15';
      ctx.fillText('★ ★ ★ ★ ★   100 % DE SATISFACTION CLIENT', w / 2, h * 0.23);
      ctx.restore();

      withElementTransform(ctx, w, h, project, uid, 'team-headline', w / 2, h * 0.5, () => {
        drawKineticWords(
          ctx,
          project.teamHeadline,
          w / 2,
          h * 0.5,
          w * 0.82,
          Math.round(35 * fs),
          displayFont,
          customInk || '#ffffff',
          roseGlow,
          time,
          activeSlot.start + 0.06
        );
      });
    } else {
      drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
      drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
      ctx.globalAlpha = sceneAlpha;
      const bP = progress(p, 0.38, 1);
      const pct = Math.round(lerp(0, 100, easeOutExpo(progress(bP, 0.04, 0.56))));

      const barW = isPortrait ? w * 0.84 : 620;
      const barY = h * 0.31;

      withElementTransform(ctx, w, h, project, uid, 'ds-social-gauge', w / 2, barY, () => {
        ctx.save();
        ctx.font = `800 ${Math.round(62 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pct}%`, w / 2, barY - 60);

        ctx.font = `800 ${Math.round(13 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = roseGlow;
        ctx.fillText('QUALITÉ · ACCUEIL · RAPIDITÉ À DAKAR, RUFISQUE & PARTOUT AU SÉNÉGAL', w / 2, barY - 24, w * 0.88);

        roundRectPath(ctx, w / 2 - barW / 2, barY - 6, barW, 24, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fill();

        const fw = Math.max(24, (barW * pct) / 100);
        roundRectPath(ctx, w / 2 - barW / 2, barY - 6, fw, 24, 12);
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

      const zoneImages = [
        DJIDA_BOUTIQUE_PRODUCTS[10].imageUrl, // Coffret Cadeau Rifakhat + Montre
        DJIDA_BOUTIQUE_PRODUCTS[8].imageUrl,  // Mousuf Original
      ];
      project.team.forEach((card, idx) => {
        const px = isPortrait ? w / 2 : w / 2 + (idx === 0 ? -215 : 215);
        const py = isPortrait ? h * 0.62 + idx * 118 : h * 0.67;
        withElementTransform(ctx, w, h, project, uid, `team-${idx}-name`, px, py, () => {
          ctx.save();
          const pw = isPortrait ? w * 0.86 : 398;
          const ph = 132;
          drawGlassPanel(ctx, px - pw / 2, py - ph / 2, pw, ph, 22, true, idx === 0 ? magenta : '#25D366');

          const pImg = assets.extraImages?.[zoneImages[idx]];
          if (pImg && pImg.complete && pImg.naturalWidth > 0) {
            drawImageCover(ctx, pImg, px - pw / 2 + 14, py - 42, 84, 84, 16, true);
          }

          const txOff = 112;
          ctx.textAlign = 'left';
          ctx.font = `800 ${Math.round(17 * fs)}px ${displayFont}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(card.name, px - pw / 2 + txOff, py - 24, pw - txOff - 14);

          ctx.font = `800 11px "JetBrains Mono", monospace`;
          ctx.fillStyle = idx === 0 ? roseGlow : '#4ade80';
          ctx.fillText(card.role, px - pw / 2 + txOff, py + 2, pw - txOff - 14);

          ctx.font = `500 12.5px ${bodyFont}`;
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(card.quote, px - pw / 2 + txOff, py + 28, pw - txOff - 14);
          ctx.restore();
        });
      });
    }
  }

  // =========================================================================
  // SCENE 7 (cta - 00:38-00:45): Finale Boutique en Ligne + WhatsApp +221 77 811 96 99
  // =========================================================================
  else {
    drawBoutiqueBackdrop(ctx, w, h, time, obsidian, magenta, roseGlow);
    drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
    ctx.globalAlpha = sceneAlpha;
    const finP = progress(p, 0, 1);

    drawSparkle(ctx, w * 0.12, h * 0.2, 18, 6, time * 1.5, roseGlow);
    drawSparkle(ctx, w * 0.88, h * 0.2, 18, 6, -time * 1.5, magenta);

    const pad = Math.min(w, h) * 0.036;
    ctx.save();
    ctx.strokeStyle = `${magenta}99`;
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 22);
    ctx.stroke();
    ctx.restore();

    withElementTransform(ctx, w, h, project, uid, 'cta-logo', w / 2, h * 0.18, () => {
      ctx.save();
      const lPop = easeOutBack(progress(finP, 0, 0.25));
      ctx.translate(w / 2, h * 0.18);
      ctx.scale(lPop, lPop);
      drawLogoMedallion(
        ctx,
        0,
        0,
        Math.round((isPortrait ? 96 : 114) * fs),
        project,
        assets,
        obsidian,
        magenta,
        displayFont
      );
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, 'cta-slogan', w / 2, h * 0.39, () => {
      drawKineticWords(
        ctx,
        project.slogan || 'Djida Store, le raffinement à portée de main !',
        w / 2,
        h * 0.37,
        w * 0.86,
        Math.round((isPortrait ? 30 : 38) * fs),
        displayFont,
        customInk || '#ffffff',
        roseGlow,
        time,
        activeSlot.start + 0.08
      );

      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(finP, 0.12, 0.38));
      ctx.font = `600 ${Math.round(15 * fs)}px ${bodyFont}`;
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(
        project.ctaHeadline || 'N’attendez plus ! Commandez vos coups de cœur beauté en un seul message.',
        w / 2,
        h * 0.48,
        w * 0.86
      );
      ctx.restore();
    });

    // Dual Action Cards: Boutique en Ligne URL Card + WhatsApp Direct Card
    const dualPop = easeOutBack(progress(finP, 0.18, 0.48));
    if (dualPop > 0.02) {
      const boxW = isPortrait ? w * 0.86 : 420;
      const boxH = isPortrait ? 84 : 92;

      // Left / Top Card: Online Boutique URL
      const siteX = isPortrait ? w / 2 : w / 2 - boxW / 2 - 14;
      const siteY = isPortrait ? h * 0.61 : h * 0.64;
      withElementTransform(ctx, w, h, project, uid, 'ds-cta-pill', siteX, siteY, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(dualPop);
        ctx.translate(siteX, siteY);
        ctx.scale(lerp(0.88, 1, dualPop), lerp(0.88, 1, dualPop));
        drawGlassPanel(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 20, false, magenta);

        roundRectPath(ctx, -boxW / 2 + 14, -22, 44, 44, 12);
        ctx.fillStyle = magenta;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('WEB', -boxW / 2 + 36, 1);

        ctx.textAlign = 'left';
        ctx.font = `800 11px "JetBrains Mono", monospace`;
        ctx.fillStyle = magenta;
        ctx.fillText('VISITER LA BOUTIQUE EN LIGNE', -boxW / 2 + 72, -16, boxW - 92);

        ctx.font = `800 ${Math.round(13 * fs)}px ${bodyFont}`;
        ctx.fillStyle = obsidian;
        ctx.fillText(
          project.contactWebsite || DJIDA_BOUTIQUE_URL_SHORT,
          -boxW / 2 + 72,
          10,
          boxW - 90
        );
        ctx.restore();
      });

      // Right / Bottom Card: WhatsApp Direct
      const waX = isPortrait ? w / 2 : w / 2 + boxW / 2 + 14;
      const waY = isPortrait ? h * 0.74 : h * 0.64;
      withElementTransform(ctx, w, h, project, uid, 'cta-button', waX, waY, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(dualPop);
        ctx.translate(waX, waY);
        ctx.scale(lerp(0.88, 1, dualPop), lerp(0.88, 1, dualPop));
        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 20);
        const waGrad = ctx.createLinearGradient(-boxW / 2, 0, boxW / 2, 0);
        waGrad.addColorStop(0, magenta);
        waGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = waGrad;
        ctx.shadowColor = magenta;
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.shadowBlur = 0;

        roundRectPath(ctx, -boxW / 2 + 14, -22, 44, 44, 12);
        ctx.fillStyle = '#25D366';
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#052e16';
        ctx.fillText('WA', -boxW / 2 + 36, 1);

        ctx.textAlign = 'left';
        ctx.font = `800 11px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#fde047';
        ctx.fillText(project.ctaButtonText.toUpperCase(), -boxW / 2 + 72, -16, boxW - 92);

        ctx.font = `800 ${Math.round(21 * fs)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(project.contactPhone || '+221 77 811 96 99', -boxW / 2 + 72, 12, boxW - 90);
        ctx.restore();
      });
    }

    withElementTransform(ctx, w, h, project, uid, 'cta-phone', w / 2, h * 0.87, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(finP, 0.28, 0.62));
      ctx.font = `700 ${Math.round(13.5 * fs)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = roseGlow;
      ctx.textAlign = 'center';
      ctx.fillText(
        `Dakar · Rufisque · Tout le Sénégal   ·   ${project.contactEmail || 'gueyeaida189@gmail.com'}`,
        w / 2,
        h * 0.87,
        w * 0.9
      );
      ctx.restore();
    });
  }

  ctx.restore();

  if (showSubtitles && activeSlot.caption) {
    drawSubtitlesBar(ctx, w, h, activeSlot.caption, fs);
  }
}
