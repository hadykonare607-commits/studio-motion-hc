import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { soundEngine } from '@/src/audio/soundEngine';
import { computeTimeline, DEFAULT_AUDIO_MIX, getDimensionsForRatio } from '@/src/data/presets';
import { DJIDA_BOUTIQUE_ALL_ASSET_URLS } from '@/src/motion/renderDjidaBoutiqueMaster';
import { CABINET_HC_BRAND_ASSET_URLS } from '@/src/motion/renderCabinetHcMaster';
import { CABINET_HC_EDITORIAL_ASSET_URLS } from '@/src/motion/cabinetHcEditorial';
import { renderStudioFrame, StudioAssets } from '@/src/motion/renderStudioFrame';
import { compositeMotion3DCanvas, Motion3DCompositor } from '@/src/motion/motion3dEngine';
import { projectNeedsMotion3D } from '@/src/motion/motion3dModel';
import {
  AspectRatioId,
  ComputedSceneSlot,
  ExportResolutionId,
  StudioProject,
} from '@/src/types/studio';

export interface StudioExportProgress {
  time: number;
  total: number;
  percent: number;
  stageLabel: string;
}

export interface StudioExportResult {
  blob: Blob;
  filename: string;
}

/**
 * Dimensions de sortie du master MP4 :
 * - 1080p : supersampling 1,5× des gabarits 1280×720 (1920×1080, 1080×1920, 1620×1620) ;
 * - 4K UHD : 3840×2160 (16:9), 2160×3840 (9:16), 2160×2160 (1:1).
 */
export function getExportDimensions(
  ratio: AspectRatioId,
  resolution: ExportResolutionId = '1080p'
): { width: number; height: number; label: string } {
  if (resolution === '4k') {
    if (ratio === '9:16') return { width: 2160, height: 3840, label: '4K UHD' };
    if (ratio === '1:1') return { width: 2160, height: 2160, label: '4K UHD' };
    return { width: 3840, height: 2160, label: '4K UHD' };
  }
  const { w, h } = getDimensionsForRatio(ratio);
  return { width: Math.round(w * 1.5), height: Math.round(h * 1.5), label: '1080p' };
}

function getTargetBitrate(resolution: ExportResolutionId): number {
  return resolution === '4k' ? 45_000_000 : 14_000_000;
}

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

function getSafeFilename(project: StudioProject, ext: string): string {
  const safeName = project.companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');
  return `${safeName || 'motion_client'}_${project.aspectRatio.replace(':', 'x')}.${ext}`;
}

function getActiveSlot(slots: ComputedSceneSlot[], t: number): ComputedSceneSlot {
  for (let i = slots.length - 1; i >= 0; i--) {
    if (t >= slots[i].start) return slots[i];
  }
  return slots[0];
}

interface SupportedVideoCodec {
  codec: string;
  muxerCodec: 'avc' | 'vp9';
}

interface SupportedAudioCodec {
  codec: string;
  muxerCodec: 'aac' | 'opus';
  sampleRate: number;
  bitrate: number;
}

async function pickWebCodecsVideo(
  w: number,
  h: number,
  fps: number,
  bitrate: number
): Promise<SupportedVideoCodec | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  const base: SupportedVideoCodec[] = [
    { codec: 'avc1.4d002a', muxerCodec: 'avc' },
    { codec: 'avc1.420028', muxerCodec: 'avc' },
    { codec: 'avc1.42E01E', muxerCodec: 'avc' },
    { codec: 'vp09.00.10.08', muxerCodec: 'vp9' },
  ];
  const uhd: SupportedVideoCodec[] = [
    { codec: 'avc1.640033', muxerCodec: 'avc' }, // H.264 High@5.1
    { codec: 'avc1.640034', muxerCodec: 'avc' }, // H.264 High@5.2
    { codec: 'avc1.4d0034', muxerCodec: 'avc' }, // H.264 Main@5.2
    { codec: 'vp09.00.51.08', muxerCodec: 'vp9' }, // VP9 profil 0, niveau 5.1
    { codec: 'vp09.00.50.08', muxerCodec: 'vp9' }, // VP9 profil 0, niveau 5.0
  ];
  const isUhd = Math.max(w, h) >= 2160;
  const candidates = isUhd ? [...uhd, ...base] : base;
  for (const cand of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported({
        codec: cand.codec,
        width: w,
        height: h,
        bitrate,
        framerate: fps,
      });
      if (res.supported) return cand;
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function pickWebCodecsAudio(): Promise<SupportedAudioCodec | null> {
  if (typeof AudioEncoder === 'undefined') return null;
  const candidates: SupportedAudioCodec[] = [
    { codec: 'mp4a.40.2', muxerCodec: 'aac', sampleRate: 48000, bitrate: 192_000 },
    { codec: 'mp4a.40.2', muxerCodec: 'aac', sampleRate: 44100, bitrate: 192_000 },
    { codec: 'opus', muxerCodec: 'opus', sampleRate: 48000, bitrate: 160_000 },
  ];
  for (const cand of candidates) {
    try {
      const res = await AudioEncoder.isConfigSupported({
        codec: cand.codec,
        sampleRate: cand.sampleRate,
        numberOfChannels: 2,
        bitrate: cand.bitrate,
      });
      if (res.supported) return cand;
    } catch {
      // try next candidate
    }
  }
  return null;
}

interface MotionExportContext {
  compositor: Motion3DCompositor | null;
  hasVideoLayers: boolean;
}

async function exportViaWebCodecsMp4(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  totalDuration: number,
  assets: StudioAssets,
  includeSubtitles: boolean,
  motion: MotionExportContext,
  bitrate: number,
  qualityLabel: string,
  onProgress: (p: StudioExportProgress) => void,
  signal: AbortSignal
): Promise<StudioExportResult | null> {
  const fps = 60;
  const outW = canvas.width;
  const outH = canvas.height;
  const renderScale = outW / w;
  const videoCfg = await pickWebCodecsVideo(outW, outH, fps, bitrate);
  if (!videoCfg) return null;

  const audioCfg = await pickWebCodecsAudio();

  onProgress({
    time: 0,
    total: totalDuration,
    percent: 2,
    stageLabel: `Synthèse de la bande sonore (${qualityLabel})…`,
  });

  const mix = { ...DEFAULT_AUDIO_MIX, ...project.audioMix };
  const audioBuffer = audioCfg
    ? await soundEngine.renderAudioBuffer(
        totalDuration,
        project.audioMood,
        slots,
        audioCfg.sampleRate,
        mix
      )
    : null;

  if (signal.aborted) {
    throw new DOMException('Export annulé', 'AbortError');
  }

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: videoCfg.muxerCodec,
      width: outW,
      height: outH,
      frameRate: fps,
    },
    ...(audioCfg && audioBuffer
      ? {
          audio: {
            codec: audioCfg.muxerCodec,
            numberOfChannels: 2,
            sampleRate: audioCfg.sampleRate,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure({
    codec: videoCfg.codec,
    width: outW,
    height: outH,
    bitrate,
    framerate: fps,
    latencyMode: 'quality',
  });

  let audioEncoder: AudioEncoder | null = null;
  if (audioCfg && audioBuffer) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure({
      codec: audioCfg.codec,
      sampleRate: audioCfg.sampleRate,
      numberOfChannels: 2,
      bitrate: audioCfg.bitrate,
    });
  }

  try {
    // Encode audio track first (fast offline pass)
    if (audioEncoder && audioBuffer && audioCfg) {
      const ch0 = audioBuffer.getChannelData(0);
      const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
      const totalSamples = audioBuffer.length;
      const chunkFrames = 1024;

      for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
        if (signal.aborted) throw new DOMException('Export annulé', 'AbortError');
        if (encoderError) throw encoderError;

        const frames = Math.min(chunkFrames, totalSamples - offset);
        const planar = new Float32Array(frames * 2);
        planar.set(ch0.subarray(offset, offset + frames), 0);
        planar.set(ch1.subarray(offset, offset + frames), frames);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate: audioCfg.sampleRate,
          numberOfChannels: 2,
          numberOfFrames: frames,
          timestamp: Math.round((offset / audioCfg.sampleRate) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();

        if (audioEncoder.encodeQueueSize > 24) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      await audioEncoder.flush();
      audioEncoder.close();
      audioEncoder = null;
    }

    // Encode video frames deterministically at 60fps, supersampled.
    const totalFrames = Math.round(totalDuration * fps);
    const frameDurUs = Math.round(1_000_000 / fps);
    const compositor = motion.compositor;
    const queueLimit = outW >= 3840 ? 5 : 8;

    for (let i = 0; i < totalFrames; i++) {
      if (signal.aborted) throw new DOMException('Export annulé', 'AbortError');
      if (encoderError) throw encoderError;

      const t = i / fps;
      if (compositor && motion.hasVideoLayers) {
        // Seek exact des vidéos du moteur 3D avant de peindre la frame.
        await compositor.prepareFrame(project, t, totalDuration, { playing: false });
        if (signal.aborted) throw new DOMException('Export annulé', 'AbortError');
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, outW, outH);
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      renderStudioFrame(ctx, w, h, t, project, slots, assets, includeSubtitles);

      if (compositor) {
        const drawn3d = compositor.render(project, t, totalDuration, outW, outH);
        if (drawn3d) compositeMotion3DCanvas(ctx, compositor.canvas, w, h);
      }

      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(t * 1_000_000),
        duration: frameDurUs,
      });
      videoEncoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();

      while (videoEncoder.encodeQueueSize > queueLimit) {
        if (signal.aborted) throw new DOMException('Export annulé', 'AbortError');
        await new Promise((r) => setTimeout(r, 4));
      }

      if (i % 12 === 0 || i === totalFrames - 1) {
        const slot = getActiveSlot(slots, t);
        onProgress({
          time: t,
          total: totalDuration,
          percent: Math.min(97, 5 + (i / totalFrames) * 92),
          stageLabel: `Encodage MP4 ${qualityLabel} · ${slot.index}/${String(slots.length).padStart(2, '0')} · ${slot.title}`,
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress({
      time: totalDuration,
      total: totalDuration,
      percent: 99,
      stageLabel: `Finalisation du fichier MP4 ${qualityLabel}…`,
    });

    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    return {
      blob,
      filename: getSafeFilename(project, 'mp4'),
    };
  } catch (err) {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // ignore
    }
    try {
      if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // ignore
    }
    throw err;
  }
}

async function exportViaMediaRecorder(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  totalDuration: number,
  assets: StudioAssets,
  includeSubtitles: boolean,
  motion: MotionExportContext,
  bitrate: number,
  qualityLabel: string,
  onProgress: (p: StudioExportProgress) => void,
  signal: AbortSignal
): Promise<StudioExportResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Exportation vidéo non prise en charge par ce navigateur.');
  }

  soundEngine.unlock();
  soundEngine.setMood(project.audioMood);
  soundEngine.setMixConfig({ ...DEFAULT_AUDIO_MIX, ...project.audioMix });
  const prevSound = soundEngine.isEnabled();
  soundEngine.setEnabled(true);
  soundEngine.reset(0);

  const videoStream = canvas.captureStream(60);
  const audioStream = soundEngine.getExportStream();

  const combined = new MediaStream();
  videoStream.getVideoTracks().forEach((t) => combined.addTrack(t));
  if (audioStream) {
    audioStream.getAudioTracks().forEach((t) => combined.addTrack(t));
  }

  // Strictly prioritize MP4 containers before WebM fallback
  const candidateTypes = [
    'video/mp4;codecs=avc1.4d002a,mp4a.40.2',
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=h264,aac',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm',
  ];
  const mimeType = candidateTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';

  const recorder = new MediaRecorder(combined, {
    ...(mimeType ? { mimeType } : {}),
    videoBitsPerSecond: bitrate,
    audioBitsPerSecond: 192_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const renderScale = canvas.width / w;
  const compositor = motion.compositor;
  const paintFrame = (t: number) => {
    if (compositor && motion.hasVideoLayers) {
      // Repli temps réel : les vidéos du moteur 3D jouent en synchrone.
      compositor.syncPreview(project, t, totalDuration, true);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    renderStudioFrame(ctx, w, h, t, project, slots, assets, includeSubtitles);
    if (compositor) {
      const drawn3d = compositor.render(project, t, totalDuration, canvas.width, canvas.height);
      if (drawn3d) compositeMotion3DCanvas(ctx, compositor.canvas, w, h);
    }
  };

  return new Promise<StudioExportResult>((resolve, reject) => {
    let rafId = 0;
    const cleanup = () => {
      cancelAnimationFrame(rafId);
      soundEngine.setEnabled(prevSound);
    };

    signal.addEventListener('abort', () => {
      cleanup();
      if (recorder.state !== 'inactive') recorder.stop();
      reject(new DOMException('Export annulé', 'AbortError'));
    });

    recorder.onstop = () => {
      cleanup();
      if (signal.aborted) return;
      const finalType = recorder.mimeType || mimeType || 'video/mp4';
      const ext = finalType.includes('webm') ? 'webm' : 'mp4';
      resolve({
        blob: new Blob(chunks, { type: finalType }),
        filename: getSafeFilename(project, ext),
      });
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('Erreur lors de l’encodage vidéo.'));
    };

    paintFrame(0);
    recorder.start(250);
    const startPerf = performance.now();
    let prevT = 0;

    const step = (now: number) => {
      if (signal.aborted) return;
      const t = (now - startPerf) / 1000;
      if (t >= totalDuration) {
        paintFrame(totalDuration);
        onProgress({
          time: totalDuration,
          total: totalDuration,
          percent: 100,
          stageLabel: `Finalisation du fichier MP4 ${qualityLabel}…`,
        });
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, 180);
        return;
      }

      soundEngine.syncTime(prevT, t, true, slots);
      prevT = t;

      paintFrame(t);
      const activeSlot = getActiveSlot(slots, t);
      onProgress({
        time: t,
        total: totalDuration,
        percent: Math.min(99, (t / totalDuration) * 100),
        stageLabel: `${qualityLabel} · ${activeSlot.index}/${String(slots.length).padStart(2, '0')} · ${activeSlot.title}`,
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
  });
}

export async function exportStudioProjectVideo(options: {
  project: StudioProject;
  includeSubtitles: boolean;
  previewCanvas: HTMLCanvasElement | null;
  onProgress: (p: StudioExportProgress) => void;
  signal: AbortSignal;
  /** '1080p' (défaut) ou '4k' (UHD 3840×2160 max). */
  resolution?: ExportResolutionId;
}): Promise<StudioExportResult> {
  await document.fonts.ready;

  const { project } = options;
  const resolution: ExportResolutionId = options.resolution === '4k' ? '4k' : '1080p';
  const { w, h } = getDimensionsForRatio(project.aspectRatio);
  const { width: outW, height: outH, label: qualityLabel } = getExportDimensions(
    project.aspectRatio,
    resolution
  );
  const bitrate = getTargetBitrate(resolution);
  const { slots, totalDuration } = computeTimeline(project);

  const extraUrlSet = new Set<string>();
  if (project.globalBackground?.imageUrl) extraUrlSet.add(project.globalBackground.imageUrl);
  Object.values(project.sceneBackgrounds ?? {}).forEach((bg) => {
    if (bg?.imageUrl) extraUrlSet.add(bg.imageUrl);
  });
  (project.overlays ?? []).forEach((ov) => {
    if (ov.kind === 'image' && ov.imageUrl) extraUrlSet.add(ov.imageUrl);
  });
  (project.mockupImages ?? []).forEach((url) => {
    if (url) extraUrlSet.add(url);
  });
  if (project.styleId === 'djida-boutique') {
    DJIDA_BOUTIQUE_ALL_ASSET_URLS.forEach((url) => extraUrlSet.add(url));
  }
  if (project.styleId === 'cabinet-hc') {
    CABINET_HC_BRAND_ASSET_URLS.forEach((url) => extraUrlSet.add(url));
  }
  if (project.styleId === 'cabinet-hc-light') {
    CABINET_HC_EDITORIAL_ASSET_URLS.forEach((url) => extraUrlSet.add(url));
  }
  const extraUrls = Array.from(extraUrlSet);

  const [logoImg, t0, t1, ...loadedExtras] = await Promise.all([
    loadImg(project.logoUrl),
    loadImg(project.team[0].photoUrl),
    loadImg(project.team[1].photoUrl),
    ...extraUrls.map((u) => loadImg(u)),
  ]);
  const extraImages: Record<string, HTMLImageElement> = {};
  extraUrls.forEach((url, idx) => {
    const img = loadedExtras[idx];
    if (img) extraImages[url] = img;
  });

  const assets: StudioAssets = { logoImg, teamImgs: [t0, t1], extraImages };

  // Moteur Motion 3D : un contexte WebGL dédié et transparent pour l'export.
  let compositor: Motion3DCompositor | null = null;
  if (projectNeedsMotion3D(project)) {
    compositor = new Motion3DCompositor();
    if (!compositor.preflight()) {
      compositor.dispose();
      throw new Error(
        'Le moteur Motion 3D nécessite WebGL, indisponible dans ce navigateur. Désactivez la scène 3D ou utilisez un navigateur compatible.'
      );
    }
  }
  const motion: MotionExportContext = {
    compositor,
    hasVideoLayers: Boolean(project.motionScene?.layers.some((l) => l.kind === 'video')),
  };

  const canvas = options.previewCanvas ?? document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    compositor?.dispose();
    throw new Error('Contexte Canvas 2D indisponible.');
  }

  try {
    // 1. Primary path: Fast deterministic WebCodecs + Mp4Muxer -> genuine .mp4
    try {
      const mp4Result = await exportViaWebCodecsMp4(
        canvas,
        ctx,
        w,
        h,
        project,
        slots,
        totalDuration,
        assets,
        options.includeSubtitles,
        motion,
        bitrate,
        qualityLabel,
        options.onProgress,
        options.signal
      );
      if (mp4Result) return mp4Result;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      console.warn('[Studio Motion HC] Repli MediaRecorder (WebCodecs indisponible).', err);
      // Fall back to MediaRecorder if WebCodecs configuration fails at runtime
    }

    // 2. Fallback path: MediaRecorder prioritizing video/mp4
    return await exportViaMediaRecorder(
      canvas,
      ctx,
      w,
      h,
      project,
      slots,
      totalDuration,
      assets,
      options.includeSubtitles,
      motion,
      bitrate,
      qualityLabel,
      options.onProgress,
      options.signal
    );
  } finally {
    compositor?.dispose();
  }
}
