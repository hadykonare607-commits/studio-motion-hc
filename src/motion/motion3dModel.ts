import type {
  Motion3DCamera,
  Motion3DLayer,
  Motion3DLayerKind,
  Motion3DProp,
  Motion3DScene,
  MotionCameraProp,
  MotionKeyframe,
  MotionKeyframeEasing,
  StudioProject,
} from '@/src/types/studio';

/**
 * Modèle pur du moteur Motion 3D : création de scènes / calques, interpolation
 * des keyframes et résolution des transformations. Aucun accès DOM ni WebGL ici.
 */

export const MOTION_KEYFRAME_SNAP = 0.01;

export const MOTION_LAYER_PROPS: Motion3DProp[] = [
  'x',
  'y',
  'z',
  'rotationX',
  'rotationY',
  'rotationZ',
  'scale',
  'opacity',
];

export const MOTION_CAMERA_PROPS: MotionCameraProp[] = [
  'x',
  'y',
  'z',
  'rotationX',
  'rotationY',
  'rotationZ',
  'fov',
];

export function createMotionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function snapKeyframeTime(time: number): number {
  return Math.max(0, Math.round(time / MOTION_KEYFRAME_SNAP) * MOTION_KEYFRAME_SNAP);
}

export function easeKeyframe(easing: MotionKeyframeEasing, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return c;
    case 'easeIn':
      return c * c * c;
    case 'easeOut': {
      const inv = 1 - c;
      return 1 - inv * inv * inv;
    }
    case 'easeInOut':
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
    case 'expoOut':
      return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
    case 'hold':
      return 0;
    default:
      return c;
  }
}

/**
 * Évalue une piste de keyframes à l'instant `time`.
 * - avant la première clé : valeur de la première clé ;
 * - après la dernière clé : valeur de la dernière clé ;
 * - entre deux clés : interpolation selon l'easing de la clé de départ.
 */
export function evaluateKeyframes(
  keys: MotionKeyframe[] | undefined,
  time: number,
  fallback: number
): number {
  if (!keys || keys.length === 0) return fallback;
  const sorted = keys.length > 1 ? [...keys].sort((a, b) => a.time - b.time) : keys;
  if (time <= sorted[0].time) return sorted[0].value;
  const last = sorted[sorted.length - 1];
  if (time >= last.time) return last.value;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (time >= a.time && time <= b.time) {
      const span = b.time - a.time;
      if (span <= 1e-9) return b.value;
      const raw = (time - a.time) / span;
      const eased = easeKeyframe(a.easing, raw);
      return a.value + (b.value - a.value) * eased;
    }
  }
  return last.value;
}

export function createKeyframe(
  time: number,
  value: number,
  easing: MotionKeyframeEasing = 'easeInOut'
): MotionKeyframe {
  return {
    id: createMotionId('kf'),
    time: snapKeyframeTime(time),
    value,
    easing,
  };
}

/** Ajoute une clé au temps donné, ou remplace la valeur de la clé déjà présente à ce temps. */
export function upsertKeyframe(
  keys: MotionKeyframe[] | undefined,
  time: number,
  value: number,
  easing?: MotionKeyframeEasing
): MotionKeyframe[] {
  const t = snapKeyframeTime(time);
  const list = keys ? [...keys] : [];
  const idx = list.findIndex((k) => Math.abs(k.time - t) < MOTION_KEYFRAME_SNAP / 2);
  if (idx >= 0) {
    // Mise à jour de la valeur uniquement : l'easing choisi par l'utilisateur est conservé.
    list[idx] = { ...list[idx], value };
  } else {
    list.push(createKeyframe(t, value, easing ?? 'easeInOut'));
  }
  return list.sort((a, b) => a.time - b.time);
}

export function removeKeyframe(keys: MotionKeyframe[] | undefined, id: string): MotionKeyframe[] {
  return (keys ?? []).filter((k) => k.id !== id);
}

export function hasKeyframeAt(keys: MotionKeyframe[] | undefined, time: number): boolean {
  if (!keys || keys.length === 0) return false;
  const t = snapKeyframeTime(time);
  return keys.some((k) => Math.abs(k.time - t) < MOTION_KEYFRAME_SNAP / 2);
}

/** Vrai si un calque a des clés (donc des valeurs animées) sur une propriété donnée. */
export function trackHasKeyframes(keys: MotionKeyframe[] | undefined): boolean {
  return Boolean(keys && keys.length > 0);
}

export function createDefaultMotionCamera(): Motion3DCamera {
  return {
    x: 0,
    y: 0,
    z: 12.5,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
    fov: 45,
    tracks: {},
  };
}

export function createDefaultMotionScene(): Motion3DScene {
  return {
    enabled: true,
    transparent: true,
    bgColor: '#0b090a',
    layers: [],
    camera: createDefaultMotionCamera(),
  };
}

export function createDefaultLayerTransform(): Motion3DLayer['transform'] {
  return {
    x: 0,
    y: 0,
    z: 0,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
    scale: 1,
    opacity: 1,
  };
}

export function createMotionTextLayer(overrides: Partial<Motion3DLayer> = {}): Motion3DLayer {
  return {
    id: createMotionId('m3d'),
    name: 'Texte 3D',
    kind: 'text',
    visible: true,
    mediaUrl: null,
    text: 'MOTION 3D',
    textColor: '#ffffff',
    width: 7,
    height: 1.9,
    startSec: 0,
    endSec: 0,
    transform: { ...createDefaultLayerTransform(), z: 0.4 },
    tracks: {},
    ...overrides,
  };
}

export function createMotionMediaLayer(params: {
  kind: Extract<Motion3DLayerKind, 'image' | 'video'>;
  name: string;
  mediaUrl: string;
  width: number;
  height: number;
  startSec?: number;
  endSec?: number;
}): Motion3DLayer {
  return {
    id: createMotionId('m3d'),
    name: params.name,
    kind: params.kind,
    visible: true,
    mediaUrl: params.mediaUrl,
    width: params.width,
    height: params.height,
    startSec: params.startSec ?? 0,
    endSec: params.endSec ?? 0,
    videoOffsetSec: params.kind === 'video' ? 0 : undefined,
    loop: params.kind === 'video' ? true : undefined,
    transform: createDefaultLayerTransform(),
    tracks: {},
  };
}

/** Dimensions par défaut d'un plan média pour qu'il tienne dans le cadre à z = 0. */
export function computeDefaultPlaneSize(
  aspectRatio: StudioProject['aspectRatio'],
  mediaAspect: number
): { width: number; height: number } {
  const safeAspect = Number.isFinite(mediaAspect) && mediaAspect > 0.05 ? mediaAspect : 16 / 9;
  // Hauteur visible du cadre à z=0 : 2 * 12.5 * tan(22.5°) ≈ 10.36 unités.
  const visibleHeight = 10.36;
  const visibleWidth = visibleHeight * (aspectRatio === '9:16' ? 9 / 16 : aspectRatio === '1:1' ? 1 : 16 / 9);
  const targetHeight = visibleHeight * 0.58;
  const targetWidth = visibleWidth * 0.66;
  let height = targetHeight;
  let width = height * safeAspect;
  if (width > targetWidth) {
    width = targetWidth;
    height = width / safeAspect;
  }
  return {
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
  };
}

export function getLayerEndSec(layer: Motion3DLayer, totalDuration: number): number {
  return layer.endSec > 0 ? layer.endSec : totalDuration;
}

export function isMotionLayerActive(
  layer: Motion3DLayer,
  time: number,
  totalDuration: number
): boolean {
  if (!layer.visible) return false;
  if (layer.startSec > 0 && time < layer.startSec - 1e-4) return false;
  const end = getLayerEndSec(layer, totalDuration);
  return time <= end + 1e-4;
}

export function resolveLayerTransform(
  layer: Motion3DLayer,
  time: number
): Motion3DLayer['transform'] {
  const base = layer.transform;
  const tracks = layer.tracks ?? {};
  const read = (prop: Motion3DProp): number =>
    evaluateKeyframes(tracks[prop], time, base[prop] ?? 0);
  return {
    x: read('x'),
    y: read('y'),
    z: read('z'),
    rotationX: read('rotationX'),
    rotationY: read('rotationY'),
    rotationZ: read('rotationZ'),
    scale: Math.max(0.01, read('scale')),
    opacity: Math.max(0, Math.min(1, read('opacity'))),
  };
}

export function resolveMotionCamera(camera: Motion3DCamera, time: number): Motion3DCamera {
  const tracks = camera.tracks ?? {};
  const read = (prop: MotionCameraProp): number =>
    evaluateKeyframes(tracks[prop], time, camera[prop]);
  return {
    x: read('x'),
    y: read('y'),
    z: read('z'),
    rotationX: read('rotationX'),
    rotationY: read('rotationY'),
    rotationZ: read('rotationZ'),
    fov: Math.max(10, Math.min(120, read('fov'))),
  };
}

/** Une URL `idb://` n'est pas chargeable telle quelle : elle attend d'être hydratée en `blob:`. */
export function isMotionMediaLoadable(url: string | null | undefined): boolean {
  return Boolean(url && !url.startsWith('idb://'));
}

export function sceneHasRenderableLayers(scene: Motion3DScene | undefined): boolean {
  if (!scene || !scene.enabled) return false;
  return scene.layers.some((layer) => {
    if (!layer.visible) return false;
    if (layer.kind === 'text') return Boolean(layer.text && layer.text.trim().length > 0);
    return isMotionMediaLoadable(layer.mediaUrl);
  });
}

/** Vrai si le projet nécessite une passe de composition WebGL. */
export function projectNeedsMotion3D(project: StudioProject): boolean {
  const scene = project.motionScene;
  if (!scene || !scene.enabled) return false;
  return !scene.transparent || sceneHasRenderableLayers(scene);
}

export type MotionSceneMutator = (scene: Motion3DScene) => Motion3DScene;
