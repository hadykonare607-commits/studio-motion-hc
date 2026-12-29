import { useEffect, useMemo, useRef, useState } from 'react';
import { getDimensionsForRatio } from '@/src/data/presets';
import { DJIDA_BOUTIQUE_ALL_ASSET_URLS } from '@/src/motion/renderDjidaBoutiqueMaster';
import { CABINET_HC_BRAND_ASSET_URLS } from '@/src/motion/renderCabinetHcMaster';
import { CABINET_HC_EDITORIAL_ASSET_URLS } from '@/src/motion/cabinetHcEditorial';
import { renderStudioFrame, StudioAssets } from '@/src/motion/renderStudioFrame';
import {
  compositeMotion3DCanvas,
  Motion3DCompositor,
} from '@/src/motion/motion3dEngine';
import { projectNeedsMotion3D } from '@/src/motion/motion3dModel';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

interface StudioCanvasPreviewProps {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  time: number;
  showSubtitles: boolean;
  isPlaying?: boolean;
}

function useLoadedImage(src: string | null): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      setImg(null);
      return;
    }
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!cancelled) setImg(image);
    };
    image.onerror = () => {
      if (!cancelled) setImg(null);
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return img;
}

function useExtraImagesMap(urls: string[]): Record<string, HTMLImageElement> {
  const [map, setMap] = useState<Record<string, HTMLImageElement>>({});
  const urlKey = urls.join('|');

  useEffect(() => {
    if (urls.length === 0) return;
    let cancelled = false;
    urls.forEach((url) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => {
        if (cancelled) return;
        setMap((prev) => (prev[url] ? prev : { ...prev, [url]: image }));
      };
      image.src = url;
    });
    return () => {
      cancelled = true;
    };
  }, [urlKey]);

  return map;
}

export function StudioCanvasPreview({
  project,
  slots,
  time,
  showSubtitles,
  isPlaying = false,
}: StudioCanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const compositorRef = useRef<Motion3DCompositor | null>(null);
  const [mediaTick, setMediaTick] = useState(0);
  const logoImg = useLoadedImage(project.logoUrl);
  const teamImg0 = useLoadedImage(project.team[0].photoUrl);
  const teamImg1 = useLoadedImage(project.team[1].photoUrl);

  const extraUrls = useMemo(() => {
    const set = new Set<string>();
    if (project.globalBackground?.imageUrl) set.add(project.globalBackground.imageUrl);
    Object.values(project.sceneBackgrounds ?? {}).forEach((bg) => {
      if (bg?.imageUrl) set.add(bg.imageUrl);
    });
    (project.overlays ?? []).forEach((ov) => {
      if (ov.kind === 'image' && ov.imageUrl) set.add(ov.imageUrl);
    });
    (project.mockupImages ?? []).forEach((url) => {
      if (url) set.add(url);
    });
    if (project.styleId === 'djida-boutique') {
      DJIDA_BOUTIQUE_ALL_ASSET_URLS.forEach((url) => set.add(url));
    }
    if (project.styleId === 'cabinet-hc') {
      CABINET_HC_BRAND_ASSET_URLS.forEach((url) => set.add(url));
    }
    if (project.styleId === 'cabinet-hc-light') {
      CABINET_HC_EDITORIAL_ASSET_URLS.forEach((url) => set.add(url));
    }
    return Array.from(set);
  }, [
    project.styleId,
    project.globalBackground?.imageUrl,
    project.sceneBackgrounds,
    project.overlays,
    project.mockupImages,
  ]);

  const extraImages = useExtraImagesMap(extraUrls);
  const { w, h } = getDimensionsForRatio(project.aspectRatio);
  const totalDuration = useMemo(
    () => (slots.length > 0 ? slots[slots.length - 1].end : 45),
    [slots]
  );
  const motionNeeded = projectNeedsMotion3D(project);

  // Libère le contexte WebGL du moteur Motion 3D au démontage de l'aperçu.
  useEffect(() => {
    return () => {
      compositorRef.current?.dispose();
      compositorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const assets: StudioAssets = {
      logoImg,
      teamImgs: [teamImg0, teamImg1],
      extraImages,
    };

    renderStudioFrame(ctx, w, h, time, project, slots, assets, showSubtitles);

    if (!motionNeeded) return;
    let compositor = compositorRef.current;
    if (!compositor) {
      compositor = new Motion3DCompositor();
      compositor.setInvalidateCallback(() => setMediaTick((tick) => tick + 1));
      compositorRef.current = compositor;
    }
    compositor.syncPreview(project, time, totalDuration, isPlaying);
    const drawn3d = compositor.render(project, time, totalDuration, w, h);
    if (drawn3d) compositeMotion3DCanvas(ctx, compositor.canvas, w, h);
  }, [
    w,
    h,
    time,
    project,
    slots,
    totalDuration,
    logoImg,
    teamImg0,
    teamImg1,
    extraImages,
    showSubtitles,
    isPlaying,
    motionNeeded,
    mediaTick,
  ]);

  const aspectClass =
    project.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[620px] w-auto'
      : project.aspectRatio === '1:1'
        ? 'aspect-square max-h-[600px] w-auto'
        : 'aspect-video w-full';

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      className={`${aspectClass} block rounded-xl shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10 bg-black`}
    />
  );
}
