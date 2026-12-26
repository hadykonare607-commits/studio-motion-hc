import {
  CanvasTexture,
  Color,
  DoubleSide,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  VideoTexture,
  WebGLRenderer,
} from 'three';
import {
  isMotionLayerActive,
  isMotionMediaLoadable,
  resolveLayerTransform,
  resolveMotionCamera,
  sceneHasRenderableLayers,
} from '@/src/motion/motion3dModel';
import { renderMotionTextCanvas } from '@/src/motion/motion3dText';
import type {
  Motion3DLayer,
  Motion3DLayerKind,
  StudioProject,
} from '@/src/types/studio';

/**
 * Moteur Motion 3D (WebGL / Three.js).
 *
 * Compose des plans texturés (images, vidéos, textes) dans un espace 3D avec une
 * caméra perspective et des keyframes. Le rendu se fait dans un canvas WebGL
 * transparent, ensuite composité sur le canvas 2D du studio (aperçu et export).
 * Le même moteur sert donc à l'aperçu 60 i/s et à l'export MP4 1080p / 4K.
 */

type MediaState = 'loading' | 'ready' | 'error';

interface VideoEntry {
  url: string;
  video: HTMLVideoElement;
  texture: VideoTexture | null;
  ready: Promise<void>;
  state: MediaState;
}

interface ImageEntry {
  url: string;
  image: HTMLImageElement;
  texture: Texture | null;
  ready: Promise<void>;
  state: MediaState;
}

interface LayerNode {
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  material: MeshBasicMaterial;
  texture: Texture | null;
  kind: Motion3DLayerKind;
  sourceKey: string;
}

interface PrepareOptions {
  /** true en lecture temps réel (aperçu) : les vidéos jouent et se recalent en douceur. */
  playing?: boolean;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeVideoTarget(layer: Motion3DLayer, time: number, duration: number): number {
  if (duration <= 0) return 0;
  const local = time - layer.startSec + (layer.videoOffsetSec ?? 0);
  if (layer.loop) {
    const mod = local % duration;
    return mod < 0 ? mod + duration : mod;
  }
  return clampNumber(local, 0, Math.max(0, duration - 0.04));
}

/** Attend la fin d'un seek puis, si possible, la présentation de la première image. */
function seekVideoExact(video: HTMLVideoElement, target: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    let frameHandle = 0;
    let frameFallback = 0;
    let timeout = 0;
    const rvfcVideo = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (handle: number) => void;
    };

    const cleanup = () => {
      window.clearTimeout(timeout);
      window.clearTimeout(frameFallback);
      video.removeEventListener('seeked', onSeeked);
      if (frameHandle && typeof rvfcVideo.cancelVideoFrameCallback === 'function') {
        try {
          rvfcVideo.cancelVideoFrameCallback(frameHandle);
        } catch {
          // ignore
        }
      }
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onSeeked = () => {
      if (typeof rvfcVideo.requestVideoFrameCallback === 'function') {
        try {
          frameHandle = rvfcVideo.requestVideoFrameCallback(() => finish());
          frameFallback = window.setTimeout(finish, 80);
          return;
        } catch {
          // fallback immédiat
        }
      }
      finish();
    };

    timeout = window.setTimeout(finish, 5000);
    video.addEventListener('seeked', onSeeked, { once: true });
    try {
      video.currentTime = Math.max(0, target);
    } catch {
      finish();
    }
  });
}

export class Motion3DCompositor {
  private renderer: WebGLRenderer | null = null;
  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private unitPlane: PlaneGeometry | null = null;
  private initFailed = false;

  private nodes = new Map<string, LayerNode>();
  private videos = new Map<string, VideoEntry>();
  private images = new Map<string, ImageEntry>();
  private textTextures = new Map<string, CanvasTexture>();
  private backgroundColor: { hex: string; color: Color } | null = null;

  private width = 0;
  private height = 0;
  private disposed = false;
  private invalidateCallback: (() => void) | null = null;

  get canvas(): HTMLCanvasElement | null {
    return this.renderer?.domElement ?? null;
  }

  get available(): boolean {
    return this.renderer !== null && !this.initFailed;
  }

  get failed(): boolean {
    return this.initFailed;
  }

  /** Initialise le contexte WebGL sans attendre le premier rendu (utilisé avant un export). */
  preflight(): boolean {
    return this.ensureInit();
  }

  /** Callback (aperçu React) appelé quand un média devient prêt ou qu'un seek est terminé. */
  setInvalidateCallback(callback: (() => void) | null): void {
    this.invalidateCallback = callback;
  }

  private requestInvalidate(): void {
    if (this.disposed || !this.invalidateCallback) return;
    try {
      this.invalidateCallback();
    } catch {
      // ignore
    }
  }

  private ensureInit(): boolean {
    if (this.disposed || this.initFailed) return false;
    if (this.renderer && this.scene && this.camera) return true;
    try {
      const renderer = new WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        premultipliedAlpha: true,
      });
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.setPixelRatio(1);
      renderer.autoClear = false;
      const scene = new Scene();
      const camera = new PerspectiveCamera(45, 16 / 9, 0.1, 400);
      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.unitPlane = new PlaneGeometry(1, 1);
      return true;
    } catch (err) {
      console.warn('[Studio Motion HC] WebGL indisponible pour le moteur Motion 3D.', err);
      this.initFailed = true;
      return false;
    }
  }

  /**
   * À chaque nouvelle image vidéo présentée par le navigateur (lecture, seek en
   * pause, fin de chargement), on force la mise à jour de la texture et on
   * redemande un rendu de l'aperçu : sans cela, un seek en pause peut laisser
   * l'ancienne image affichée tant qu'aucun autre état React ne change.
   */
  private watchVideoFrames(entry: VideoEntry): void {
    const video = entry.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (typeof video.requestVideoFrameCallback !== 'function') return;
    const onFrame = () => {
      if (this.disposed) return;
      if (this.videos.get(entry.url) !== entry) return;
      if (entry.texture) entry.texture.needsUpdate = true;
      this.requestInvalidate();
      try {
        video.requestVideoFrameCallback?.(onFrame);
      } catch {
        // Le navigateur a pu invalider la boucle (élément retiré) : on s'arrête.
      }
    };
    try {
      video.requestVideoFrameCallback(onFrame);
    } catch {
      // RVFC indisponible pour cette vidéo : le rendu reste piloté par React.
    }
  }

  private getVideoEntry(url: string): VideoEntry {
    const existing = this.videos.get(url);
    if (existing) return existing;

    const video = document.createElement('video');
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (!url.startsWith('blob:') && !url.startsWith('data:')) {
      video.crossOrigin = 'anonymous';
    }

    let resolveReady: () => void = () => {};
    const ready = new Promise<void>((resolve) => {
      resolveReady = resolve;
    });
    const entry: VideoEntry = { url, video, texture: null, ready, state: 'loading' };

    const settle = (state: MediaState) => {
      if (entry.state !== 'loading') return;
      entry.state = state;
      if (state === 'ready') {
        try {
          const texture = new VideoTexture(video);
          texture.colorSpace = SRGBColorSpace;
          texture.minFilter = LinearFilter;
          texture.magFilter = LinearFilter;
          texture.generateMipmaps = false;
          entry.texture = texture;
          this.watchVideoFrames(entry);
        } catch (err) {
          console.warn('[Studio Motion HC] Texture vidéo impossible.', err);
          entry.state = 'error';
        }
      }
      resolveReady();
      if (state === 'ready') this.requestInvalidate();
    };

    video.addEventListener('loadeddata', () => settle('ready'), { once: true });
    video.addEventListener('error', () => settle('error'), { once: true });
    video.addEventListener('seeked', () => this.requestInvalidate());
    window.setTimeout(() => settle(entry.state === 'loading' ? 'error' : entry.state), 20000);

    try {
      video.src = url;
      video.load();
    } catch {
      settle('error');
    }
    this.videos.set(url, entry);
    return entry;
  }

  private getImageEntry(url: string): ImageEntry {
    const existing = this.images.get(url);
    if (existing) return existing;

    const image = new Image();
    if (!url.startsWith('blob:') && !url.startsWith('data:')) {
      image.crossOrigin = 'anonymous';
    }
    let resolveReady: () => void = () => {};
    const ready = new Promise<void>((resolve) => {
      resolveReady = resolve;
    });
    const entry: ImageEntry = { url, image, texture: null, ready, state: 'loading' };

    const settle = (state: MediaState) => {
      if (entry.state !== 'loading') return;
      entry.state = state;
      if (state === 'ready') {
        try {
          const texture = new Texture(image);
          texture.colorSpace = SRGBColorSpace;
          texture.minFilter = LinearFilter;
          texture.magFilter = LinearFilter;
          texture.generateMipmaps = false;
          texture.needsUpdate = true;
          entry.texture = texture;
        } catch (err) {
          console.warn('[Studio Motion HC] Texture image impossible.', err);
          entry.state = 'error';
        }
      }
      resolveReady();
      if (state === 'ready') this.requestInvalidate();
    };

    image.onload = () => settle('ready');
    image.onerror = () => settle('error');
    try {
      image.src = url;
    } catch {
      settle('error');
    }
    this.images.set(url, entry);
    return entry;
  }

  private getTextTexture(text: string, color: string): Texture | null {
    const key = `${color}\u0000${text}`;
    const cached = this.textTextures.get(key);
    if (cached) return cached;
    try {
      const { canvas } = renderMotionTextCanvas(text, color);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
      this.textTextures.set(key, texture);
      return texture;
    } catch (err) {
      console.warn('[Studio Motion HC] Texture texte 3D impossible.', err);
      return null;
    }
  }

  private pauseAllVideos(): void {
    this.videos.forEach((entry) => {
      if (!entry.video.paused) entry.video.pause();
    });
  }

  /**
   * Prépare les médias pour l'instant `time` :
   * - lecture : lance / recale les vidéos actives sans bloquer ;
   * - pause ou export : seek exact sur l'image demandée.
   */
  async prepareFrame(
    project: StudioProject,
    time: number,
    totalDuration: number,
    options: PrepareOptions = {}
  ): Promise<void> {
    if (this.disposed) return;
    const scene = project.motionScene;
    if (!scene || !scene.enabled) {
      this.pauseAllVideos();
      return;
    }

    const playing = Boolean(options.playing);
    const activeVideoUrls = new Set<string>();
    const imageLoads: Promise<void>[] = [];

    for (const layer of scene.layers) {
      if (!layer.visible || !isMotionLayerActive(layer, time, totalDuration)) continue;
      if (layer.kind !== 'text' && !isMotionMediaLoadable(layer.mediaUrl)) continue;

      if (layer.kind === 'video' && layer.mediaUrl) {
        activeVideoUrls.add(layer.mediaUrl);
        const entry = this.getVideoEntry(layer.mediaUrl);
        await entry.ready;
        if (entry.state !== 'ready') continue;
        const video = entry.video;
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
        const target = computeVideoTarget(layer, time, duration);

        if (playing) {
          if (video.paused) {
            void video.play().catch(() => {
              // Le navigateur peut refuser la lecture automatique : l'image reste sur la dernière frame.
            });
          }
          if (Math.abs(video.currentTime - target) > 0.35) {
            try {
              video.currentTime = target;
            } catch {
              // ignore
            }
          }
        } else {
          if (video.readyState < 2) await entry.ready;
          if (video.readyState >= 2 && Math.abs(video.currentTime - target) > 0.008) {
            await seekVideoExact(video, target);
            if (entry.texture) entry.texture.needsUpdate = true;
          }
        }
      } else if (layer.kind === 'image' && layer.mediaUrl) {
        const entry = this.getImageEntry(layer.mediaUrl);
        if (entry.state === 'loading') imageLoads.push(entry.ready);
      }
    }

    for (const [url, entry] of this.videos) {
      if (!activeVideoUrls.has(url) && !entry.video.paused) {
        entry.video.pause();
      }
    }
    if (imageLoads.length > 0) await Promise.all(imageLoads);
  }

  /**
   * Version synchrone pour l'aperçu : démarre les chargements, lance / recale les
   * vidéos sans bloquer le fil de rendu. Les invalidations (média prêt, seek fini)
   * redéclenchent le rendu via le callback fourni par l'aperçu.
   */
  syncPreview(
    project: StudioProject,
    time: number,
    totalDuration: number,
    playing: boolean
  ): void {
    if (this.disposed) return;
    const scene = project.motionScene;
    if (!scene || !scene.enabled) {
      this.pauseAllVideos();
      return;
    }
    const activeVideoUrls = new Set<string>();
    for (const layer of scene.layers) {
      if (!layer.visible || !isMotionLayerActive(layer, time, totalDuration)) continue;
      if (layer.kind !== 'text' && !isMotionMediaLoadable(layer.mediaUrl)) continue;

      if (layer.kind === 'video' && layer.mediaUrl) {
        activeVideoUrls.add(layer.mediaUrl);
        const entry = this.getVideoEntry(layer.mediaUrl);
        if (entry.state !== 'ready') continue;
        const video = entry.video;
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
        const target = computeVideoTarget(layer, time, duration);
        if (playing) {
          if (video.paused) {
            void video.play().catch(() => {
              // Lecture automatique refusée : on garde l'image courante.
            });
          }
          if (Math.abs(video.currentTime - target) > 0.35) {
            try {
              video.currentTime = target;
            } catch {
              // ignore
            }
          }
        } else {
          if (video.paused === false) video.pause();
          if (video.readyState >= 2 && Math.abs(video.currentTime - target) > 0.02) {
            try {
              video.currentTime = target;
            } catch {
              // ignore
            }
          }
        }
      } else if (layer.kind === 'image' && layer.mediaUrl) {
        this.getImageEntry(layer.mediaUrl);
      }
    }
    for (const [url, entry] of this.videos) {
      if (!activeVideoUrls.has(url) && !entry.video.paused) entry.video.pause();
    }
  }

  private getOrCreateNode(layer: Motion3DLayer): LayerNode | null {
    if (!this.scene || !this.unitPlane) return null;
    const existing = this.nodes.get(layer.id);
    if (existing) return existing;

    const material = new MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      toneMapped: false,
    });
    const mesh = new Mesh(this.unitPlane, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    const node: LayerNode = {
      mesh,
      material,
      texture: null,
      kind: layer.kind,
      sourceKey: '',
    };
    this.nodes.set(layer.id, node);
    return node;
  }

  private removeNode(id: string): void {
    const node = this.nodes.get(id);
    if (!node) return;
    this.scene?.remove(node.mesh);
    node.material.dispose();
    this.nodes.delete(id);
  }

  /**
   * Rend la scène 3D dans le canvas WebGL interne (transparent ou fond opaque).
   * Retourne true si quelque chose a été dessiné et peut être composité.
   */
  render(
    project: StudioProject,
    time: number,
    totalDuration: number,
    width: number,
    height: number
  ): boolean {
    if (this.disposed || width <= 0 || height <= 0) return false;
    const sceneData = project.motionScene;
    if (!sceneData || !sceneData.enabled) return false;
    if (sceneData.transparent && !sceneHasRenderableLayers(sceneData)) return false;
    if (!this.ensureInit()) return false;
    const renderer = this.renderer;
    const threeScene = this.scene;
    const camera = this.camera;
    const unitPlane = this.unitPlane;
    if (!renderer || !threeScene || !camera || !unitPlane) return false;

    const pixelW = Math.max(1, Math.round(width));
    const pixelH = Math.max(1, Math.round(height));
    if (pixelW !== this.width || pixelH !== this.height) {
      renderer.setSize(pixelW, pixelH, false);
      this.width = pixelW;
      this.height = pixelH;
    }
    camera.aspect = pixelW / pixelH;

    // Caméra
    const cam = resolveMotionCamera(sceneData.camera, time);
    camera.fov = cam.fov;
    camera.position.set(cam.x, cam.y, cam.z);
    camera.rotation.set(
      degToRad(cam.rotationX),
      degToRad(cam.rotationY),
      degToRad(cam.rotationZ),
      'XYZ'
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    const layerIds = new Set(sceneData.layers.map((layer) => layer.id));
    for (const [id, node] of Array.from(this.nodes.entries())) {
      if (!layerIds.has(id)) {
        this.removeNode(id);
      } else {
        node.mesh.visible = false;
      }
    }

    let renderOrder = 0;
    for (const layer of sceneData.layers) {
      if (!layer.visible) continue;
      if (!isMotionLayerActive(layer, time, totalDuration)) continue;
      if (layer.kind !== 'text' && !isMotionMediaLoadable(layer.mediaUrl)) continue;

      let texture: Texture | null = null;
      let sourceKey = '';
      if (layer.kind === 'image' && layer.mediaUrl) {
        const entry = this.getImageEntry(layer.mediaUrl);
        if (entry.state !== 'ready' || !entry.texture) continue;
        texture = entry.texture;
        sourceKey = `img:${layer.mediaUrl}`;
      } else if (layer.kind === 'video' && layer.mediaUrl) {
        const entry = this.getVideoEntry(layer.mediaUrl);
        if (entry.state !== 'ready' || !entry.texture) continue;
        texture = entry.texture;
        sourceKey = `vid:${layer.mediaUrl}`;
      } else if (layer.kind === 'text') {
        const text = layer.text ?? '';
        if (!text.trim()) continue;
        const color = layer.textColor ?? '#ffffff';
        texture = this.getTextTexture(text, color);
        if (!texture) continue;
        sourceKey = `txt:${color}:${text}`;
      } else {
        continue;
      }

      const tr = resolveLayerTransform(layer, time);
      if (tr.opacity <= 0.002) continue;

      const node = this.getOrCreateNode(layer);
      if (!node) continue;

      if (node.texture !== texture || node.sourceKey !== sourceKey) {
        node.texture = texture;
        node.sourceKey = sourceKey;
        node.material.map = texture;
        node.material.needsUpdate = true;
      }
      node.material.opacity = tr.opacity;
      node.mesh.position.set(tr.x, tr.y, tr.z);
      node.mesh.rotation.set(
        degToRad(tr.rotationX),
        degToRad(tr.rotationY),
        degToRad(tr.rotationZ),
        'XYZ'
      );
      node.mesh.scale.set(layer.width * tr.scale, layer.height * tr.scale, 1);
      node.mesh.renderOrder = renderOrder++;
      node.mesh.visible = true;
    }

    if (sceneData.transparent) {
      threeScene.background = null;
      renderer.setClearColor(0x000000, 0);
    } else {
      if (!this.backgroundColor || this.backgroundColor.hex !== sceneData.bgColor) {
        try {
          this.backgroundColor = { hex: sceneData.bgColor, color: new Color(sceneData.bgColor) };
        } catch {
          this.backgroundColor = { hex: sceneData.bgColor, color: new Color('#0b090a') };
        }
      }
      threeScene.background = this.backgroundColor.color;
    }

    renderer.clear(true, true, true);
    renderer.render(threeScene, camera);
    return true;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.videos.forEach((entry) => {
      try {
        entry.video.pause();
        entry.video.removeAttribute('src');
        entry.video.load();
      } catch {
        // ignore
      }
      entry.texture?.dispose();
    });
    this.videos.clear();
    this.images.forEach((entry) => entry.texture?.dispose());
    this.images.clear();
    this.textTextures.forEach((texture) => texture.dispose());
    this.textTextures.clear();
    this.nodes.forEach((node) => {
      this.scene?.remove(node.mesh);
      node.material.dispose();
    });
    this.nodes.clear();
    this.unitPlane?.dispose();
    this.unitPlane = null;
    if (this.renderer) {
      this.renderer.dispose();
      if (typeof this.renderer.forceContextLoss === 'function') {
        this.renderer.forceContextLoss();
      }
    }
    this.renderer = null;
    this.scene = null;
    this.camera = null;
  }
}

/**
 * Compose le canvas WebGL du moteur sur le canvas 2D cible.
 * En export, le contexte 2D porte déjà l'échelle (renderScale) : `logicalWidth`
 * et `logicalHeight` sont les dimensions logiques (1280×720, 720×1280…).
 */
export function compositeMotion3DCanvas(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement | null,
  logicalWidth: number,
  logicalHeight: number
): void {
  if (!source || source.width === 0 || source.height === 0) return;
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(source, 0, 0, logicalWidth, logicalHeight);
  ctx.restore();
}
