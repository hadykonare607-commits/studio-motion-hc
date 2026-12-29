import {
  drawBackgroundMediaLayer,
  drawBokehOrbs,
  drawBrandMark,
  drawImageCover,
  drawKineticLines,
  drawRoundedRect,
  drawSubtitlesBar,
  getBodyFont,
  getDisplayFont,
  getElementTransform,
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
  lerpColor,
  progress,
} from '@/src/motion/easing';
import {
  ComputedSceneSlot,
  ElementTransform,
  ExtraSceneItem,
  StudioProject,
  VideoEffectsConfig,
} from '@/src/types/studio';
import { resolveEditorialFilm } from '@/src/motion/cabinetHcEditorial';

const EFFECT_PARTICLES = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 67 + 11) % 100) / 100,
  y: ((i * 43 + 29) % 100) / 100,
  size: 1.5 + (i % 4) * 1.1,
  vx: ((i % 2 === 0 ? 1 : -1) * (0.015 + (i % 5) * 0.008)),
  vy: -(0.025 + (i % 6) * 0.01),
  phase: i * 0.7,
}));

const CONFETTI_PIECES = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 53 + 7) % 100) / 100,
  yOffset: ((i * 37) % 100) / 100,
  w: 7 + (i % 5) * 2,
  h: 4 + (i % 3) * 2,
  speed: 0.14 + (i % 6) * 0.03,
  sway: 0.015 + (i % 4) * 0.006,
  rotSpeed: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 5) * 0.6),
  colorIdx: i % 4,
}));

export function renderCustomSceneFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  extra: ExtraSceneItem,
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const { bgColor, accentColor } = project;
  const activeBg = lerpColor(bgColor, '#050811', 0.2);
  ctx.fillStyle = activeBg;
  ctx.fillRect(0, 0, w, h);

  const spotX = w * (0.5 + Math.sin(time * 0.4) * 0.14);
  const spotY = h * (0.45 + Math.cos(time * 0.3) * 0.1);
  const rad = ctx.createRadialGradient(spotX, spotY, 20, spotX, spotY, Math.max(w, h) * 0.7);
  rad.addColorStop(0, `${accentColor}30`);
  rad.addColorStop(0.65, activeBg);
  rad.addColorStop(1, '#040609');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  drawBackgroundMediaLayer(ctx, w, h, time, project, activeSlot, assets);
  drawBokehOrbs(ctx, w, h, time, accentColor, false);

  const isPortrait = h > w;
  const isSquare = Math.abs(w - h) < 20;
  const fontScale = isPortrait ? 0.8 : isSquare ? 0.92 : 1;
  const displayFont = getDisplayFont(project.fontPairing);
  const bodyFont = getBodyFont(project.fontPairing);

  const enter = easeOutExpo(progress(time, activeSlot.start, activeSlot.start + 0.42));
  const exit = easeInOutCubic(progress(time, activeSlot.end - 0.38, activeSlot.end));
  const sceneAlpha = clamp(enter * (1 - exit), 0, 1);

  ctx.save();
  ctx.globalAlpha = sceneAlpha;
  const maxTextW = isPortrait ? w * 0.84 : w * 0.78;
  const localStart = activeSlot.start;
  const uid = activeSlot.uid;

  if (extra.layout === 'split-card') {
    const cardW = isPortrait ? w * 0.86 : w * 0.78;
    const cardH = isPortrait ? h * 0.56 : h * 0.58;
    const sc = lerp(0.92, 1, enter);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(sc, sc);
    drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 26);
    ctx.fillStyle = 'rgba(13, 19, 30, 0.86)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `${accentColor}55`;
    ctx.stroke();
    ctx.restore();

    drawBrandMark(ctx, w / 2, h * 0.29, Math.round(72 * fontScale), project, assets.logoImg);

    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, h * 0.39, () => {
      ctx.save();
      ctx.font = `700 ${Math.round(14 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.fillText(extra.kicker, w / 2, h * 0.39);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.52, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        h * 0.52,
        cardW - 64,
        Math.round(36 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.12,
        project.styleId
      );
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, w / 2, h * 0.67, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(time, localStart + 0.45, localStart + 0.95));
      ctx.font = `500 ${Math.round(17 * fontScale)}px ${bodyFont}`;
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.textAlign = 'center';
      ctx.fillText(extra.subline, w / 2, h * 0.67, cardW - 60);
      ctx.restore();
    });
  } else if (extra.layout === 'kpi-focus') {
    const badgeP = easeOutBack(progress(time, localStart + 0.1, localStart + 0.65));
    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, h * 0.36, () => {
      ctx.save();
      ctx.translate(w / 2, h * 0.36);
      ctx.scale(lerp(0.75, 1, badgeP), lerp(0.75, 1, badgeP));
      ctx.font = `800 ${Math.round(88 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(extra.kicker || '100%', 0, 0, maxTextW);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.56, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        h * 0.56,
        maxTextW,
        Math.round(38 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.25,
        project.styleId
      );
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, w / 2, h * 0.72, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(time, localStart + 0.55, localStart + 1.05));
      ctx.font = `500 ${Math.round(18 * fontScale)}px ${bodyFont}`;
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.textAlign = 'center';
      ctx.fillText(extra.subline, w / 2, h * 0.72, maxTextW);
      ctx.restore();
    });
  } else if (extra.layout === 'before-after') {
    const headY = isPortrait ? h * 0.19 : h * 0.2;
    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, headY, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        headY,
        maxTextW,
        Math.round(36 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.08,
        project.styleId
      );
    });

    const pair = extra.items && extra.items.length >= 2
      ? extra.items
      : [
          { title: 'AVANT', subtitle: extra.kicker || 'Processus lent et manuel' },
          { title: 'APRÈS', subtitle: extra.subline || 'Résultat rapide & maîtrisé' },
        ];
    const cardW = isPortrait ? w * 0.84 : Math.min(470, w * 0.4);
    const cardH = isPortrait ? 190 : 250;

    const pLeft = easeOutExpo(progress(time, localStart + 0.3, localStart + 0.85));
    const leftX = isPortrait ? w / 2 : w / 2 - cardW / 2 - 18;
    const leftY = isPortrait ? h * 0.43 : h * 0.56;
    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, leftX, leftY, () => {
      ctx.save();
      ctx.globalAlpha *= pLeft;
      ctx.translate(leftX + lerp(-30, 0, pLeft), leftY);
      drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
      ctx.fillStyle = 'rgba(28, 12, 16, 0.88)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(13 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(pair[0].title.toUpperCase(), 0, -44);

      ctx.font = `700 ${Math.round(22 * fontScale)}px ${displayFont}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(pair[0].subtitle, 0, 12, cardW - 44);
      ctx.restore();
    });

    const pRight = easeOutBack(progress(time, localStart + 0.55, localStart + 1.1));
    const rightX = isPortrait ? w / 2 : w / 2 + cardW / 2 + 18;
    const rightY = isPortrait ? h * 0.72 : h * 0.56;
    withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, rightX, rightY, () => {
      ctx.save();
      ctx.globalAlpha *= clamp(pRight);
      ctx.translate(rightX + lerp(30, 0, clamp(pRight)), rightY);
      drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
      ctx.fillStyle = 'rgba(13, 19, 30, 0.92)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(13 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.fillText(pair[1].title.toUpperCase(), 0, -44);

      ctx.font = `700 ${Math.round(22 * fontScale)}px ${displayFont}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(pair[1].subtitle, 0, 12, cardW - 44);
      ctx.restore();
    });
  } else if (extra.layout === 'steps-3') {
    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, h * 0.14, () => {
      ctx.save();
      ctx.font = `700 ${Math.round(14 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.fillText(extra.kicker, w / 2, h * 0.14);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.24, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        h * 0.24,
        maxTextW,
        Math.round(34 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.08,
        project.styleId
      );
    });

    const steps = extra.items && extra.items.length >= 3
      ? extra.items.slice(0, 3)
      : [
          { title: '1. Audit', subtitle: 'Analyse immédiate de votre besoin' },
          { title: '2. Déploiement', subtitle: 'Mise en place clé en main' },
          { title: '3. Croissance', subtitle: 'Résultats mesurables garantis' },
        ];
    const cols = isPortrait ? 1 : 3;
    const cardW = isPortrait ? w * 0.8 : (w * 0.84) / 3 - 18;
    const cardH = isPortrait ? 145 : 230;

    steps.forEach((st, idx) => {
      const sp = easeOutBack(progress(time, localStart + 0.25 + idx * 0.2, localStart + 0.85 + idx * 0.2));
      if (sp < 0.01) return;
      const cx = cols === 1 ? w / 2 : w * 0.5 + (idx - 1) * (cardW + 22);
      const cy = cols === 1 ? h * 0.42 + idx * (cardH + 18) : h * 0.58;

      withElementTransform(ctx, w, h, project, uid, `${uid}-step-${idx}`, cx, cy, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(sp);
        ctx.translate(cx, cy + lerp(24, 0, sp));
        drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 20);
        ctx.fillStyle = 'rgba(13, 19, 30, 0.88)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `${accentColor}55`;
        ctx.stroke();

        // Step number pill
        drawRoundedRect(ctx, -cardW / 2 + 22, -cardH / 2 + 20, 44, 28, 14);
        ctx.fillStyle = accentColor;
        ctx.fill();
        ctx.font = `800 13px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#090d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`0${idx + 1}`, -cardW / 2 + 44, -cardH / 2 + 34);

        ctx.textAlign = 'left';
        ctx.font = `800 ${Math.round(21 * fontScale)}px ${displayFont}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(st.title, -cardW / 2 + 22, 6, cardW - 44);

        ctx.font = `500 ${Math.round(15 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText(st.subtitle, -cardW / 2 + 22, 42, cardW - 44);
        ctx.restore();
      });
    });
  } else if (extra.layout === 'testimonial') {
    const cardW = isPortrait ? w * 0.88 : w * 0.76;
    const cardH = isPortrait ? h * 0.54 : h * 0.6;
    const cardP = easeOutExpo(progress(time, localStart + 0.08, localStart + 0.6));

    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, h * 0.25, () => {
      ctx.save();
      ctx.globalAlpha *= cardP;
      // 5 golden stars
      const starGap = 28;
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(w / 2 + (i - 2) * starGap, h * 0.25);
        drawStarPolygon(ctx, 10, 4.5, 5);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.save();
    ctx.globalAlpha *= cardP;
    drawRoundedRect(ctx, w / 2 - cardW / 2, h / 2 - cardH / 2, cardW, cardH, 28);
    ctx.fillStyle = 'rgba(13, 19, 30, 0.82)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `${accentColor}45`;
    ctx.stroke();
    ctx.restore();

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.47, () => {
      drawKineticLines(
        ctx,
        `« ${extra.headline} »`,
        w / 2,
        h * 0.47,
        cardW - 80,
        Math.round(30 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.2,
        project.styleId
      );
    });

    const authP = easeOutExpo(progress(time, localStart + 0.55, localStart + 1.05));
    withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, w / 2, h * 0.71, () => {
      ctx.save();
      ctx.globalAlpha *= authP;
      const author = extra.authorName || extra.kicker || 'Client Vérifié';
      const role = extra.authorRole || extra.subline || 'Direction Générale';
      ctx.beginPath();
      ctx.arc(w / 2 - 110, h * 0.71, 22, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();
      ctx.font = `800 14px ${displayFont}`;
      ctx.fillStyle = '#090d14';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(author), w / 2 - 110, h * 0.71 + 1);

      ctx.textAlign = 'left';
      ctx.font = `700 ${Math.round(18 * fontScale)}px ${displayFont}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(author, w / 2 - 74, h * 0.71 - 9);
      ctx.font = `500 ${Math.round(14 * fontScale)}px ${bodyFont}`;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(role, w / 2 - 74, h * 0.71 + 13);
      ctx.restore();
    });
  } else if (extra.layout === 'pricing-spotlight') {
    const cardW = isPortrait ? w * 0.86 : Math.min(640, w * 0.62);
    const cardH = isPortrait ? h * 0.68 : h * 0.74;

    ctx.save();
    ctx.globalAlpha *= enter;
    drawRoundedRect(ctx, w / 2 - cardW / 2, h / 2 - cardH / 2, cardW, cardH, 28);
    ctx.fillStyle = 'rgba(13, 19, 30, 0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accentColor;
    ctx.stroke();
    ctx.restore();

    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, h * 0.24, () => {
      ctx.save();
      const pw = Math.min(cardW * 0.68, 280);
      drawRoundedRect(ctx, w / 2 - pw / 2, h * 0.24 - 18, pw, 36, 18);
      ctx.fillStyle = accentColor;
      ctx.fill();
      ctx.font = `800 ${Math.round(14 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#090d14';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(extra.priceTag || extra.kicker || 'OFFRE PRO', w / 2, h * 0.24 + 1, pw - 24);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.39, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        h * 0.39,
        cardW - 60,
        Math.round(34 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.14,
        project.styleId
      );
    });

    const bullets = extra.items && extra.items.length > 0
      ? extra.items.slice(0, 3)
      : [{ title: extra.subline || 'Livraison rapide & accompagnement dédié', subtitle: '' }];
    withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, w / 2, h * 0.6, () => {
      ctx.save();
      ctx.globalAlpha *= easeOutExpo(progress(time, localStart + 0.35, localStart + 0.9));
      bullets.forEach((b, i) => {
        const by = h * 0.53 + i * 38;
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.round(16 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fillText(`✓  ${b.title}${b.subtitle ? ` · ${b.subtitle}` : ''}`, w / 2, by, cardW - 56);
      });
      ctx.restore();
    });

    if (extra.ctaText.trim()) {
      const btnP = easeOutBack(progress(time, localStart + 0.55, localStart + 1.05));
      withElementTransform(ctx, w, h, project, uid, `${uid}-cta`, w / 2, h * 0.78, () => {
        ctx.save();
        ctx.globalAlpha *= clamp(btnP);
        const bw = Math.min(cardW * 0.76, 330);
        ctx.translate(w / 2, h * 0.78);
        ctx.scale(lerp(0.88, 1, btnP), lerp(0.88, 1, btnP));
        drawRoundedRect(ctx, -bw / 2, -25, bw, 50, 25);
        ctx.fillStyle = accentColor;
        ctx.fill();
        ctx.font = `800 ${Math.round(16 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = '#090d14';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(extra.ctaText, 0, 1, bw - 28);
        ctx.restore();
      });
    }
  } else {
    // Centered editorial layout
    const kickY = isPortrait ? h * 0.28 : h * 0.26;
    withElementTransform(ctx, w, h, project, uid, `${uid}-kicker`, w / 2, kickY, () => {
      ctx.save();
      ctx.font = `700 ${Math.round(15 * fontScale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.fillText(extra.kicker, w / 2, kickY);
      ctx.restore();
    });

    withElementTransform(ctx, w, h, project, uid, `${uid}-headline`, w / 2, h * 0.48, () => {
      drawKineticLines(
        ctx,
        extra.headline,
        w / 2,
        h * 0.48,
        maxTextW,
        Math.round(44 * fontScale),
        displayFont,
        '#ffffff',
        accentColor,
        time,
        localStart + 0.12,
        project.styleId
      );
    });

    const subP = easeOutExpo(progress(time, localStart + 0.45, localStart + 1.0));
    const subY = isPortrait ? h * 0.7 : h * 0.72;
    if (subP > 0.02) {
      withElementTransform(ctx, w, h, project, uid, `${uid}-subline`, w / 2, subY, () => {
        ctx.save();
        ctx.globalAlpha *= subP;
        ctx.font = `500 ${Math.round(18 * fontScale)}px ${bodyFont}`;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.textAlign = 'center';
        ctx.fillText(extra.subline, w / 2, subY, maxTextW);
        ctx.restore();
      });
    }

    if (extra.ctaText.trim()) {
      const btnP = easeOutBack(progress(time, localStart + 0.65, localStart + 1.15));
      if (btnP > 0.02) {
        const bw = Math.min(w * 0.7, 340);
        withElementTransform(ctx, w, h, project, uid, `${uid}-cta`, w / 2, h * 0.83, () => {
          ctx.save();
          ctx.globalAlpha *= clamp(btnP);
          ctx.translate(w / 2, h * 0.83);
          ctx.scale(lerp(0.85, 1, btnP), lerp(0.85, 1, btnP));
          drawRoundedRect(ctx, -bw / 2, -26, bw, 52, 26);
          ctx.fillStyle = accentColor;
          ctx.fill();
          ctx.font = `700 ${Math.round(17 * fontScale)}px ${bodyFont}`;
          ctx.fillStyle = '#090d14';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(extra.ctaText, 0, 1, bw - 32);
          ctx.restore();
        });
      }
    }
  }

  ctx.restore();

  if (showSubtitles) {
    drawSubtitlesBar(ctx, w, h, activeSlot.caption, fontScale);
  }
}

function drawStarPolygon(
  ctx: CanvasRenderingContext2D,
  outerR: number,
  innerR: number,
  points = 5
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawArrowPolygon(ctx: CanvasRenderingContext2D, bw: number, bh: number): void {
  const hw = bw / 2;
  const hh = bh / 2;
  const shaftH = hh * 0.36;
  const headW = bw * 0.34;
  ctx.beginPath();
  ctx.moveTo(-hw, -shaftH);
  ctx.lineTo(hw - headW, -shaftH);
  ctx.lineTo(hw - headW, -hh);
  ctx.lineTo(hw, 0);
  ctx.lineTo(hw - headW, hh);
  ctx.lineTo(hw - headW, shaftH);
  ctx.lineTo(-hw, shaftH);
  ctx.closePath();
}

export function renderCanvasOverlays(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  assets?: StudioAssets
): void {
  const overlays = project.overlays;
  if (!overlays || overlays.length === 0) return;

  const localT = Math.max(0, time - activeSlot.start);
  const scaleRef = Math.min(w, h) / 720;

  for (const item of overlays) {
    if (item.scope !== 'all' && item.scope !== activeSlot.uid) continue;

    let animScale = 1;
    let animAlpha = 1;
    let animDx = 0;
    let animDy = 0;
    let animRot = 0;

    if (item.animation === 'pop') {
      const p = easeOutBack(progress(localT, 0.05, 0.52));
      animScale = lerp(0.55, 1, p);
      animAlpha = clamp(p * 1.4);
    } else if (item.animation === 'slide-up') {
      const p = easeOutExpo(progress(localT, 0.05, 0.55));
      animDy = lerp(38, 0, p);
      animAlpha = p;
    } else if (item.animation === 'float') {
      const p = easeOutExpo(progress(localT, 0, 0.35));
      animAlpha = p;
      animDy = Math.sin(time * 2.2 + item.x * 6) * 8;
    } else if (item.animation === 'pulse') {
      animScale = 1 + Math.sin(time * 4.2) * 0.055;
    } else if (item.animation === 'spin') {
      animRot = (time * 32) % 360;
    }

    const cx = item.x * w + animDx;
    const cy = item.y * h + animDy;
    const bw = Math.max(24, item.width * w);
    const bh = Math.max(16, item.height * h);

    ctx.save();
    ctx.globalAlpha = clamp(item.opacity * animAlpha, 0, 1);
    ctx.translate(cx, cy);
    ctx.rotate(((item.rotation + animRot) * Math.PI) / 180);
    ctx.scale(animScale, animScale);

    if (item.kind === 'image') {
      const img = item.imageUrl ? assets?.extraImages?.[item.imageUrl] : undefined;
      const rad = item.borderRadius ?? 18;
      if (img && img.complete && img.naturalWidth > 0) {
        if (item.objectFit === 'contain') {
          ctx.save();
          drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, rad);
          ctx.clip();
          const ir = img.width / Math.max(1, img.height);
          const br = bw / Math.max(1, bh);
          const dw = ir > br ? bw : bh * ir;
          const dh = ir > br ? bw / ir : bh;
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        } else {
          drawImageCover(ctx, img, -bw / 2, -bh / 2, bw, bh, rad, false);
        }
      } else {
        drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, rad);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fill();
      }
      if (item.strokeWidth > 0) {
        drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, rad);
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'rect') {
      drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, Math.min(20, Math.min(bw, bh) * 0.2));
      if (item.fillColor !== 'transparent') {
        ctx.fillStyle = item.fillColor;
        ctx.fill();
      }
      if (item.strokeWidth > 0) {
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'pill' || item.kind === 'badge') {
      const rad = item.kind === 'pill' ? Math.min(bw, bh) / 2 : 12;
      drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, rad);
      ctx.fillStyle = item.fillColor;
      ctx.fill();
      if (item.strokeWidth > 0) {
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'circle') {
      ctx.beginPath();
      ctx.ellipse(0, 0, bw / 2, bh / 2, 0, 0, Math.PI * 2);
      if (item.fillColor !== 'transparent') {
        ctx.fillStyle = item.fillColor;
        ctx.fill();
      }
      if (item.strokeWidth > 0) {
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'star') {
      const rOuter = Math.min(bw, bh) / 2;
      drawStarPolygon(ctx, rOuter, rOuter * 0.44, 5);
      ctx.fillStyle = item.fillColor;
      ctx.fill();
      if (item.strokeWidth > 0) {
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'arrow') {
      drawArrowPolygon(ctx, bw, bh);
      ctx.fillStyle = item.fillColor;
      ctx.fill();
      if (item.strokeWidth > 0) {
        ctx.lineWidth = item.strokeWidth;
        ctx.strokeStyle = item.strokeColor;
        ctx.stroke();
      }
    } else if (item.kind === 'line') {
      drawRoundedRect(ctx, -bw / 2, -Math.max(3, item.strokeWidth + 2) / 2, bw, Math.max(4, item.strokeWidth + 2), 4);
      ctx.fillStyle = item.fillColor;
      ctx.fill();
    }

    if (item.text.trim()) {
      const fSize = Math.max(12, Math.round(item.fontSize * scaleRef));
      ctx.font = `700 ${fSize}px ${getDisplayFont(project.fontPairing)}`;
      ctx.fillStyle = item.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.text, 0, item.kind === 'image' ? bh / 2 - fSize : 1, Math.max(40, bw - 18));
    }

    ctx.restore();
  }
}

export function renderVideoEffects(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  effectsInput?: VideoEffectsConfig,
  activeSlot?: ComputedSceneSlot
): void {
  const baseFx: VideoEffectsConfig = effectsInput ??
    project.effects ?? {
      particles: false,
      vignette: false,
      scanlines: false,
      grain: false,
      lightLeak: false,
      glitchBeat: false,
      confetti: false,
      borderFrame: false,
      colorFilter: 'none',
      intensity: 0.85,
    };
  const sceneOverride = activeSlot ? project.sceneEffects?.[activeSlot.uid] : undefined;
  const fx: VideoEffectsConfig = sceneOverride ? { ...baseFx, ...sceneOverride } : baseFx;
  if (
    !fx.particles &&
    !fx.vignette &&
    !fx.scanlines &&
    !fx.grain &&
    !fx.lightLeak &&
    !fx.glitchBeat &&
    !fx.confetti &&
    !fx.borderFrame &&
    (!fx.colorFilter || fx.colorFilter === 'none')
  ) {
    return;
  }

  const intensity = clamp(fx.intensity ?? 0.85, 0.1, 1.5);

  // 1. Color grading filter
  if (fx.colorFilter && fx.colorFilter !== 'none') {
    ctx.save();
    if (fx.colorFilter === 'warm-gold') {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(250, 180, 60, ${(0.12 * intensity).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (fx.colorFilter === 'cool-tech') {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(40, 145, 255, ${(0.13 * intensity).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (fx.colorFilter === 'high-contrast') {
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.14 * intensity).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (fx.colorFilter === 'noir') {
      ctx.globalCompositeOperation = 'saturation';
      ctx.fillStyle = '#000000';
      ctx.globalAlpha = clamp(0.85 * intensity, 0, 1);
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // 2. Floating dust / spark particles
  if (fx.particles) {
    ctx.save();
    EFFECT_PARTICLES.forEach((p) => {
      const px = (((p.x + time * p.vx) % 1.1) + 1.1) % 1.1 - 0.05;
      const py = (((p.y + time * p.vy) % 1.1) + 1.1) % 1.1 - 0.05;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.4 + p.phase));
      ctx.globalAlpha = clamp(0.55 * intensity * twinkle, 0, 1);
      ctx.fillStyle = project.accentColor;
      ctx.beginPath();
      ctx.arc(px * w, py * h, p.size * (0.8 + 0.4 * intensity), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 3. Confetti shower
  if (fx.confetti) {
    const palette = [project.accentColor, project.secondaryColor, '#ffffff', '#38bdf8'];
    ctx.save();
    CONFETTI_PIECES.forEach((c) => {
      const cy = (((c.yOffset + time * c.speed) % 1.12) - 0.06) * h;
      const cx = (c.x + Math.sin(time * 3.1 + c.yOffset * 10) * c.sway) * w;
      ctx.save();
      ctx.globalAlpha = clamp(0.8 * intensity, 0, 1);
      ctx.translate(cx, cy);
      ctx.rotate(time * c.rotSpeed);
      ctx.fillStyle = palette[c.colorIdx];
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    });
    ctx.restore();
  }

  // 4. Warm Light Leak flare
  if (fx.lightLeak) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lx = w * (0.18 + Math.sin(time * 0.55) * 0.12);
    const ly = h * (0.2 + Math.cos(time * 0.42) * 0.14);
    const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.max(w, h) * 0.52);
    g.addColorStop(0, `rgba(255, 196, 92, ${(0.34 * intensity).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(249, 115, 22, ${(0.16 * intensity).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 5. Glitch / RGB split pulse on beat
  if (fx.glitchBeat) {
    const beatCycle = (time * 1.9) % 1;
    if (beatCycle < 0.09) {
      ctx.save();
      const sliceY = ((Math.floor(time * 24) * 97) % 80) * 0.01 * h;
      const sliceH = Math.max(18, h * 0.06 * intensity);
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 * intensity).toFixed(3)})`;
      ctx.fillRect(0, sliceY, w, sliceH);
      ctx.fillStyle = `rgba(244, 63, 94, ${(0.2 * intensity).toFixed(3)})`;
      ctx.fillRect(0, (sliceY + sliceH * 1.6) % h, w, sliceH * 0.5);
      ctx.restore();
    }
  }

  // 6. Subtle CRT / Monitor scanlines
  if (fx.scanlines) {
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.18 * intensity).toFixed(3)})`;
    for (let y = 0; y < h; y += 5) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.restore();
  }

  // 7. Deterministic film grain specks
  if (fx.grain) {
    ctx.save();
    const seed = Math.floor(time * 24);
    const count = Math.round(140 * intensity);
    for (let i = 0; i < count; i++) {
      const gx = ((seed * 131 + i * 293) % 997) / 997;
      const gy = ((seed * 197 + i * 419) % 991) / 991;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(gx * w, gy * h, 2, 2);
    }
    ctx.restore();
  }

  // 8. Architectural animated border frame
  if (fx.borderFrame) {
    const pad = Math.min(w, h) * 0.032;
    ctx.save();
    ctx.strokeStyle = project.accentColor;
    ctx.globalAlpha = clamp(0.55 * intensity, 0, 1);
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 16);
    ctx.stroke();

    // Corner ticks
    const cLen = 20;
    ctx.lineWidth = 3;
    ctx.globalAlpha = clamp(0.9 * intensity, 0, 1);
    ctx.beginPath();
    ctx.moveTo(pad, pad + cLen);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + cLen, pad);
    ctx.moveTo(w - pad - cLen, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + cLen);
    ctx.moveTo(pad, h - pad - cLen);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + cLen, h - pad);
    ctx.moveTo(w - pad - cLen, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - cLen);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Cinema vignette
  if (fx.vignette) {
    ctx.save();
    const g = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.34,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.72
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${clamp(0.68 * intensity, 0, 0.88).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

export interface DirectTextHotspot {
  id: string;
  label: string;
  value: string;
  kindTag: 'text' | 'image' | 'shape' | 'mockup';
  hidden: boolean;
  x: number; // transformed center X (0..1)
  y: number; // transformed center Y (0..1)
  w: number; // transformed width
  h: number; // transformed height
  baseX: number;
  baseY: number;
  baseW: number;
  baseH: number;
  canEditText: boolean;
  canReplaceImage: boolean;
  imageUrl?: string | null;
  transform: ElementTransform;
  applyValue: (project: StudioProject, nextVal: string) => StudioProject;
  applyImage?: (project: StudioProject, nextUrl: string | null) => StudioProject;
}

type RawHotspot = Omit<
  DirectTextHotspot,
  'baseX' | 'baseY' | 'baseW' | 'baseH' | 'transform' | 'canEditText' | 'kindTag' | 'hidden' | 'canReplaceImage'
> & {
  canEditText?: boolean;
  kindTag?: 'text' | 'image' | 'shape' | 'mockup';
  canReplaceImage?: boolean;
};

function withHotspotTransforms(
  project: StudioProject,
  slotUid: string,
  list: RawHotspot[],
  includeHidden = false
): DirectTextHotspot[] {
  const mapped: DirectTextHotspot[] = list.map((item) => {
    const tr = getElementTransform(project, slotUid, item.id);
    return {
      ...item,
      kindTag: item.kindTag ?? 'text',
      hidden: Boolean(tr.hidden),
      canEditText: item.canEditText ?? true,
      canReplaceImage: item.canReplaceImage ?? false,
      baseX: item.x,
      baseY: item.y,
      baseW: item.w,
      baseH: item.h,
      transform: tr,
      x: clamp(item.x + tr.dx, 0.05, 0.95),
      y: clamp(item.y + tr.dy, 0.05, 0.95),
      w: clamp(item.w * tr.scale, 0.06, 0.95),
      h: clamp(item.h * tr.scale, 0.05, 0.92),
    };
  });
  return includeHidden ? mapped : mapped.filter((h) => !h.hidden);
}

export function getEditableSceneHotspots(
  project: StudioProject,
  activeSlot: ComputedSceneSlot,
  includeHidden = false
): DirectTextHotspot[] {
  if (activeSlot.key === 'extra' && activeSlot.extraScene) {
    const uid = activeSlot.extraScene.uid;
    const updateExtra = (
      p: StudioProject,
      patch: Partial<ExtraSceneItem>
    ): StudioProject => ({
      ...p,
      extraScenes: (p.extraScenes ?? []).map((sc) =>
        sc.uid === uid ? { ...sc, ...patch } : sc
      ),
    });

    if (activeSlot.extraScene.sourceKind === 'custom') {
      const ex = activeSlot.extraScene;
      const raw: RawHotspot[] = [];

      if (ex.layout === 'before-after') {
        raw.push(
          {
            id: `${uid}-headline`,
            label: 'Titre comparatif',
            value: ex.headline,
            x: 0.5,
            y: 0.2,
            w: 0.78,
            h: 0.16,
            applyValue: (p, v) => updateExtra(p, { headline: v }),
          },
          {
            id: `${uid}-kicker`,
            label: 'Carte Avant',
            value: ex.items?.[0]?.subtitle ?? ex.kicker,
            x: 0.3,
            y: 0.56,
            w: 0.37,
            h: 0.34,
            applyValue: (p, v) =>
              updateExtra(p, {
                kicker: v,
                items: ex.items ? [{ ...ex.items[0], subtitle: v }, ...ex.items.slice(1)] : undefined,
              }),
          },
          {
            id: `${uid}-subline`,
            label: 'Carte Après',
            value: ex.items?.[1]?.subtitle ?? ex.subline,
            x: 0.7,
            y: 0.56,
            w: 0.37,
            h: 0.34,
            applyValue: (p, v) =>
              updateExtra(p, {
                subline: v,
                items:
                  ex.items && ex.items.length > 1
                    ? [ex.items[0], { ...ex.items[1], subtitle: v }, ...ex.items.slice(2)]
                    : undefined,
              }),
          }
        );
      } else if (ex.layout === 'steps-3') {
        raw.push(
          {
            id: `${uid}-kicker`,
            label: 'Surtitre étapes',
            value: ex.kicker,
            x: 0.5,
            y: 0.14,
            w: 0.44,
            h: 0.08,
            applyValue: (p, v) => updateExtra(p, { kicker: v }),
          },
          {
            id: `${uid}-headline`,
            label: 'Titre principal',
            value: ex.headline,
            x: 0.5,
            y: 0.24,
            w: 0.76,
            h: 0.14,
            applyValue: (p, v) => updateExtra(p, { headline: v }),
          },
          ...[0, 1, 2].map((i) => ({
            id: `${uid}-step-${i}`,
            label: `Étape ${i + 1}`,
            value: ex.items?.[i]?.title ?? `Étape ${i + 1}`,
            x: 0.22 + i * 0.28,
            y: 0.58,
            w: 0.26,
            h: 0.32,
            applyValue: (p: StudioProject, v: string) => {
              const curr = ex.items
                ? [...ex.items]
                : [
                    { title: '1. Audit', subtitle: 'Analyse' },
                    { title: '2. Action', subtitle: 'Mise en place' },
                    { title: '3. Succès', subtitle: 'Croissance' },
                  ];
              curr[i] = { ...curr[i], title: v };
              return updateExtra(p, { items: curr });
            },
          }))
        );
      } else {
        raw.push(
          {
            id: `${uid}-kicker`,
            label: ex.layout === 'testimonial' ? 'Étoiles / Badge' : 'Badge / Kicker',
            value: ex.priceTag ?? ex.kicker,
            x: 0.5,
            y: ex.layout === 'pricing-spotlight' ? 0.24 : 0.26,
            w: 0.42,
            h: 0.09,
            applyValue: (p, v) => updateExtra(p, ex.priceTag ? { priceTag: v } : { kicker: v }),
          },
          {
            id: `${uid}-headline`,
            label: ex.layout === 'testimonial' ? 'Citation client' : 'Titre principal',
            value: ex.headline,
            x: 0.5,
            y: ex.layout === 'pricing-spotlight' ? 0.39 : 0.48,
            w: 0.76,
            h: 0.22,
            applyValue: (p, v) => updateExtra(p, { headline: v }),
          },
          {
            id: `${uid}-subline`,
            label: ex.layout === 'testimonial' ? 'Nom / Auteur' : 'Sous-titre',
            value: ex.authorName ?? ex.subline,
            x: 0.5,
            y: ex.layout === 'pricing-spotlight' ? 0.6 : 0.71,
            w: 0.68,
            h: 0.12,
            applyValue: (p, v) => updateExtra(p, ex.authorName ? { authorName: v } : { subline: v }),
          }
        );
        if (ex.ctaText.trim()) {
          raw.push({
            id: `${uid}-cta`,
            label: 'Bouton CTA',
            value: ex.ctaText,
            x: 0.5,
            y: ex.layout === 'pricing-spotlight' ? 0.78 : 0.83,
            w: 0.34,
            h: 0.09,
            applyValue: (p, v) => updateExtra(p, { ctaText: v }),
          });
        }
      }

      return withHotspotTransforms(project, uid, raw, includeHidden);
    }

    // Duplicated builtin scene: mutate its isolated patch!
    const kind = activeSlot.extraScene.sourceKind;
    const merged = { ...project, ...activeSlot.extraScene.patch };
    const patchExtra = (
      p: StudioProject,
      updater: (base: StudioProject) => Partial<StudioProject>
    ): StudioProject => ({
      ...p,
      extraScenes: (p.extraScenes ?? []).map((sc) => {
        if (sc.uid !== uid) return sc;
        const curr = { ...p, ...sc.patch };
        return {
          ...sc,
          patch: { ...sc.patch, ...updater(curr) },
        };
      }),
    });

    return withHotspotTransforms(
      project,
      uid,
      getBuiltinHotspotsForKey(kind, merged, (p, fn) => patchExtra(p, fn)),
      includeHidden
    );
  }

  if (activeSlot.key === 'extra') return [];
  return withHotspotTransforms(
    project,
    activeSlot.uid,
    getBuiltinHotspotsForKey(activeSlot.key, project, (p, fn) => ({
      ...p,
      ...fn(p),
    })),
    includeHidden
  );
}

function updateMockupSlot(
  curr: StudioProject,
  idx: 0 | 1 | 2,
  nextUrl: string | null
): Partial<StudioProject> {
  const imgs: [string | null, string | null, string | null] = [
    curr.mockupImages?.[0] ?? null,
    curr.mockupImages?.[1] ?? null,
    curr.mockupImages?.[2] ?? null,
  ];
  imgs[idx] = nextUrl;
  return { mockupImages: imgs };
}

function getBuiltinHotspotsForKey(
  key: 'hook' | 'tension' | 'solution' | 'metrics' | 'pillars' | 'team' | 'cta',
  project: StudioProject,
  apply: (
    project: StudioProject,
    updater: (curr: StudioProject) => Partial<StudioProject>
  ) => StudioProject
): RawHotspot[] {
  const isDjida = project.styleId === 'djida-store' || project.styleId === 'djida-boutique';
  const isRenaitre = project.styleId === 'renaitre-association';
  const isCabinetHc = project.styleId === 'cabinet-hc';
  const isCabinetHcLight = project.styleId === 'cabinet-hc-light';
  const isAgence = project.styleId === 'agence-showcase';
  const isTroiscoups = project.styleId === 'troiscoups-ui';

  if (isDjida) {
    switch (key) {
      case 'hook':
        return [
          {
            id: 'ds-hook-logo',
            label: 'Logo Officiel Djida Store',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.38,
            w: 0.28,
            h: 0.34,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'hook-tag',
            label: 'Badge La Rose du Raffinement',
            kindTag: 'text',
            value: project.hookTag,
            x: 0.5,
            y: 0.68,
            w: 0.46,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookTag: v })),
          },
          {
            id: 'hook-headline',
            label: 'Titre d’Ouverture Beauté',
            kindTag: 'text',
            value: project.hookHeadline,
            x: 0.5,
            y: 0.46,
            w: 0.64,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
          },
          {
            id: 'hook-subline',
            label: 'Bandeau Défilant Vitrine',
            kindTag: 'text',
            value: project.hookSubline,
            x: 0.5,
            y: 0.78,
            w: 0.68,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookSubline: v })),
          },
        ];
      case 'tension':
        return [
          {
            id: 'tension-headline',
            label: 'Promesse Vitrine Accueil',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.29,
            y: 0.44,
            w: 0.42,
            h: 0.28,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
          {
            id: 'ds-tension-screen',
            label: 'Capture Vitrine d’Accueil',
            kindTag: 'image',
            value: '',
            x: 0.73,
            y: 0.5,
            w: 0.44,
            h: 0.62,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[1] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 1, url)),
          },
          {
            id: 'tension-bad',
            label: 'Pilule Dès 250 FCFA',
            kindTag: 'text',
            value: project.tensionQuoteBad,
            x: 0.5,
            y: 0.86,
            w: 0.42,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ tensionQuoteBad: v })),
          },
          {
            id: 'tension-verdict',
            label: 'Verdict 100% Authentique',
            kindTag: 'text',
            value: project.tensionVerdict,
            x: 0.5,
            y: 0.48,
            w: 0.76,
            h: 0.24,
            applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
          },
        ];
      case 'solution':
        return [
          {
            id: 'solution-kicker',
            label: 'Badge Catalogue en Ligne',
            kindTag: 'text',
            value: project.solutionKicker,
            x: 0.5,
            y: 0.22,
            w: 0.52,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
          },
          {
            id: 'solution-headline',
            label: 'Titre Révélation Catalogue',
            kindTag: 'text',
            value: project.solutionHeadline,
            x: 0.5,
            y: 0.46,
            w: 0.78,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ solutionHeadline: v })),
          },
          {
            id: 'ds-sol-grid',
            label: 'Aperçu Grille Boutique',
            kindTag: 'image',
            value: '',
            x: 0.5,
            y: 0.77,
            w: 0.46,
            h: 0.26,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'solution-subline',
            label: 'Liste Univers Beauté (Switches)',
            kindTag: 'text',
            value: project.solutionSubline,
            x: 0.5,
            y: 0.5,
            w: 0.56,
            h: 0.54,
            applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
          },
        ];
      case 'metrics':
        return [
          {
            id: 'metrics-headline',
            label: 'Titre Chiffres Boutique',
            kindTag: 'text',
            value: project.metricsHeadline,
            x: 0.36,
            y: 0.15,
            w: 0.54,
            h: 0.12,
            applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `metric-${i}`,
            label: `Atout ${i + 1} (${project.metrics[i].value})`,
            kindTag: 'text' as const,
            value: project.metrics[i].label,
            x: 0.35,
            y: 0.35 + i * 0.17,
            w: 0.53,
            h: 0.13,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.metrics] as StudioProject['metrics'];
                next[i] = { ...next[i], label: v };
                return { metrics: next };
              }),
          })),
          {
            id: 'ds-metrics-phone',
            label: 'iPhone 3D Boutique Djida Store',
            kindTag: 'mockup',
            value: '',
            x: 0.79,
            y: 0.52,
            w: 0.2,
            h: 0.62,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
        ];
      case 'pillars':
        return [
          {
            id: 'ds-pillars-card',
            label: 'Carte Vitrine Grille Produits',
            kindTag: 'image',
            value: '',
            x: 0.23,
            y: 0.52,
            w: 0.22,
            h: 0.55,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'pillars-headline',
            label: 'Titre Best-Sellers & Prix FCFA',
            kindTag: 'text',
            value: project.pillarsHeadline,
            x: 0.64,
            y: 0.16,
            w: 0.56,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ pillarsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `pillar-title-${i}`,
            label: `Offre / Produit ${i + 1}`,
            kindTag: 'text' as const,
            value: project.pillars[i].title,
            x: 0.64,
            y: 0.34 + i * 0.17,
            w: 0.54,
            h: 0.14,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.pillars] as StudioProject['pillars'];
                next[i] = { ...next[i], title: v };
                return { pillars: next };
              }),
          })),
        ];
      case 'team':
        return [
          {
            id: 'team-headline',
            label: 'Avis Client 5 Étoiles',
            kindTag: 'text',
            value: project.teamHeadline,
            x: 0.5,
            y: 0.5,
            w: 0.8,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
          },
          {
            id: 'ds-social-gauge',
            label: 'Jauge 100% Satisfaction',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.34,
            w: 0.52,
            h: 0.24,
            canEditText: false,
            applyValue: (p) => p,
          },
          ...[0, 1].map((i) => ({
            id: `team-${i}-name`,
            label: i === 0 ? 'Carte TikTok @queenaidadia' : 'Carte WhatsApp Direct',
            kindTag: 'text' as const,
            value: project.team[i].name,
            x: i === 0 ? 0.34 : 0.66,
            y: 0.69,
            w: 0.3,
            h: 0.17,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[i] = { ...next[i], name: v };
                return { team: next };
              }),
          })),
        ];
      case 'cta':
        return [
          {
            id: 'ds-cta-pill',
            label: 'Pilule WhatsApp Direct',
            kindTag: 'text',
            value: project.contactPhone,
            x: 0.5,
            y: 0.5,
            w: 0.44,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
          },
          {
            id: 'cta-logo',
            label: 'Logo Final Djida Store',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.21,
            w: 0.14,
            h: 0.18,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'cta-slogan',
            label: 'Slogan La Rose du Raffinement',
            kindTag: 'text',
            value: project.slogan,
            x: 0.5,
            y: 0.45,
            w: 0.82,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ slogan: v })),
          },
          {
            id: 'cta-button',
            label: 'Bouton Commander sur WhatsApp',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.5,
            y: 0.67,
            w: 0.34,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'cta-phone',
            label: 'Contacts WhatsApp · TikTok · URL',
            kindTag: 'text',
            value: project.contactPhone,
            x: 0.5,
            y: 0.82,
            w: 0.62,
            h: 0.12,
            applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
          },
        ];
    }
  }

  if (isRenaitre) {
    switch (key) {
      case 'hook':
        return [
          {
            id: 'rn-hook-medallion',
            label: 'Médaillon Officiel RENAÎTRE',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.37,
            w: 0.28,
            h: 0.32,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'hook-tag',
            label: 'Devise Protéger • Soutenir • Accompagner',
            kindTag: 'text',
            value: project.hookTag,
            x: 0.5,
            y: 0.69,
            w: 0.44,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookTag: v })),
          },
          {
            id: 'hook-headline',
            label: 'Titre Këru Soutura',
            kindTag: 'text',
            value: project.hookHeadline,
            x: 0.5,
            y: 0.47,
            w: 0.62,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
          },
          {
            id: 'hook-subline',
            label: 'Barre Mots-Clés Protection',
            kindTag: 'text',
            value: project.hookSubline,
            x: 0.5,
            y: 0.78,
            w: 0.66,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookSubline: v })),
          },
        ];
      case 'tension':
        return [
          {
            id: 'tension-headline',
            label: 'Constat Briser le Silence',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.3,
            y: 0.45,
            w: 0.44,
            h: 0.28,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
          {
            id: 'rn-tension-card',
            label: 'Carte Visuelle Espace Sûr',
            kindTag: 'image',
            value: '',
            x: 0.74,
            y: 0.5,
            w: 0.42,
            h: 0.62,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.team[0].photoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[0] = { ...next[0], photoUrl: url };
                return { team: next };
              }),
          },
          {
            id: 'tension-bad',
            label: 'Pilule Isolement → Protection',
            kindTag: 'text',
            value: project.tensionQuoteBad,
            x: 0.5,
            y: 0.85,
            w: 0.42,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ tensionQuoteBad: v })),
          },
          {
            id: 'tension-verdict',
            label: 'Verdict Rassurant',
            kindTag: 'text',
            value: project.tensionVerdict,
            x: 0.5,
            y: 0.48,
            w: 0.76,
            h: 0.24,
            applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
          },
        ];
      case 'solution':
        return [
          {
            id: 'solution-kicker',
            label: 'Bandeau Valeurs Émeraude',
            kindTag: 'text',
            value: project.solutionKicker,
            x: 0.5,
            y: 0.25,
            w: 0.52,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
          },
          {
            id: 'solution-headline',
            label: 'Mission Principale RENAÎTRE',
            kindTag: 'text',
            value: project.solutionHeadline,
            x: 0.5,
            y: 0.54,
            w: 0.8,
            h: 0.24,
            applyValue: (p, v) => apply(p, () => ({ solutionHeadline: v })),
          },
          {
            id: 'solution-subline',
            label: 'Panneau 4 Engagements',
            kindTag: 'text',
            value: project.solutionSubline,
            x: 0.5,
            y: 0.5,
            w: 0.56,
            h: 0.56,
            applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
          },
        ];
      case 'metrics':
        return [
          {
            id: 'metrics-headline',
            label: 'Titre 6 Valeurs Sacrées',
            kindTag: 'text',
            value: project.metricsHeadline,
            x: 0.37,
            y: 0.16,
            w: 0.56,
            h: 0.12,
            applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `metric-${i}`,
            label: `Garantie ${i + 1} (${project.metrics[i].value})`,
            kindTag: 'text' as const,
            value: project.metrics[i].label,
            x: 0.36,
            y: 0.35 + i * 0.17,
            w: 0.54,
            h: 0.13,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.metrics] as StudioProject['metrics'];
                next[i] = { ...next[i], label: v };
                return { metrics: next };
              }),
          })),
          {
            id: 'rn-metrics-phone',
            label: 'Écran Mobile Écoute & Relais',
            kindTag: 'mockup',
            value: '',
            x: 0.79,
            y: 0.52,
            w: 0.2,
            h: 0.62,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
        ];
      case 'pillars':
        return [
          {
            id: 'rn-pillars-card',
            label: 'Carte Médaillon RENAÎTRE',
            kindTag: 'image',
            value: '',
            x: 0.23,
            y: 0.52,
            w: 0.22,
            h: 0.55,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'pillars-headline',
            label: 'Titre Domaines d’Intervention',
            kindTag: 'text',
            value: project.pillarsHeadline,
            x: 0.64,
            y: 0.16,
            w: 0.56,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ pillarsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `pillar-title-${i}`,
            label: `Domaine ${i + 1}`,
            kindTag: 'text' as const,
            value: project.pillars[i].title,
            x: 0.64,
            y: 0.34 + i * 0.17,
            w: 0.54,
            h: 0.14,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.pillars] as StudioProject['pillars'];
                next[i] = { ...next[i], title: v };
                return { pillars: next };
              }),
          })),
        ];
      case 'team':
        return [
          {
            id: 'team-headline',
            label: 'Phrase Mobilisation Collective',
            kindTag: 'text',
            value: project.teamHeadline,
            x: 0.5,
            y: 0.47,
            w: 0.8,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
          },
          {
            id: 'rn-solidarity-gauge',
            label: 'Jauge 100% Dignité',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.35,
            w: 0.52,
            h: 0.24,
            canEditText: false,
            applyValue: (p) => p,
          },
          ...[0, 1].map((i) => ({
            id: `team-${i}-name`,
            label: `Pôle Solidaire ${i + 1}`,
            kindTag: 'text' as const,
            value: project.team[i].name,
            x: i === 0 ? 0.34 : 0.66,
            y: 0.69,
            w: 0.29,
            h: 0.16,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[i] = { ...next[i], name: v };
                return { team: next };
              }),
          })),
        ];
      case 'cta':
        return [
          {
            id: 'rn-cta-warmpill',
            label: 'Carte Accueil Këru Soutura',
            kindTag: 'text',
            value: project.contactEmail,
            x: 0.5,
            y: 0.46,
            w: 0.5,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ contactEmail: v })),
          },
          {
            id: 'cta-logo',
            label: 'Médaillon Final RENAÎTRE',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.18,
            w: 0.16,
            h: 0.18,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'cta-slogan',
            label: 'Appel « Vous qui souffrez, vous êtes les bienvenu(e)s »',
            kindTag: 'text',
            value: project.ctaHeadline,
            x: 0.5,
            y: 0.42,
            w: 0.84,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ ctaHeadline: v })),
          },
          {
            id: 'cta-button',
            label: 'Bouton Accueil Or',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.5,
            y: 0.67,
            w: 0.36,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'cta-phone',
            label: 'Numéros d’Appel Directs',
            kindTag: 'text',
            value: project.contactPhone,
            x: 0.5,
            y: 0.81,
            w: 0.6,
            h: 0.12,
            applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
          },
        ];
    }
  }

  if (isCabinetHcLight) {
    // Film « Cabinet HC · Éditorial Ivoire » : zones éditables directes sur le canvas.
    const film = resolveEditorialFilm(project);
    const setFilm = (
      p: StudioProject,
      patch: Partial<NonNullable<StudioProject['filmLight']>>
    ): StudioProject =>
      apply(p, (curr) => ({ filmLight: { ...(curr.filmLight ?? {}), ...patch } }));
    const updateStep = (p: StudioProject, idx: number, field: 'title' | 'caption', v: string) =>
      setFilm(p, {
        steps: resolveEditorialFilm(p).steps.map((s, i) => (i === idx ? { ...s, [field]: v } : { ...s })),
      });
    const updateOfferTitle = (p: StudioProject, idx: number, v: string) =>
      setFilm(p, {
        offers: resolveEditorialFilm(p).offers.map((o, i) => (i === idx ? { ...o, title: v } : { ...o })),
      });
    const updateTool = (p: StudioProject, idx: number, field: 'name' | 'caption', v: string) =>
      setFilm(p, {
        tools: resolveEditorialFilm(p).tools.map((t, i) => (i === idx ? { ...t, [field]: v } : { ...t })),
      });

    switch (key) {
      case 'hook':
        return [
          {
            id: 'hook-headline',
            label: 'Titre 1 — romain',
            kindTag: 'text',
            value: project.hookHeadline,
            x: 0.5,
            y: 0.39,
            w: 0.64,
            h: 0.11,
            applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
          },
          {
            id: 'light-hook-title2',
            label: 'Titre 2 — italique (partagé avec l’acte 2)',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.5,
            y: 0.39,
            w: 0.66,
            h: 0.11,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
        ];
      case 'tension':
        return [
          {
            id: 'tension-headline',
            label: 'Titre italique',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.5,
            y: 0.235,
            w: 0.48,
            h: 0.08,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
          {
            id: 'tension-verdict',
            label: 'Verdict (2 lignes équilibrées)',
            kindTag: 'text',
            value: project.tensionVerdict,
            x: 0.5,
            y: 0.668,
            w: 0.64,
            h: 0.15,
            applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
          },
          {
            id: 'light-header-tag',
            label: 'En-tête persistant (gauche)',
            kindTag: 'text',
            value: film.headerTag,
            x: 0.19,
            y: 0.07,
            w: 0.25,
            h: 0.045,
            applyValue: (p, v) => setFilm(p, { headerTag: v }),
          },
        ];
      case 'solution':
        return [
          {
            id: 'solution-kicker',
            label: 'Label or (mono)',
            kindTag: 'text',
            value: project.solutionKicker,
            x: 0.5,
            y: 0.52,
            w: 0.34,
            h: 0.05,
            applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
          },
          {
            id: 'light-sol-promise',
            label: 'Promesse centrale',
            kindTag: 'text',
            value: project.slogan,
            x: 0.5,
            y: 0.63,
            w: 0.66,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ slogan: v })),
          },
          {
            id: 'solution-subline',
            label: 'Mention libre sous le filet (optionnel)',
            kindTag: 'text',
            value: project.solutionSubline,
            x: 0.5,
            y: 0.78,
            w: 0.52,
            h: 0.04,
            applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
          },
        ];
      case 'metrics': {
        const cells: RawHotspot[] = [
          {
            id: 'light-metrics-surtitle',
            label: 'Surtitre optionnel',
            kindTag: 'text',
            value: project.metricsHeadline,
            x: 0.5,
            y: 0.139,
            w: 0.3,
            h: 0.04,
            applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
          },
        ];
        for (let i = 0; i < 4; i++) {
          const cx = 0.2 + i * 0.2;
          cells.push(
            {
              id: `light-step-title-${i}`,
              label: `Temps ${i + 1} — titre`,
              kindTag: 'text',
              value: film.steps[i]?.title ?? '',
              x: cx,
              y: 0.648,
              w: 0.168,
              h: 0.068,
              applyValue: (p, v) => updateStep(p, i, 'title', v),
            },
            {
              id: `light-step-caption-${i}`,
              label: `Temps ${i + 1} — légende`,
              kindTag: 'text',
              value: film.steps[i]?.caption ?? '',
              x: cx,
              y: 0.706,
              w: 0.162,
              h: 0.036,
              applyValue: (p, v) => updateStep(p, i, 'caption', v),
            }
          );
        }
        cells.push({
          id: 'light-closing-line',
          label: 'Phrase de clôture',
          kindTag: 'text',
          value: film.closingLine,
          x: 0.5,
          y: 0.856,
          w: 0.62,
          h: 0.062,
          applyValue: (p, v) => setFilm(p, { closingLine: v }),
        });
        return cells;
      }
      case 'pillars': {
        // L'index de droite liste toujours les 6 offres : chaque ligne est éditable.
        const rows: RawHotspot[] = [];
        for (let i = 0; i < 6; i++) {
          rows.push({
            id: `light-offer-row-${i}`,
            label: `Index · Offre 0${i + 1} — titre`,
            kindTag: 'text',
            value: film.offers[i]?.title ?? '',
            x: 0.776,
            y: (324 + i * 98) / 1080,
            w: 0.27,
            h: 0.058,
            applyValue: (p, v) => updateOfferTitle(p, i, v),
          });
        }
        return rows;
      }
      case 'team':
        return [
          {
            id: 'team-headline',
            label: 'Titre de l’acte',
            kindTag: 'text',
            value: project.teamHeadline,
            x: 0.5,
            y: 0.213,
            w: 0.52,
            h: 0.075,
            applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
          },
          {
            id: 'light-tool-name-0',
            label: 'Outil 1 — nom',
            kindTag: 'text',
            value: film.tools[0]?.name ?? '',
            x: 0.28,
            y: 0.648,
            w: 0.3,
            h: 0.058,
            applyValue: (p, v) => updateTool(p, 0, 'name', v),
          },
          {
            id: 'light-tool-caption-0',
            label: 'Outil 1 — légende dorée',
            kindTag: 'text',
            value: film.tools[0]?.caption ?? '',
            x: 0.265,
            y: 0.715,
            w: 0.24,
            h: 0.036,
            applyValue: (p, v) => updateTool(p, 0, 'caption', v),
          },
          {
            id: 'light-tool-name-1',
            label: 'Outil 2 — nom',
            kindTag: 'text',
            value: film.tools[1]?.name ?? '',
            x: 0.705,
            y: 0.648,
            w: 0.3,
            h: 0.058,
            applyValue: (p, v) => updateTool(p, 1, 'name', v),
          },
          {
            id: 'light-tool-caption-1',
            label: 'Outil 2 — légende dorée',
            kindTag: 'text',
            value: film.tools[1]?.caption ?? '',
            x: 0.68,
            y: 0.715,
            w: 0.24,
            h: 0.036,
            applyValue: (p, v) => updateTool(p, 1, 'caption', v),
          },
        ];
      case 'cta':
        return [
          {
            id: 'light-cta-wordmark',
            label: 'Wordmark (dernier mot en or)',
            kindTag: 'text',
            value: project.companyName,
            x: 0.5,
            y: 0.4195,
            w: 0.2,
            h: 0.05,
            applyValue: (p, v) => apply(p, () => ({ companyName: v })),
          },
          {
            id: 'cta-slogan',
            label: 'Promesse sur la carte ivoire',
            kindTag: 'text',
            value: project.slogan,
            x: 0.5,
            y: 0.573,
            w: 0.62,
            h: 0.075,
            applyValue: (p, v) => apply(p, () => ({ slogan: v })),
          },
          {
            id: 'cta-button',
            label: 'Invitation (italique or)',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.5,
            y: 0.691,
            w: 0.56,
            h: 0.06,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'light-cta-city',
            label: 'Ville (carte ivoire)',
            kindTag: 'text',
            value: film.city,
            x: 0.5,
            y: 0.776,
            w: 0.24,
            h: 0.038,
            applyValue: (p, v) => setFilm(p, { city: v }),
          },
          {
            id: 'light-cta-endtag',
            label: 'Signature finale (« GROUPE HC »)',
            kindTag: 'text',
            value: film.endTag,
            x: 0.5,
            y: 0.628,
            w: 0.2,
            h: 0.04,
            applyValue: (p, v) => setFilm(p, { endTag: v }),
          },
          {
            id: 'light-cta-endtagline',
            label: 'Signature italique or (carte nuit)',
            kindTag: 'text',
            value: film.endTagline,
            x: 0.5,
            y: 0.71,
            w: 0.44,
            h: 0.058,
            applyValue: (p, v) => setFilm(p, { endTagline: v }),
          },
        ];
    }
  }

  if (isCabinetHc) {
    switch (key) {
      case 'hook':
        return [
          {
            id: 'hc-hook-card',
            label: 'Carte Glass & Logo Cabinet HC',
            kindTag: 'image',
            value: '',
            x: 0.5,
            y: 0.44,
            w: 0.52,
            h: 0.44,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'hook-headline',
            label: 'Question d’ouverture ciblée',
            kindTag: 'text',
            value: project.hookHeadline,
            x: 0.5,
            y: 0.5,
            w: 0.58,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
          },
          {
            id: 'hook-tag',
            label: '3 Pixels Or & Cabinet Hybride',
            kindTag: 'text',
            value: project.hookTag,
            x: 0.5,
            y: 0.77,
            w: 0.46,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookTag: v })),
          },
          {
            id: 'hc-hook-chips',
            label: 'Pilules barrées (Com générique · Hasard)',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.71,
            w: 0.5,
            h: 0.1,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'hc-hook-bento',
            label: 'Bento Data Science · Logo HC · Influence',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.44,
            w: 0.58,
            h: 0.48,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'hook-subline',
            label: 'Barre Profils d’Entreprises',
            kindTag: 'text',
            value: project.hookSubline,
            x: 0.5,
            y: 0.73,
            w: 0.48,
            h: 0.09,
            applyValue: (p, v) => apply(p, () => ({ hookSubline: v })),
          },
        ];
      case 'tension':
        return [
          {
            id: 'tension-headline',
            label: 'Constat gauche (colonne 0.075–0.475)',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.075,
            y: 0.43,
            w: 0.4,
            h: 0.28,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
          {
            id: 'hc-tension-card',
            label: 'Visuel / Cadre Audit Data (colonne droite)',
            kindTag: 'image',
            value: '',
            x: 0.745,
            y: 0.5,
            w: 0.39,
            h: 0.62,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.team[1].photoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[1] = { ...next[1], photoUrl: url };
                return { team: next };
              }),
          },
          {
            id: 'hc-tension-star',
            label: 'Étoile Or 4 branches rotative',
            kindTag: 'shape',
            value: '',
            x: 0.512,
            y: 0.86,
            w: 0.1,
            h: 0.14,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tension-bad',
            label: 'Pilule Comparatif (Avant → Après)',
            kindTag: 'text',
            value: project.tensionQuoteBad,
            x: 0.68,
            y: 0.5,
            w: 0.28,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ tensionQuoteBad: v })),
          },
          {
            id: 'hc-tension-radar',
            label: 'Réticule Radar HC-DATA',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.46,
            w: 0.54,
            h: 0.54,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tension-verdict',
            label: 'Philosophie « Isolons les causes »',
            kindTag: 'text',
            value: project.tensionVerdict,
            x: 0.5,
            y: 0.48,
            w: 0.72,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
          },
        ];
      case 'solution':
        return [
          {
            id: 'solution-kicker',
            label: 'Barre Cabinet Hybride',
            kindTag: 'text',
            value: project.solutionKicker,
            x: 0.5,
            y: 0.3,
            w: 0.48,
            h: 0.11,
            applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
          },
          {
            id: 'solution-headline',
            label: 'Promesse Stratégie Chirurgicale',
            kindTag: 'text',
            value: project.solutionHeadline,
            x: 0.5,
            y: 0.56,
            w: 0.78,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ solutionHeadline: v })),
          },
          {
            id: 'hc-sol-speed',
            label: 'Courbe Rapidité (Quelques heures)',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.55,
            h: 0.48,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'solution-subline',
            label: 'Panneau 4 Étapes Méthode ON',
            kindTag: 'text',
            value: project.solutionSubline,
            x: 0.5,
            y: 0.5,
            w: 0.56,
            h: 0.58,
            applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
          },
        ];
      case 'metrics':
        return [
          {
            id: 'hc-metrics-bento',
            label: 'Courbe Maîtrise & Switch Or',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.52,
            h: 0.48,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'metrics-headline',
            label: 'Titre Valeurs Ajoutées',
            kindTag: 'text',
            value: project.metricsHeadline,
            x: 0.34,
            y: 0.17,
            w: 0.52,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `metric-val-${i}`,
            label: `Carte Valeur ${i + 1} (${project.metrics[i].value})`,
            kindTag: 'text' as const,
            value: project.metrics[i].value,
            x: 0.34,
            y: 0.36 + i * 0.16,
            w: 0.48,
            h: 0.12,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.metrics] as StudioProject['metrics'];
                next[i] = { ...next[i], value: v };
                return { metrics: next };
              }),
          })),
          {
            id: 'hc-metrics-phone',
            label: 'iPhone 3D Cabinet Hybride (Écran 1)',
            kindTag: 'mockup',
            value: '',
            x: 0.76,
            y: 0.52,
            w: 0.24,
            h: 0.68,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
        ];
      case 'pillars':
        return [
          {
            id: 'hc-pillars-devices',
            label: 'Cadre Visuel Offres / Écran 1',
            kindTag: 'mockup',
            value: '',
            x: 0.24,
            y: 0.52,
            w: 0.24,
            h: 0.54,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'hc-pillars-phone',
            label: 'iPhone 3D Offres 360°',
            kindTag: 'mockup',
            value: '',
            x: 0.72,
            y: 0.5,
            w: 0.22,
            h: 0.58,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'pillars-headline',
            label: 'Titre Offres Complètes',
            kindTag: 'text',
            value: project.pillarsHeadline,
            x: 0.64,
            y: 0.17,
            w: 0.52,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ pillarsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `pillar-title-${i}`,
            label: `Offre ${i + 1} (${project.pillars[i].title})`,
            kindTag: 'text' as const,
            value: project.pillars[i].title,
            x: 0.64,
            y: 0.34 + i * 0.17,
            w: 0.52,
            h: 0.13,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.pillars] as StudioProject['pillars'];
                next[i] = { ...next[i], title: v };
                return { pillars: next };
              }),
          })),
        ];
      case 'team':
        return [
          {
            id: 'team-headline',
            label: 'Phrase Contrat de Performance',
            kindTag: 'text',
            value: project.teamHeadline,
            x: 0.5,
            y: 0.47,
            w: 0.78,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
          },
          {
            id: 'hc-offer-gauge',
            label: 'Jauge Or 0% → 100%',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.36,
            w: 0.52,
            h: 0.26,
            canEditText: false,
            applyValue: (p) => p,
          },
          ...[0, 1].map((i) => ({
            id: `team-${i}-name`,
            label: `Carte Offre / Atout ${i + 1}`,
            kindTag: 'text' as const,
            value: project.team[i].name,
            x: i === 0 ? 0.34 : 0.66,
            y: 0.69,
            w: 0.28,
            h: 0.16,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[i] = { ...next[i], name: v };
                return { team: next };
              }),
          })),
        ];
      case 'cta':
        return [
          {
            id: 'hc-cta-pill',
            label: 'Pilule Contact Direct',
            kindTag: 'text',
            value: project.contactEmail,
            x: 0.42,
            y: 0.5,
            w: 0.38,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ contactEmail: v })),
          },
          {
            id: 'cta-logo',
            label: 'Logo Officiel Cabinet HC (lockup blanc & or)',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.235,
            w: 0.18,
            h: 0.27,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p, v) => apply(p, () => ({ companyName: v })),
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'cta-slogan',
            label: 'Signature « Du Diagnostic à l’Influence »',
            kindTag: 'text',
            value: project.slogan,
            x: 0.5,
            y: 0.46,
            w: 0.78,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ slogan: v })),
          },
          {
            id: 'cta-button',
            label: 'Bouton CTA Or',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.5,
            y: 0.65,
            w: 0.32,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'cta-phone',
            label: 'Téléphones · Email · Dakar',
            kindTag: 'text',
            value: project.contactPhone,
            x: 0.5,
            y: 0.79,
            w: 0.6,
            h: 0.12,
            applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
          },
        ];
    }
  }

  if (isTroiscoups) {
    switch (key) {
      case 'hook':
        return [
          {
            id: 'tr-hook-card',
            label: 'Carte Verre iPhone & Sphère',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.44,
            w: 0.5,
            h: 0.42,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'hook-headline',
            label: 'Accroche principale',
            kindTag: 'text',
            value: project.hookHeadline,
            x: 0.5,
            y: 0.34,
            w: 0.58,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
          },
          {
            id: 'tr-hook-product',
            label: 'Visuel Studio / Décor (00:05)',
            kindTag: 'image',
            value: '',
            x: 0.5,
            y: 0.39,
            w: 0.28,
            h: 0.35,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.team[0].photoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[0] = { ...next[0], photoUrl: url };
                return { team: next };
              }),
          },
          {
            id: 'tr-hook-chips',
            label: 'Pilules barrées (Caméra · Décor)',
            kindTag: 'text',
            value: project.hookTag,
            x: 0.5,
            y: 0.72,
            w: 0.48,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookTag: v })),
          },
          {
            id: 'tr-hook-bento',
            label: 'Grille Bento (Texte · Orb · Play)',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.44,
            w: 0.56,
            h: 0.5,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'hook-subline',
            label: 'Barre Bento « + Et du mouvement »',
            kindTag: 'text',
            value: project.hookSubline,
            x: 0.5,
            y: 0.74,
            w: 0.46,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ hookSubline: v })),
          },
        ];
      case 'tension':
        return [
          {
            id: 'tr-tension-laptop',
            label: 'Laptop 60 i/s + Visuel Showcase',
            kindTag: 'image',
            value: '',
            x: 0.5,
            y: 0.48,
            w: 0.5,
            h: 0.54,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.team[1].photoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[1] = { ...next[1], photoUrl: url };
                return { team: next };
              }),
          },
          {
            id: 'tension-headline',
            label: 'Titre Plein Écran Cobalt',
            kindTag: 'text',
            value: project.tensionHeadline,
            x: 0.5,
            y: 0.46,
            w: 0.78,
            h: 0.24,
            applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
          },
          {
            id: 'tr-tension-compare',
            label: 'Carte Visuel Main / Tracking',
            kindTag: 'image',
            value: '',
            x: 0.34,
            y: 0.5,
            w: 0.24,
            h: 0.56,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.team[1].photoUrl,
            applyValue: (p) => p,
            applyImage: (p, url) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[1] = { ...next[1], photoUrl: url };
                return { team: next };
              }),
          },
          {
            id: 'tension-bad',
            label: 'Pilule Image fixe → Mouvement',
            kindTag: 'text',
            value: project.tensionQuoteBad,
            x: 0.68,
            y: 0.5,
            w: 0.26,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ tensionQuoteBad: v })),
          },
          {
            id: 'tr-tension-radar',
            label: 'Radar NX-08 & Cartes orbites',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.45,
            w: 0.54,
            h: 0.54,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tension-verdict',
            label: 'Verdict Collage 0:29',
            kindTag: 'text',
            value: project.tensionVerdict,
            x: 0.5,
            y: 0.48,
            w: 0.7,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
          },
        ];
      case 'solution':
        return [
          {
            id: 'solution-headline',
            label: 'Opener « Mais bouger ne suffit pas »',
            kindTag: 'text',
            value: project.solutionHeadline,
            x: 0.5,
            y: 0.44,
            w: 0.78,
            h: 0.2,
            applyValue: (p, v) => apply(p, () => ({ solutionHeadline: v })),
          },
          {
            id: 'solution-kicker',
            label: 'Sous-titre « 4 réglages »',
            kindTag: 'text',
            value: project.solutionKicker,
            x: 0.5,
            y: 0.62,
            w: 0.7,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
          },
          {
            id: 'tr-sol-speed',
            label: 'Carte Courbe 1 · Vitesse',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.55,
            h: 0.48,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-sol-blur',
            label: 'Texte Flou « 2 · Flou Vite »',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.4,
            h: 0.36,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-sol-cut',
            label: 'Morphing « 3 · Raccords »',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.5,
            h: 0.4,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-sol-sound',
            label: 'Égaliseur « 4 · Son »',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.52,
            h: 0.4,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-sol-toggles',
            label: 'Panneau 4 Switches ON/OFF',
            kindTag: 'text',
            value: project.solutionSubline,
            x: 0.5,
            y: 0.5,
            w: 0.54,
            h: 0.58,
            applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
          },
        ];
      case 'metrics':
        return [
          {
            id: 'tr-metrics-chart',
            label: 'Courbe Attention & Switch',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.52,
            h: 0.48,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'metrics-headline',
            label: 'Titre « Comment ça se fabrique ? »',
            kindTag: 'text',
            value: project.metricsHeadline,
            x: 0.5,
            y: 0.2,
            w: 0.78,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
          },
          {
            id: 'tr-metrics-script',
            label: 'Carte Script & KPI 1',
            kindTag: 'text',
            value: project.metrics[0].value,
            x: 0.35,
            y: 0.54,
            w: 0.28,
            h: 0.34,
            applyValue: (p, v) =>
              apply(p, (curr) => {
                const next = [...curr.metrics] as StudioProject['metrics'];
                next[0] = { ...next[0], value: v };
                return { metrics: next };
              }),
          },
          {
            id: 'tr-metrics-voice',
            label: 'Carte Waveform Voix off',
            kindTag: 'shape',
            value: '',
            x: 0.65,
            y: 0.54,
            w: 0.28,
            h: 0.34,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-metrics-bezier',
            label: 'Éditeur Bézier Vectoriel',
            kindTag: 'text',
            value: project.contactWebsite,
            x: 0.5,
            y: 0.43,
            w: 0.52,
            h: 0.42,
            applyValue: (p, v) => apply(p, () => ({ contactWebsite: v })),
          },
          {
            id: 'metric-val-0',
            label: 'Rail Keyframes Losanges',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.76,
            w: 0.48,
            h: 0.1,
            canEditText: false,
            applyValue: (p) => p,
          },
        ];
      case 'pillars':
        return [
          {
            id: 'tr-pillars-4k',
            label: 'Carte MacBook 4K',
            kindTag: 'text',
            value: project.metrics[2].value,
            x: 0.36,
            y: 0.5,
            w: 0.34,
            h: 0.38,
            applyValue: (p, v) =>
              apply(p, (curr) => {
                const next = [...curr.metrics] as StudioProject['metrics'];
                next[2] = { ...next[2], value: v };
                return { metrics: next };
              }),
          },
          {
            id: 'tr-pillars-phone',
            label: 'iPhone « Prête à poster » (Écran 1)',
            kindTag: 'mockup',
            value: '',
            x: 0.72,
            y: 0.5,
            w: 0.22,
            h: 0.56,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'tr-pillars-rec',
            label: 'Viseur Caméra [ • REC ] barré',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.5,
            w: 0.56,
            h: 0.56,
            canEditText: false,
            applyValue: (p) => p,
          },
          {
            id: 'tr-pillars-visual',
            label: 'Carte [ ? ] / Écran 1',
            kindTag: 'mockup',
            value: '',
            x: 0.28,
            y: 0.5,
            w: 0.24,
            h: 0.52,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[0] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 0, url)),
          },
          {
            id: 'pillars-headline',
            label: 'Surtitre « À quoi ça sert ? »',
            kindTag: 'text',
            value: project.pillarsHeadline,
            x: 0.65,
            y: 0.24,
            w: 0.42,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ pillarsHeadline: v })),
          },
          ...[0, 1, 2].map((i) => ({
            id: `pillar-title-${i}`,
            label: `Usage ${i + 1} (${project.pillars[i].title})`,
            kindTag: 'text' as const,
            value: project.pillars[i].title,
            x: 0.65,
            y: 0.42 + i * 0.13,
            w: 0.42,
            h: 0.11,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.pillars] as StudioProject['pillars'];
                next[i] = { ...next[i], title: v };
                return { pillars: next };
              }),
          })),
        ];
      case 'team':
        return [
          {
            id: 'team-headline',
            label: 'Phrase « Si ça s’explique, ça s’anime »',
            kindTag: 'text',
            value: project.teamHeadline,
            x: 0.5,
            y: 0.48,
            w: 0.78,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
          },
          {
            id: 'tr-team-100',
            label: 'Jauge lumineuse 0% → 100%',
            kindTag: 'shape',
            value: '',
            x: 0.5,
            y: 0.42,
            w: 0.52,
            h: 0.28,
            canEditText: false,
            applyValue: (p) => p,
          },
          ...[0, 1].map((i) => ({
            id: `team-${i}-name`,
            label: `Carte Méthode / Visuel ${i + 1}`,
            kindTag: 'image' as const,
            value: project.team[i].name,
            x: i === 0 ? 0.36 : 0.64,
            y: 0.72,
            w: 0.26,
            h: 0.12,
            canReplaceImage: true,
            imageUrl: project.team[i].photoUrl,
            applyValue: (p: StudioProject, v: string) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[i] = { ...next[i], name: v };
                return { team: next };
              }),
            applyImage: (p: StudioProject, url: string | null) =>
              apply(p, (curr) => {
                const next = [...curr.team] as StudioProject['team'];
                next[i] = { ...next[i], photoUrl: url };
                return { team: next };
              }),
          })),
        ];
      case 'cta':
        return [
          {
            id: 'tr-cta-dm',
            label: 'Barre Message Privé Instagram',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.42,
            y: 0.5,
            w: 0.38,
            h: 0.14,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'tr-cta-card',
            label: 'Carte QR / Visuel DM (Écran 2)',
            kindTag: 'mockup',
            value: '',
            x: 0.78,
            y: 0.5,
            w: 0.2,
            h: 0.34,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.mockupImages?.[1] ?? null,
            applyValue: (p) => p,
            applyImage: (p, url) => apply(p, (curr) => updateMockupSlot(curr, 1, url)),
          },
          {
            id: 'cta-logo',
            label: 'Logo / Monogramme Cobalt',
            kindTag: 'image',
            value: project.companyName,
            x: 0.5,
            y: 0.25,
            w: 0.18,
            h: 0.16,
            canEditText: false,
            canReplaceImage: true,
            imageUrl: project.logoUrl,
            applyValue: (p, v) => apply(p, () => ({ companyName: v })),
            applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
          },
          {
            id: 'cta-slogan',
            label: 'Phrase finale « Faites-les rester. »',
            kindTag: 'text',
            value: project.slogan,
            x: 0.5,
            y: 0.48,
            w: 0.78,
            h: 0.22,
            applyValue: (p, v) => apply(p, () => ({ slogan: v })),
          },
          {
            id: 'cta-button',
            label: 'Bouton CTA Blanc',
            kindTag: 'text',
            value: project.ctaButtonText,
            x: 0.5,
            y: 0.68,
            w: 0.32,
            h: 0.1,
            applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
          },
          {
            id: 'cta-phone',
            label: 'Handle & Crédit (@compte)',
            kindTag: 'text',
            value: project.contactPhone,
            x: 0.5,
            y: 0.81,
            w: 0.54,
            h: 0.08,
            applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
          },
        ];
    }
  }

  switch (key) {
    case 'hook':
      return [
        {
          id: 'hook-tag',
          label: 'Badge accroche',
          kindTag: 'text',
          value: project.hookTag,
          x: 0.5,
          y: 0.24,
          w: 0.36,
          h: 0.09,
          applyValue: (p, v) => apply(p, () => ({ hookTag: v })),
        },
        {
          id: 'hook-headline',
          label: 'Accroche 1 (ex: Trouver le bon Imprimeur)',
          kindTag: 'text',
          value: project.hookHeadline,
          x: 0.5,
          y: 0.48,
          w: 0.78,
          h: 0.22,
          applyValue: (p, v) => apply(p, () => ({ hookHeadline: v })),
        },
        {
          id: 'hook-subline',
          label: 'Accroche 2 (ex: le bon Graphiste)',
          kindTag: 'text',
          value: project.hookSubline,
          x: 0.5,
          y: isAgence ? 0.58 : 0.74,
          w: 0.72,
          h: 0.14,
          applyValue: (p, v) => apply(p, () => ({ hookSubline: v })),
        },
        ...(isAgence
          ? [
              {
                id: 'hook-pixels',
                label: '3 Pixels décoratifs',
                kindTag: 'shape' as const,
                value: '',
                x: 0.5,
                y: 0.75,
                w: 0.14,
                h: 0.08,
                canEditText: false,
                applyValue: (p: StudioProject) => p,
              },
            ]
          : []),
      ];
    case 'tension':
      return [
        {
          id: 'tension-headline',
          label: 'Titre problème',
          kindTag: 'text',
          value: project.tensionHeadline,
          x: isAgence ? 0.27 : 0.5,
          y: isAgence ? 0.4 : 0.25,
          w: isAgence ? 0.42 : 0.78,
          h: isAgence ? 0.26 : 0.16,
          applyValue: (p, v) => apply(p, () => ({ tensionHeadline: v })),
        },
        {
          id: 'tension-bad',
          label: isAgence ? 'Photo principale (Scène 1)' : 'Situation bloquante',
          kindTag: isAgence ? 'image' : 'text',
          value: project.tensionQuoteBad,
          x: isAgence ? 0.73 : 0.55,
          y: 0.5,
          w: isAgence ? 0.44 : 0.58,
          h: isAgence ? 0.74 : 0.14,
          canEditText: !isAgence,
          canReplaceImage: isAgence,
          imageUrl: project.team[0].photoUrl,
          applyValue: (p, v) => apply(p, () => ({ tensionQuoteBad: v })),
          applyImage: (p, url) =>
            apply(p, (curr) => {
              const next = [...curr.team] as StudioProject['team'];
              next[0] = { ...next[0], photoUrl: url };
              return { team: next };
            }),
        },
        ...(isAgence
          ? [
              {
                id: 'tension-star',
                label: 'Étoile bleue rotative',
                kindTag: 'shape' as const,
                value: '',
                x: 0.53,
                y: 0.84,
                w: 0.13,
                h: 0.18,
                canEditText: false,
                applyValue: (p: StudioProject) => p,
              },
            ]
          : []),
        {
          id: 'tension-verdict',
          label: 'Constat choc',
          kindTag: 'text',
          value: project.tensionVerdict,
          x: isAgence ? 0.27 : 0.45,
          y: isAgence ? 0.65 : 0.7,
          w: isAgence ? 0.42 : 0.58,
          h: 0.14,
          applyValue: (p, v) => apply(p, () => ({ tensionVerdict: v })),
        },
      ];
    case 'solution':
      return [
        {
          id: 'solution-logo',
          label: 'Logo marque',
          kindTag: 'image',
          value: project.companyName,
          x: isAgence ? 0.25 : 0.5,
          y: isAgence ? 0.5 : 0.24,
          w: 0.2,
          h: 0.24,
          canEditText: false,
          canReplaceImage: true,
          imageUrl: project.logoUrl,
          applyValue: (p, v) => apply(p, () => ({ companyName: v })),
          applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
        },
        ...(isAgence
          ? [
              {
                id: 'solution-photo',
                label: 'Photo rendu pro (Scène 2)',
                kindTag: 'image' as const,
                value: '',
                x: 0.28,
                y: 0.5,
                w: 0.44,
                h: 0.74,
                canEditText: false,
                canReplaceImage: true,
                imageUrl: project.team[1].photoUrl ?? project.team[0].photoUrl,
                applyValue: (p: StudioProject) => p,
                applyImage: (p: StudioProject, url: string | null) =>
                  apply(p, (curr) => {
                    const next = [...curr.team] as StudioProject['team'];
                    next[1] = { ...next[1], photoUrl: url };
                    return { team: next };
                  }),
              },
            ]
          : []),
        {
          id: 'solution-kicker',
          label: 'Surtitre solution',
          kindTag: 'text',
          value: project.solutionKicker,
          x: 0.5,
          y: isAgence ? 0.64 : 0.38,
          w: 0.48,
          h: 0.08,
          applyValue: (p, v) => apply(p, () => ({ solutionKicker: v })),
        },
        {
          id: 'solution-headline',
          label: isAgence ? 'Phrase rendu pro (Fin scène)' : 'Message solution',
          kindTag: 'text',
          value: project.solutionHeadline,
          x: isAgence ? 0.73 : 0.5,
          y: isAgence ? 0.45 : 0.57,
          w: isAgence ? 0.42 : 0.78,
          h: 0.22,
          applyValue: (p, v) => apply(p, () => ({ solutionHeadline: v })),
        },
        {
          id: 'solution-subline',
          label: 'Sous-titre solution',
          kindTag: 'text',
          value: project.solutionSubline,
          x: isAgence ? 0.73 : 0.5,
          y: isAgence ? 0.72 : 0.8,
          w: isAgence ? 0.42 : 0.7,
          h: 0.1,
          applyValue: (p, v) => apply(p, () => ({ solutionSubline: v })),
        },
      ];
    case 'metrics':
      return [
        {
          id: 'metrics-headline',
          label: isAgence ? 'Titre prestations' : 'Titre des chiffres',
          kindTag: 'text',
          value: project.metricsHeadline,
          x: isAgence ? 0.28 : 0.5,
          y: isAgence ? 0.42 : 0.2,
          w: isAgence ? 0.44 : 0.76,
          h: isAgence ? 0.24 : 0.14,
          applyValue: (p, v) => apply(p, () => ({ metricsHeadline: v })),
        },
        ...(isAgence
          ? [
              {
                id: 'metrics-website',
                label: 'Barre de recherche URL',
                kindTag: 'shape' as const,
                value: project.contactWebsite,
                x: 0.5,
                y: 0.5,
                w: 0.68,
                h: 0.16,
                applyValue: (p: StudioProject, v: string) =>
                  apply(p, () => ({ contactWebsite: v })),
              },
              {
                id: 'metrics-phone',
                label: 'iPhone 3D Prestations (Écran 1)',
                kindTag: 'mockup' as const,
                value: '',
                x: 0.72,
                y: 0.5,
                w: 0.26,
                h: 0.78,
                canEditText: false,
                canReplaceImage: true,
                imageUrl: project.mockupImages?.[0] ?? null,
                applyValue: (p: StudioProject) => p,
                applyImage: (p: StudioProject, url: string | null) =>
                  apply(p, (curr) => updateMockupSlot(curr, 0, url)),
              },
            ]
          : []),
        ...[0, 1, 2].map((i) => ({
          id: `metric-val-${i}`,
          label: `Carte KPI ${i + 1}`,
          kindTag: 'text' as const,
          value: project.metrics[i].value,
          x: isAgence ? 0.28 : 0.23 + i * 0.27,
          y: isAgence ? 0.64 : 0.55,
          w: isAgence ? 0.42 : 0.24,
          h: isAgence ? 0.12 : 0.3,
          applyValue: (p: StudioProject, v: string) =>
            apply(p, (curr) => {
              const next = [...curr.metrics] as StudioProject['metrics'];
              next[i] = { ...next[i], value: v };
              return { metrics: next };
            }),
        })),
      ];
    case 'pillars':
      return [
        {
          id: 'pillars-headline',
          label: 'Titre des réalisations / piliers',
          kindTag: 'text',
          value: project.pillarsHeadline,
          x: 0.5,
          y: 0.21,
          w: 0.76,
          h: 0.14,
          applyValue: (p, v) => apply(p, () => ({ pillarsHeadline: v })),
        },
        ...(isAgence
          ? [
              {
                id: 'pillars-phone',
                label: 'iPhone 3D Réalisations (Écran 2)',
                kindTag: 'mockup' as const,
                value: '',
                x: 0.28,
                y: 0.5,
                w: 0.26,
                h: 0.78,
                canEditText: false,
                canReplaceImage: true,
                imageUrl: project.mockupImages?.[1] ?? null,
                applyValue: (p: StudioProject) => p,
                applyImage: (p: StudioProject, url: string | null) =>
                  apply(p, (curr) => updateMockupSlot(curr, 1, url)),
              },
            ]
          : []),
        ...[0, 1, 2].map((i) => ({
          id: `pillar-title-${i}`,
          label: `Pôle / Projet ${i + 1}`,
          kindTag: 'text' as const,
          value: project.pillars[i].title,
          x: isAgence ? 0.71 : 0.23 + i * 0.27,
          y: isAgence ? 0.34 + i * 0.14 : 0.56,
          w: isAgence ? 0.42 : 0.24,
          h: isAgence ? 0.12 : 0.31,
          applyValue: (p: StudioProject, v: string) =>
            apply(p, (curr) => {
              const next = [...curr.pillars] as StudioProject['pillars'];
              next[i] = { ...next[i], title: v };
              return { pillars: next };
            }),
        })),
      ];
    case 'team':
      return [
        {
          id: 'team-headline',
          label: isAgence ? 'Titre Formations / Compétences' : 'Titre équipe',
          kindTag: 'text',
          value: project.teamHeadline,
          x: 0.5,
          y: 0.19,
          w: 0.72,
          h: 0.14,
          applyValue: (p, v) => apply(p, () => ({ teamHeadline: v })),
        },
        ...(isAgence
          ? [
              {
                id: 'team-laptop',
                label: 'MacBook + iPhone (Écran 3)',
                kindTag: 'mockup' as const,
                value: '',
                x: 0.53,
                y: 0.48,
                w: 0.62,
                h: 0.64,
                canEditText: false,
                canReplaceImage: true,
                imageUrl: project.mockupImages?.[2] ?? null,
                applyValue: (p: StudioProject) => p,
                applyImage: (p: StudioProject, url: string | null) =>
                  apply(p, (curr) => updateMockupSlot(curr, 2, url)),
              },
            ]
          : []),
        {
          id: 'team-0-name',
          label: isAgence ? 'Légende Pôles / Équipe' : 'Carte & Photo Membre 1',
          kindTag: isAgence ? 'text' : 'image',
          value: project.team[0].name,
          x: isAgence ? 0.5 : 0.28,
          y: isAgence ? 0.86 : 0.56,
          w: isAgence ? 0.74 : 0.38,
          h: isAgence ? 0.1 : 0.34,
          canReplaceImage: true,
          imageUrl: project.team[0].photoUrl,
          applyValue: (p, v) =>
            apply(p, (curr) => {
              const next = [...curr.team] as StudioProject['team'];
              next[0] = { ...next[0], name: v };
              return { team: next };
            }),
          applyImage: (p, url) =>
            apply(p, (curr) => {
              const next = [...curr.team] as StudioProject['team'];
              next[0] = { ...next[0], photoUrl: url };
              return { team: next };
            }),
        },
        ...(!isAgence
          ? [
              {
                id: 'team-1-name',
                label: 'Carte & Photo Membre 2',
                kindTag: 'image' as const,
                value: project.team[1].name,
                x: 0.72,
                y: 0.56,
                w: 0.38,
                h: 0.34,
                canReplaceImage: true,
                imageUrl: project.team[1].photoUrl,
                applyValue: (p: StudioProject, v: string) =>
                  apply(p, (curr) => {
                    const next = [...curr.team] as StudioProject['team'];
                    next[1] = { ...next[1], name: v };
                    return { team: next };
                  }),
                applyImage: (p: StudioProject, url: string | null) =>
                  apply(p, (curr) => {
                    const next = [...curr.team] as StudioProject['team'];
                    next[1] = { ...next[1], photoUrl: url };
                    return { team: next };
                  }),
              },
            ]
          : []),
      ];
    case 'cta':
      return [
        {
          id: 'cta-logo',
          label: 'Logo final',
          kindTag: 'image',
          value: project.companyName,
          x: 0.5,
          y: isAgence ? 0.31 : 0.22,
          w: 0.24,
          h: 0.18,
          canEditText: false,
          canReplaceImage: true,
          imageUrl: project.logoUrl,
          applyValue: (p, v) => apply(p, () => ({ companyName: v })),
          applyImage: (p, url) => apply(p, () => ({ logoUrl: url })),
        },
        ...(!isAgence
          ? [
              {
                id: 'cta-company',
                label: 'Nom entreprise',
                kindTag: 'text' as const,
                value: project.companyName,
                x: 0.5,
                y: 0.37,
                w: 0.65,
                h: 0.12,
                applyValue: (p: StudioProject, v: string) => apply(p, () => ({ companyName: v })),
              },
            ]
          : []),
        {
          id: 'cta-slogan',
          label: 'Slogan final',
          kindTag: 'text',
          value: project.slogan,
          x: 0.5,
          y: 0.46,
          w: 0.68,
          h: 0.09,
          applyValue: (p, v) => apply(p, () => ({ slogan: v })),
        },
        {
          id: 'cta-button',
          label: 'Bouton appel à l’action',
          kindTag: 'text',
          value: project.ctaButtonText,
          x: 0.5,
          y: 0.62,
          w: 0.4,
          h: 0.11,
          applyValue: (p, v) => apply(p, () => ({ ctaButtonText: v })),
        },
        {
          id: 'cta-phone',
          label: 'Téléphone / Contact',
          kindTag: 'text',
          value: project.contactPhone,
          x: 0.5,
          y: 0.79,
          w: 0.56,
          h: 0.11,
          applyValue: (p, v) => apply(p, () => ({ contactPhone: v })),
        },
      ];
  }
}
