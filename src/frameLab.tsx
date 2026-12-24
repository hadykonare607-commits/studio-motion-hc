import { CLIENT_PRESETS, computeTimeline, getDefaultPresetForStyle } from '@/src/data/presets';
import { renderStudioFrame, StudioAssets } from '@/src/motion/renderStudioFrame';
import { getDimensionsForRatio } from '@/src/data/presets';
import { AspectRatioId, StudioProject, VideoStyleId } from '@/src/types/studio';

const params = new URLSearchParams(location.search);
const style = (params.get('style') ?? 'troiscoups-ui') as VideoStyleId;
const ratio = (params.get('ratio') ?? '16:9') as AspectRatioId;
const scale = Number(params.get('scale') ?? '1.5');

let project: StudioProject =
  CLIENT_PRESETS.find((p) => p.styleId === style) ?? getDefaultPresetForStyle(style);
project = { ...project, aspectRatio: ratio };

const canvas = document.getElementById('frame') as HTMLCanvasElement;
const logical = getDimensionsForRatio(ratio);
const w = logical.w;
const h = logical.h;
canvas.width = Math.round(w * scale);
canvas.height = Math.round(h * scale);
canvas.style.aspectRatio = `${w} / ${h}`;
const ctx = canvas.getContext('2d')!;

function loadImg(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function main() {
  const extraUrls = new Set<string>();
  if (project.globalBackground?.imageUrl) extraUrls.add(project.globalBackground.imageUrl);
  Object.values(project.sceneBackgrounds ?? {}).forEach((bg) => {
    if (bg?.imageUrl) extraUrls.add(bg.imageUrl);
  });
  (project.overlays ?? []).forEach((ov) => {
    if (ov.kind === 'image' && ov.imageUrl) extraUrls.add(ov.imageUrl);
  });
  (project.mockupImages ?? []).forEach((u) => {
    if (u) extraUrls.add(u);
  });

  const [logoImg, t0, t1, ...extras] = await Promise.all([
    loadImg(project.logoUrl),
    loadImg(project.team[0]?.photoUrl ?? null),
    loadImg(project.team[1]?.photoUrl ?? null),
    ...[...extraUrls].map(loadImg),
  ]);
  const extraImages: Record<string, HTMLImageElement> = {};
  [...extraUrls].forEach((url, i) => {
    if (extras[i]) extraImages[url] = extras[i] as HTMLImageElement;
  });
  const assets: StudioAssets = { logoImg, teamImgs: [t0, t1], extraImages };

  await document.fonts.ready;
  const { slots } = computeTimeline(project);

  const renderAt = (t: number) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    renderStudioFrame(ctx, w, h, t, project, slots, assets, true);
  };

  const initialT = Number(params.get('t') ?? '0');
  renderAt(initialT);
  (window as unknown as { setFrame: (t: number) => void }).setFrame = (t) => {
    renderAt(t);
  };
  (window as unknown as { __slots: typeof slots }).__slots = slots;
  (window as unknown as { __project: StudioProject }).__project = project;
  (window as unknown as { __ready: boolean }).__ready = true;
  document.title = `Frame Lab · ${style} · ${initialT.toFixed(2)}s`;
}

void main();
