import { easeOutExpo, lerp, progress } from '@/src/motion/easing';
import { getActiveSlot, StudioAssets } from '@/src/motion/canvasPrimitives';
import { renderAgenceShowcaseFrame } from '@/src/motion/renderAgenceShowcase';
import { renderCabinetHcMasterFrame } from '@/src/motion/renderCabinetHcMaster';
import { renderDjidaBoutiqueMasterFrame } from '@/src/motion/renderDjidaBoutiqueMaster';
import { renderDjidaStoreMasterFrame } from '@/src/motion/renderDjidaStoreMaster';
import {
  renderCanvasOverlays,
  renderCustomSceneFrame,
  renderVideoEffects,
} from '@/src/motion/renderOverlaysAndEffects';
import { renderRenaitreMasterFrame } from '@/src/motion/renderRenaitreMaster';
import { renderTroiscoupsFrame } from '@/src/motion/renderTroiscoupsTemplate';
import { renderTroiscoupsCinematicFrame } from '@/src/motion/troiscoupsCinematic';
import { renderCabinetHcCinematicFrame } from '@/src/motion/cabinetHcCinematic';
import { renderCabinetHcEditorialCinematicFrame } from '@/src/motion/cabinetHcEditorial';
import { renderBrutalistImpactFrame } from '@/src/motion/templates/brutalistImpact';
import { renderDataStoryFrame } from '@/src/motion/templates/dataStory';
import { renderEditorialPrestigeFrame } from '@/src/motion/templates/editorialPrestige';
import { renderKineticSaasFrame } from '@/src/motion/templates/kineticSaas';
import { renderPortraitSpotlightFrame } from '@/src/motion/templates/portraitSpotlight';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export type { StudioAssets };

function routeToStyleTemplate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  switch (project.styleId) {
    case 'djida-boutique':
      renderDjidaBoutiqueMasterFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'djida-store':
      renderDjidaStoreMasterFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'renaitre-association':
      renderRenaitreMasterFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'cabinet-hc':
      renderCabinetHcMasterFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'cabinet-hc-light':
      renderCabinetHcEditorialCinematicFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'agence-showcase':
      renderAgenceShowcaseFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'troiscoups-ui':
      renderTroiscoupsFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'editorial-prestige':
      renderEditorialPrestigeFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'brutalist-impact':
      renderBrutalistImpactFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'data-story':
      renderDataStoryFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'portrait-spotlight':
      renderPortraitSpotlightFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
      return;
    case 'kinetic-saas':
    default:
      renderKineticSaasFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
  }
}

export function renderStudioFrame(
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

  // Troiscoups quality-lift pipeline: real scene-to-scene transitions + cinematic finish.
  if (project.styleId === 'troiscoups-ui' && !(activeSlot.key === 'extra' && activeSlot.extraScene)) {
    renderTroiscoupsCinematicFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
    return;
  }

  // Cabinet HC quality-lift pipeline: scene and in-scene phase transitions,
  // editorial captions, film finish.
  if (project.styleId === 'cabinet-hc' && !(activeSlot.key === 'extra' && activeSlot.extraScene)) {
    renderCabinetHcCinematicFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
    return;
  }

  // Cabinet HC · Éditorial Ivoire pipeline: layered transitions, gold wipe,
  // paper → ink-night CTA crossfade and cinematic finish.
  if (project.styleId === 'cabinet-hc-light' && !(activeSlot.key === 'extra' && activeSlot.extraScene)) {
    renderCabinetHcEditorialCinematicFrame(ctx, w, h, time, project, slots, assets, showSubtitles);
    return;
  }

  const transition = project.sceneEffects?.[activeSlot.uid]?.transition ?? 'cut';
  const transDur = 0.42;
  const transT =
    transition !== 'cut' && activeSlot.start > 0.01 && time < activeSlot.start + transDur
      ? easeOutExpo(progress(time, activeSlot.start, activeSlot.start + transDur))
      : 1;

  ctx.save();
  if (transT < 0.999) {
    if (transition === 'fade') {
      ctx.globalAlpha = transT;
    } else if (transition === 'zoom-in') {
      const s = lerp(0.9, 1, transT);
      ctx.translate(w / 2, h / 2);
      ctx.scale(s, s);
      ctx.translate(-w / 2, -h / 2);
      ctx.globalAlpha = Math.min(1, transT * 1.35);
    } else if (transition === 'slide-left') {
      ctx.translate(lerp(w * 0.14, 0, transT), 0);
      ctx.globalAlpha = Math.min(1, transT * 1.4);
    } else if (transition === 'wipe') {
      ctx.beginPath();
      ctx.rect(0, 0, w * transT, h);
      ctx.clip();
    }
  }

  if (activeSlot.key === 'extra' && activeSlot.extraScene) {
    const extra = activeSlot.extraScene;
    if (extra.sourceKind === 'custom') {
      renderCustomSceneFrame(ctx, w, h, time, project, activeSlot, extra, assets, showSubtitles);
    } else {
      const targetKey = extra.sourceKind;
      const effectiveProject: StudioProject = extra.patch
        ? { ...project, ...extra.patch }
        : project;
      const mappedSlots: ComputedSceneSlot[] = slots.map((s) =>
        s.uid === activeSlot.uid ? { ...s, key: targetKey } : s
      );
      routeToStyleTemplate(
        ctx,
        w,
        h,
        time,
        effectiveProject,
        mappedSlots,
        assets,
        showSubtitles
      );
    }
  } else {
    routeToStyleTemplate(ctx, w, h, time, project, slots, assets, showSubtitles);
  }

  // Layer 2: User-added shapes, images, free texts, badges, arrows, stars
  renderCanvasOverlays(ctx, w, h, time, project, activeSlot, assets);
  ctx.restore();

  // Layer 3: Global + Per-scene visual effects (particles, vignette, light leak, scanlines, grain, glitch, confetti, filters)
  renderVideoEffects(ctx, w, h, time, project, undefined, activeSlot);
}
