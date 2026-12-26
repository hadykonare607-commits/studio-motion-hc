import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Diamond,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  computeDefaultPlaneSize,
  createDefaultLayerTransform,
  createDefaultMotionCamera,
  createDefaultMotionScene,
  createKeyframe,
  createMotionId,
  createMotionMediaLayer,
  createMotionTextLayer,
  evaluateKeyframes,
  hasKeyframeAt,
  removeKeyframe,
  resolveLayerTransform,
  resolveMotionCamera,
  snapKeyframeTime,
  upsertKeyframe,
} from '@/src/motion/motion3dModel';
import { measureMotionTextAspect } from '@/src/motion/motion3dText';
import type {
  Motion3DCamera,
  Motion3DLayer,
  Motion3DProp,
  Motion3DScene,
  MotionCameraProp,
  MotionKeyframe,
  MotionKeyframeEasing,
  StudioProject,
} from '@/src/types/studio';

interface Motion3DPanelProps {
  project: StudioProject;
  time: number;
  totalDuration: number;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
  onPauseForEdit: () => void;
  onSeek?: (timeSec: number) => void;
  onClose: () => void;
}

interface PropDescriptor {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  /** Facteur d'affichage (opacité 0..1 affichée en %). */
  displayScale?: number;
}

const LAYER_PROP_DESCRIPTORS: PropDescriptor[] = [
  { key: 'x', label: 'Position X', min: -20, max: 20, step: 0.05, unit: 'u' },
  { key: 'y', label: 'Position Y', min: -20, max: 20, step: 0.05, unit: 'u' },
  { key: 'z', label: 'Profondeur Z', min: -30, max: 30, step: 0.05, unit: 'u' },
  { key: 'rotationX', label: 'Rotation X', min: -360, max: 360, step: 1, unit: '°' },
  { key: 'rotationY', label: 'Rotation Y', min: -360, max: 360, step: 1, unit: '°' },
  { key: 'rotationZ', label: 'Rotation Z', min: -360, max: 360, step: 1, unit: '°' },
  { key: 'scale', label: 'Échelle', min: 0.05, max: 6, step: 0.01, unit: '×' },
  {
    key: 'opacity',
    label: 'Opacité',
    min: 0,
    max: 100,
    step: 1,
    unit: '%',
    displayScale: 100,
  },
];

const CAMERA_PROP_DESCRIPTORS: PropDescriptor[] = [
  { key: 'x', label: 'Position X', min: -25, max: 25, step: 0.05, unit: 'u' },
  { key: 'y', label: 'Position Y', min: -25, max: 25, step: 0.05, unit: 'u' },
  { key: 'z', label: 'Distance Z', min: 0.5, max: 40, step: 0.05, unit: 'u' },
  { key: 'rotationX', label: 'Lacet X', min: -180, max: 180, step: 1, unit: '°' },
  { key: 'rotationY', label: 'Pivot Y', min: -360, max: 360, step: 1, unit: '°' },
  { key: 'rotationZ', label: 'Roulis Z', min: -180, max: 180, step: 1, unit: '°' },
  { key: 'fov', label: 'Champ de vision', min: 15, max: 110, step: 1, unit: '°' },
];

const LAYER_PROP_LABELS: Record<string, string> = {
  x: 'X',
  y: 'Y',
  z: 'Z',
  rotationX: 'Rot. X',
  rotationY: 'Rot. Y',
  rotationZ: 'Rot. Z',
  scale: 'Échelle',
  opacity: 'Opacité',
  fov: 'FOV',
};

const CAMERA_LABELS: Record<string, string> = {
  x: 'X',
  y: 'Y',
  z: 'Distance Z',
  rotationX: 'Lacet X',
  rotationY: 'Pivot Y',
  rotationZ: 'Roulis Z',
  fov: 'FOV',
};

const EASING_OPTIONS: { id: MotionKeyframeEasing; label: string }[] = [
  { id: 'easeInOut', label: 'Doux (in-out)' },
  { id: 'linear', label: 'Linéaire' },
  { id: 'easeOut', label: 'Ralentit' },
  { id: 'easeIn', label: 'Accélère' },
  { id: 'expoOut', label: 'Expo rapide' },
  { id: 'hold', label: 'Palier (figé)' },
];

const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

function formatTimeSec(sec: number): string {
  return `${sec.toFixed(2)}s`;
}

function formatPropValue(desc: PropDescriptor | undefined, value: number): string {
  const scale = desc?.displayScale ?? 1;
  const shown = value * scale;
  const decimals = Math.abs(shown) >= 100 ? 0 : Math.abs(shown) >= 10 ? 1 : 2;
  return `${Number(shown.toFixed(decimals))}${desc?.unit === '×' ? '×' : ` ${desc?.unit ?? ''}`.trimEnd()}`;
}

function pickFileKind(file: File): 'image' | 'video' | null {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('image/')) return 'image';
  const ext = file.name.toLowerCase().split('.').pop() ?? '';
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv', 'mkv'].includes(ext)) return 'video';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'bmp', 'svg'].includes(ext)) return 'image';
  return null;
}

function probeImageAspect(url: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (aspect: number) => {
      if (settled) return;
      settled = true;
      resolve(aspect);
    };
    img.onload = () => finish(img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 16 / 9);
    img.onerror = () => finish(16 / 9);
    window.setTimeout(() => finish(16 / 9), 4000);
    img.src = url;
  });
}

function probeVideoAspect(url: string): Promise<number> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    let settled = false;
    const finish = (aspect: number) => {
      if (settled) return;
      settled = true;
      video.removeAttribute('src');
      video.load();
      resolve(aspect);
    };
    video.onloadedmetadata = () =>
      finish(video.videoWidth > 0 && video.videoHeight > 0 ? video.videoWidth / video.videoHeight : 16 / 9);
    video.onerror = () => finish(16 / 9);
    window.setTimeout(() => finish(16 / 9), 5000);
    video.src = url;
  });
}

function withLayerTrack(
  layer: Motion3DLayer,
  prop: Motion3DProp,
  keys: MotionKeyframe[]
): Motion3DLayer {
  const tracks = { ...(layer.tracks ?? {}) };
  if (keys.length === 0) delete tracks[prop];
  else tracks[prop] = keys;
  return { ...layer, tracks };
}

function withCameraTrack(
  camera: Motion3DCamera,
  prop: MotionCameraProp,
  keys: MotionKeyframe[]
): Motion3DCamera {
  const tracks = { ...(camera.tracks ?? {}) };
  if (keys.length === 0) delete tracks[prop];
  else tracks[prop] = keys;
  return { ...camera, tracks };
}

interface KeyframeEditorProps {
  descriptors: PropDescriptor[];
  labels: Record<string, string>;
  tracks: Partial<Record<string, MotionKeyframe[]>> | undefined;
  onSetEasing: (prop: string, keyId: string, easing: MotionKeyframeEasing) => void;
  onDeleteKey: (prop: string, keyId: string) => void;
  onSeek?: (timeSec: number) => void;
}

function KeyframeEditor({
  descriptors,
  labels,
  tracks,
  onSetEasing,
  onDeleteKey,
  onSeek,
}: KeyframeEditorProps) {
  const entries = Object.entries(tracks ?? {}).filter(
    (entry): entry is [string, MotionKeyframe[]] => Array.isArray(entry[1]) && entry[1].length > 0
  );

  return (
    <div className="rounded-xl bg-black/25 border border-white/10 p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
          <Diamond className="w-3.5 h-3.5 text-[#f090bc]" />
          Clés d’animation
        </span>
      </div>
      {entries.length === 0 ? (
        <p className="text-[11px] text-zinc-500 leading-relaxed">
          Aucune clé : cliquez sur un losange ◆ à côté d’une propriété pour créer une clé au temps courant. Dès
          qu’une propriété est animée, la modifier crée ou met à jour une clé au temps courant (auto-key).
        </p>
      ) : (
        <div className="space-y-1.5">
          {entries.map(([prop, keys]) => {
            const desc = descriptors.find((d) => d.key === prop);
            return (
              <div key={prop} className="flex flex-wrap items-start gap-1.5">
                <span className="text-[11px] font-semibold text-zinc-300 w-[74px] pt-1 shrink-0">
                  {labels[prop] ?? prop}
                </span>
                <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                  {keys.map((key) => (
                    <div
                      key={key.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 pl-1.5 pr-1 py-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSeek?.(key.time)}
                        title="Aller à ce temps"
                        className="font-mono text-[10px] text-[#fbc7df] hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        {formatTimeSec(key.time)}
                      </button>
                      <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                        {formatPropValue(desc, key.value)}
                      </span>
                      <select
                        value={key.easing}
                        onChange={(e) =>
                          onSetEasing(prop, key.id, e.target.value as MotionKeyframeEasing)
                        }
                        title="Easing du segment qui part de cette clé"
                        className="bg-[#171316] border border-white/10 rounded text-[10px] text-zinc-300 px-1 py-0.5 focus:outline-none focus:border-[#f090bc]"
                      >
                        {EASING_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteKey(prop, key.id)}
                        title="Supprimer cette clé"
                        className="p-0.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface PropRowProps {
  descriptor: PropDescriptor;
  value: number;
  animated: boolean;
  keyedAtTime: boolean;
  onChange: (value: number) => void;
  onToggleKeyframe: () => void;
}

function PropRow({ descriptor, value, animated, keyedAtTime, onChange, onToggleKeyframe }: PropRowProps) {
  const scale = descriptor.displayScale ?? 1;
  const display = value * scale;
  const clamped = Math.max(descriptor.min, Math.min(descriptor.max, display));
  const step = descriptor.step;
  const shown = step >= 1 ? Math.round(display) : Number(display.toFixed(2));

  return (
    <div className="grid grid-cols-[100px_1fr_74px_28px] items-center gap-2">
      <span className="text-[11px] text-zinc-300 truncate">{descriptor.label}</span>
      <input
        type="range"
        min={descriptor.min}
        max={descriptor.max}
        step={step}
        value={clamped}
        onChange={(e) => onChange(parseFloat(e.target.value) / scale)}
        className="w-full accent-[#f090bc] cursor-pointer"
      />
      <input
        type="number"
        min={descriptor.min}
        max={descriptor.max}
        step={step}
        value={shown}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (Number.isFinite(parsed)) onChange(parsed / scale);
        }}
        className="w-full px-1.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-100 text-right focus:outline-none focus:border-[#f090bc]"
      />
      <button
        type="button"
        onClick={onToggleKeyframe}
        title={
          keyedAtTime
            ? 'Supprimer la clé à ce temps'
            : animated
              ? 'Ajouter une clé à ce temps (valeur actuelle)'
              : 'Animer cette propriété (clé au temps courant)'
        }
        aria-label={`Clé ${descriptor.label}`}
        className={`p-1 rounded-md cursor-pointer transition-colors ${
          keyedAtTime
            ? 'text-[#f090bc] bg-[#f090bc]/15'
            : animated
              ? 'text-[#fbc7df] hover:bg-white/10'
              : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/10'
        }`}
      >
        <Diamond className="w-4 h-4" fill={keyedAtTime ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

export function Motion3DPanel({
  project,
  time,
  totalDuration,
  onChange,
  onPauseForEdit,
  onSeek,
  onClose,
}: Motion3DPanelProps) {
  const scene = project.motionScene ?? null;
  const layers = scene?.layers ?? [];
  const [selectedId, setSelectedId] = useState<string>('camera');
  const [newKeyEasing, setNewKeyEasing] = useState<MotionKeyframeEasing>('easeInOut');
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [busyMedia, setBusyMedia] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const selectedLayer = useMemo(
    () => layers.find((layer) => layer.id === selectedId) ?? null,
    [layers, selectedId]
  );
  const cameraSelected = selectedId === 'camera' || !selectedLayer;

  // Sélectionne automatiquement le premier calque quand la scène en contient,
  // et retombe sur la caméra si le calque sélectionné a été supprimé.
  useEffect(() => {
    if (selectedId === 'camera') return;
    if (!layers.some((layer) => layer.id === selectedId)) {
      setSelectedId(layers.length > 0 ? layers[0].id : 'camera');
    }
  }, [layers, selectedId]);

  const updateScene = (updater: (scene: Motion3DScene) => Motion3DScene) => {
    onChange((prev) => {
      const base = prev.motionScene ?? createDefaultMotionScene();
      return { ...prev, motionScene: updater(base) };
    });
  };

  const updateLayer = (layerId: string, updater: (layer: Motion3DLayer) => Motion3DLayer) => {
    updateScene((s) => ({
      ...s,
      layers: s.layers.map((layer) => (layer.id === layerId ? updater(layer) : layer)),
    }));
  };

  const updateCamera = (updater: (camera: Motion3DCamera) => Motion3DCamera) => {
    updateScene((s) => ({ ...s, camera: updater(s.camera) }));
  };

  const handleActivate = () => {
    onPauseForEdit();
    updateScene((s) => ({ ...s, enabled: true }));
  };

  const handleCreateSample = () => {
    onPauseForEdit();
    setMediaError(null);
    const titleText = 'HD CREATIVE HOUSE';
    const subText = 'STUDIO MOTION 3D';
    const titleWidth = 8.4;
    const subWidth = 4.4;
    const titleHeight = Math.round((titleWidth / measureMotionTextAspect(titleText)) * 100) / 100;
    const subHeight = Math.round((subWidth / measureMotionTextAspect(subText)) * 100) / 100;

    const titleLayer = createMotionTextLayer({
      name: 'Titre 3D',
      text: titleText,
      textColor: '#ffffff',
      width: titleWidth,
      height: titleHeight,
      transform: {
        ...createDefaultLayerTransform(),
        y: 0.35,
        z: 0.5,
        rotationX: -6,
      },
      tracks: {
        opacity: [createKeyframe(0, 0, 'easeOut'), createKeyframe(0.8, 1, 'easeOut')],
        scale: [createKeyframe(0.1, 0.82, 'expoOut'), createKeyframe(1.25, 1, 'easeOut')],
        rotationY: [createKeyframe(0, -24, 'expoOut'), createKeyframe(1.4, 0, 'easeOut')],
      },
    });
    const subLayer = createMotionTextLayer({
      name: 'Sous-titre 3D',
      text: subText,
      textColor: '#f090bc',
      width: subWidth,
      height: subHeight,
      transform: {
        ...createDefaultLayerTransform(),
        y: -1.25,
        z: 1.1,
        rotationX: -4,
      },
      tracks: {
        opacity: [createKeyframe(0.55, 0, 'easeOut'), createKeyframe(1.35, 1, 'easeOut')],
        x: [createKeyframe(0.55, -1.4, 'easeOut'), createKeyframe(1.5, 0, 'easeOut')],
      },
    });
    const camera = createDefaultMotionCamera();
    camera.z = 13;
    camera.tracks = {
      z: [createKeyframe(0, 15.8, 'easeInOut'), createKeyframe(totalDuration, 11.8, 'easeInOut')],
      rotationY: [createKeyframe(0, -9, 'easeInOut'), createKeyframe(totalDuration, 9, 'easeInOut')],
    };
    updateScene(() => ({
      enabled: true,
      transparent: true,
      bgColor: '#0b090a',
      layers: [titleLayer, subLayer],
      camera,
    }));
    setSelectedId(titleLayer.id);
  };

  const handleAddMedia = async (kind: 'image' | 'video', file: File | undefined) => {
    if (!file) return;
    setMediaError(null);
    const detected = pickFileKind(file);
    if (detected !== kind) {
      setMediaError(
        kind === 'video'
          ? 'Ce fichier n’est pas une vidéo reconnue (MP4, WebM, MOV…).'
          : 'Ce fichier n’est pas une image reconnue (PNG, JPG, WebP…).'
      );
      return;
    }
    const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      setMediaError(
        `${kind === 'video' ? 'Vidéo' : 'Image'} trop volumineuse (${(file.size / (1024 * 1024)).toFixed(0)} Mo) : limite ${kind === 'video' ? '300' : '50'} Mo pour le stockage navigateur.`
      );
      return;
    }
    onPauseForEdit();
    setBusyMedia(true);
    let url = '';
    try {
      url = URL.createObjectURL(file);
      const mediaAspect = kind === 'video' ? await probeVideoAspect(url) : await probeImageAspect(url);
      const size = computeDefaultPlaneSize(project.aspectRatio, mediaAspect);
      const layer = createMotionMediaLayer({
        kind,
        name: file.name || (kind === 'video' ? 'Vidéo importée' : 'Image importée'),
        mediaUrl: url,
        width: size.width,
        height: size.height,
      });
      updateScene((s) => ({
        ...s,
        enabled: true,
        layers: [...s.layers, layer],
      }));
      setSelectedId(layer.id);
    } catch (err) {
      if (url) URL.revokeObjectURL(url);
      setMediaError(err instanceof Error ? err.message : 'Impossible de lire ce média.');
    } finally {
      setBusyMedia(false);
    }
  };

  const handleAddText = () => {
    onPauseForEdit();
    setMediaError(null);
    const text = 'MOTION 3D';
    const width = 6.4;
    const height = Math.round((width / measureMotionTextAspect(text)) * 100) / 100;
    const layer = createMotionTextLayer({ text, width, height });
    updateScene((s) => ({ ...s, enabled: true, layers: [...s.layers, layer] }));
    setSelectedId(layer.id);
  };

  const handleReplaceMedia = async (layer: Motion3DLayer, file: File | undefined) => {
    if (!file) return;
    setMediaError(null);
    const kind = layer.kind === 'video' ? 'video' : 'image';
    const detected = pickFileKind(file);
    if (detected !== kind) {
      setMediaError(
        kind === 'video' ? 'Choisissez un fichier vidéo pour ce calque.' : 'Choisissez un fichier image pour ce calque.'
      );
      return;
    }
    const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      setMediaError('Fichier trop volumineux pour le stockage navigateur.');
      return;
    }
    onPauseForEdit();
    setBusyMedia(true);
    let url = '';
    try {
      url = URL.createObjectURL(file);
      const mediaAspect = kind === 'video' ? await probeVideoAspect(url) : await probeImageAspect(url);
      updateLayer(layer.id, (l) => ({
        ...l,
        name: file.name || l.name,
        mediaUrl: url,
        height: Math.round(((l.width / Math.max(0.1, mediaAspect)) * 100)) / 100,
      }));
    } catch (err) {
      if (url) URL.revokeObjectURL(url);
      setMediaError(err instanceof Error ? err.message : 'Impossible de remplacer ce média.');
    } finally {
      setBusyMedia(false);
    }
  };

  const handleDuplicateLayer = (layer: Motion3DLayer) => {
    onPauseForEdit();
    const tracks: Motion3DLayer['tracks'] = {};
    for (const [prop, keys] of Object.entries(layer.tracks ?? {})) {
      if (keys && keys.length > 0) {
        tracks[prop as Motion3DProp] = keys.map((k) => ({
          ...k,
          id: createMotionId('kf'),
        }));
      }
    }
    const copy: Motion3DLayer = {
      ...layer,
      id: createMotionId('m3d'),
      name: `${layer.name} (copie)`,
      transform: { ...layer.transform },
      tracks,
    };
    updateScene((s) => {
      const idx = s.layers.findIndex((l) => l.id === layer.id);
      const next = [...s.layers];
      next.splice(idx + 1, 0, copy);
      return { ...s, layers: next };
    });
    setSelectedId(copy.id);
  };

  const handleDeleteLayer = (layerId: string) => {
    onPauseForEdit();
    updateScene((s) => ({ ...s, layers: s.layers.filter((layer) => layer.id !== layerId) }));
    setSelectedId('camera');
  };

  const handleMoveLayer = (layerId: string, direction: 1 | -1) => {
    onPauseForEdit();
    updateScene((s) => {
      const idx = s.layers.findIndex((layer) => layer.id === layerId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= s.layers.length) return s;
      const next = [...s.layers];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...s, layers: next };
    });
  };

  // --- Édition des propriétés de calque ---

  const setLayerProp = (layer: Motion3DLayer, prop: Motion3DProp, value: number) => {
    onPauseForEdit();
    updateLayer(layer.id, (l) => {
      const existing = l.tracks?.[prop];
      if (existing && existing.length > 0) {
        return withLayerTrack(l, prop, upsertKeyframe(existing, time, value, newKeyEasing));
      }
      return { ...l, transform: { ...l.transform, [prop]: value } };
    });
  };

  const toggleLayerKeyframe = (layer: Motion3DLayer, prop: Motion3DProp) => {
    onPauseForEdit();
    updateLayer(layer.id, (l) => {
      const existing = l.tracks?.[prop] ?? [];
      if (hasKeyframeAt(existing, time)) {
        const t = snapKeyframeTime(time);
        return withLayerTrack(
          l,
          prop,
          existing.filter((k) => Math.abs(k.time - t) >= 0.005)
        );
      }
      const current = evaluateKeyframes(existing, time, l.transform[prop] ?? 0);
      return withLayerTrack(l, prop, upsertKeyframe(existing, time, current, newKeyEasing));
    });
  };

  const setLayerKeyEasing = (layerId: string, prop: string, keyId: string, easing: MotionKeyframeEasing) => {
    updateLayer(layerId, (l) => {
      const propKey = prop as Motion3DProp;
      const keys = (l.tracks?.[propKey] ?? []).map((k) => (k.id === keyId ? { ...k, easing } : k));
      return withLayerTrack(l, propKey, keys);
    });
  };

  const deleteLayerKey = (layerId: string, prop: string, keyId: string) => {
    const propKey = prop as Motion3DProp;
    updateLayer(layerId, (l) =>
      withLayerTrack(l, propKey, removeKeyframe(l.tracks?.[propKey], keyId))
    );
  };

  // --- Édition de la caméra ---

  const setCameraProp = (prop: MotionCameraProp, value: number) => {
    onPauseForEdit();
    updateCamera((cam) => {
      const existing = cam.tracks?.[prop];
      if (existing && existing.length > 0) {
        return withCameraTrack(cam, prop, upsertKeyframe(existing, time, value, newKeyEasing));
      }
      return { ...cam, [prop]: value };
    });
  };

  const toggleCameraKeyframe = (prop: MotionCameraProp) => {
    onPauseForEdit();
    updateCamera((cam) => {
      const existing = cam.tracks?.[prop] ?? [];
      if (hasKeyframeAt(existing, time)) {
        const t = snapKeyframeTime(time);
        return withCameraTrack(
          cam,
          prop,
          existing.filter((k) => Math.abs(k.time - t) >= 0.005)
        );
      }
      const current = evaluateKeyframes(existing, time, cam[prop]);
      return withCameraTrack(cam, prop, upsertKeyframe(existing, time, current, newKeyEasing));
    });
  };

  const setCameraKeyEasing = (prop: string, keyId: string, easing: MotionKeyframeEasing) => {
    const propKey = prop as MotionCameraProp;
    updateCamera((cam) => {
      const keys = (cam.tracks?.[propKey] ?? []).map((k) => (k.id === keyId ? { ...k, easing } : k));
      return withCameraTrack(cam, propKey, keys);
    });
  };

  const deleteCameraKey = (prop: string, keyId: string) => {
    const propKey = prop as MotionCameraProp;
    updateCamera((cam) => withCameraTrack(cam, propKey, removeKeyframe(cam.tracks?.[propKey], keyId)));
  };

  const applyCameraPreset = (preset: 'orbit' | 'zoom' | 'travel') => {
    onPauseForEdit();
    updateCamera((cam) => {
      const base = { ...cam, rotationY: 0, rotationX: 0, rotationZ: 0, z: 12.5, x: 0, y: 0, fov: 45 };
      const dur = Math.max(2, totalDuration);
      if (preset === 'orbit') {
        return withCameraTrack(base, 'rotationY', [
          createKeyframe(0, 0, 'easeInOut'),
          createKeyframe(dur, 360, 'easeInOut'),
        ]);
      }
      if (preset === 'zoom') {
        return withCameraTrack(base, 'z', [
          createKeyframe(0, 17, 'easeInOut'),
          createKeyframe(dur, 8.6, 'easeInOut'),
        ]);
      }
      return withCameraTrack(
        withCameraTrack(base, 'x', [
          createKeyframe(0, -2.4, 'easeInOut'),
          createKeyframe(dur, 2.4, 'easeInOut'),
        ]),
        'rotationY',
        [createKeyframe(0, -9, 'easeInOut'), createKeyframe(dur, 9, 'easeInOut')]
      );
    });
    setSelectedId('camera');
  };

  const resetCamera = () => {
    onPauseForEdit();
    updateCamera(() => createDefaultMotionCamera());
  };

  // --- Rendu ---

  const layerTransform = selectedLayer ? resolveLayerTransform(selectedLayer, time) : null;
  const cameraValues = scene ? resolveMotionCamera(scene.camera, time) : null;
  const currentSceneHasCompositor = Boolean(scene && scene.enabled);
  const displayLayers = useMemo(() => [...layers].reverse(), [layers]);

  return (
    <div className="w-full rounded-xl bg-[#110e10] border border-[#f090bc]/35 p-3 space-y-3">
      {/* En-tête du panneau */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="p-1.5 rounded-lg bg-[#f090bc]/15 text-[#f090bc]">
            <Box className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white whitespace-nowrap">Moteur Motion 3D</h3>
              <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 whitespace-nowrap">
                WebGL · Caméra · Keyframes · 4K
              </span>
            </div>
            <p className="text-[10px] text-zinc-500 truncate">
              Images, vidéos et textes en perspective 3D, animés par keyframes et caméra virtuelle.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {scene && (
            <button
              type="button"
              onClick={() => {
                onPauseForEdit();
                updateScene((s) => ({ ...s, enabled: !s.enabled }));
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                scene.enabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/15'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${scene.enabled ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
              {scene.enabled ? 'Moteur 3D actif' : 'Moteur 3D désactivé'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Fermer le moteur 3D"
            aria-label="Fermer le moteur 3D"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scène absente ou désactivée */}
      {!scene || !scene.enabled ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs text-zinc-400 space-y-1">
            <p className="text-zinc-200 font-semibold">
              {scene ? 'Le moteur 3D est désactivé pour ce projet.' : 'Aucune scène 3D pour ce projet.'}
            </p>
            <p className="text-[11px] text-zinc-500 max-w-[560px]">
              Activez le moteur pour superposer des images, des vidéos (footage) et des textes en 3D sur votre
              modèle, avec caméra perspective, keyframes et export 4K. Les médias importés sont conservés dans
              IndexedDB.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleActivate}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 cursor-pointer whitespace-nowrap"
            >
              <Box className="w-3.5 h-3.5" />
              <span>Activer le moteur 3D</span>
            </button>
            <button
              type="button"
              onClick={handleCreateSample}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-zinc-200 cursor-pointer whitespace-nowrap"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[#f090bc]" />
              <span>Créer une scène exemple</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Barre d'outils médias */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleAddMedia('image', file);
                }}
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleAddMedia('video', file);
                }}
              />
              <button
                type="button"
                disabled={busyMedia}
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>Ajouter image</span>
              </button>
              <button
                type="button"
                disabled={busyMedia}
                onClick={() => videoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#f090bc]/20 hover:bg-[#f090bc]/30 border border-[#f090bc]/40 text-[11px] font-semibold text-[#fbc7df] cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Ajouter vidéo (footage)</span>
              </button>
              <button
                type="button"
                onClick={handleAddText}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                <Type className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>Texte 3D</span>
              </button>
              <button
                type="button"
                onClick={handleCreateSample}
                title="Remplacer la scène 3D par une scène de démonstration animée"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-300 cursor-pointer whitespace-nowrap"
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Scène exemple</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={scene.transparent}
                  onChange={(e) => {
                    onPauseForEdit();
                    updateScene((s) => ({ ...s, transparent: e.target.checked }));
                  }}
                  className="accent-[#f090bc]"
                />
                <span>Superposer au modèle (fond transparent)</span>
              </label>
              {!scene.transparent && (
                <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 whitespace-nowrap">
                  <span>Fond</span>
                  <input
                    type="color"
                    value={scene.bgColor}
                    onChange={(e) => {
                      const color = e.target.value;
                      updateScene((s) => ({ ...s, bgColor: color }));
                    }}
                    className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
              )}
            </div>
          </div>

          {mediaError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-red-950/60 border border-red-500/40 text-[11px] text-red-200 flex items-center justify-between gap-3"
            >
              <span>{mediaError}</span>
              <button
                type="button"
                onClick={() => setMediaError(null)}
                className="underline cursor-pointer shrink-0"
              >
                Fermer
              </button>
            </div>
          )}

          {!currentSceneHasCompositor && (
            <p className="text-[11px] text-zinc-500">Activez le moteur pour voir le rendu 3D dans l’aperçu.</p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-3">
            {/* Liste des calques + caméra */}
            <div className="rounded-xl bg-black/25 border border-white/10 p-2 space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Calques ({layers.length})
                </span>
                <span className="text-[9px] text-zinc-600">haut = premier plan</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId('camera')}
                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors ${
                  cameraSelected
                    ? 'bg-[#f090bc]/20 border border-[#f090bc]/50 text-white'
                    : 'bg-white/[0.03] border border-transparent hover:bg-white/10 text-zinc-300'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                  <Camera className="w-3.5 h-3.5 text-[#f090bc]" />
                  Caméra 3D
                </span>
                <span className="text-[9px] font-mono text-zinc-400">
                  {Object.values(scene.camera.tracks ?? {}).reduce((sum, keys) => sum + (keys?.length ?? 0), 0)} clé(s)
                </span>
              </button>

              <div className="space-y-1 max-h-[260px] overflow-y-auto pr-0.5">
                {displayLayers.length === 0 && (
                  <p className="text-[11px] text-zinc-500 px-1 py-2">
                    Aucun calque. Ajoutez une image, une vidéo ou un texte 3D.
                  </p>
                )}
                {displayLayers.map((layer) => {
                  const isSelected = layer.id === selectedId;
                  const keyCount = Object.values(layer.tracks ?? {}).reduce(
                    (sum, keys) => sum + (keys?.length ?? 0),
                    0
                  );
                  const missingMedia =
                    layer.kind !== 'text' &&
                    (!layer.mediaUrl || layer.mediaUrl.startsWith('idb://'));
                  return (
                    <div
                      key={layer.id}
                      className={`flex items-center gap-1 rounded-lg border transition-colors ${
                        isSelected
                          ? 'bg-[#f090bc]/15 border-[#f090bc]/45'
                          : 'bg-white/[0.03] border-transparent hover:bg-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(layer.id)}
                        className="flex-1 min-w-0 flex items-center gap-1.5 px-2 py-1.5 text-left cursor-pointer"
                      >
                        {layer.kind === 'video' ? (
                          <Film className="w-3.5 h-3.5 text-[#f090bc] shrink-0" />
                        ) : layer.kind === 'image' ? (
                          <ImageIcon className="w-3.5 h-3.5 text-[#fbc7df] shrink-0" />
                        ) : (
                          <Type className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        )}
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold text-zinc-100 truncate">
                            {layer.name || 'Calque'}
                          </span>
                          <span className="block text-[9px] text-zinc-500 truncate">
                            {missingMedia ? 'média manquant' : keyCount > 0 ? `${keyCount} clé(s)` : 'sans clé'}
                            {!layer.visible ? ' · masqué' : ''}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(layer.id, (l) => ({ ...l, visible: !l.visible }))
                        }
                        title={layer.visible ? 'Masquer ce calque' : 'Afficher ce calque'}
                        className="p-1.5 text-zinc-400 hover:text-white cursor-pointer shrink-0"
                      >
                        {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inspecteur */}
            <div className="rounded-xl bg-black/25 border border-white/10 p-2.5 space-y-2.5 max-h-[470px] overflow-y-auto">
              {cameraSelected && cameraValues ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-[#f090bc]" />
                      <span className="text-xs font-bold text-white">Caméra virtuelle</span>
                      <span className="text-[10px] text-zinc-500">
                        perspective · vertical FOV {Math.round(cameraValues.fov)}°
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyCameraPreset('orbit')}
                        title="Orbite complète de 360° sur toute la durée"
                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-semibold text-zinc-200 cursor-pointer whitespace-nowrap"
                      >
                        Orbite 360°
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCameraPreset('zoom')}
                        title="Travelling avant (la caméra s'approche)"
                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-semibold text-zinc-200 cursor-pointer whitespace-nowrap"
                      >
                        Zoom avant
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCameraPreset('travel')}
                        title="Travelling latéral avec léger pivot"
                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-semibold text-zinc-200 cursor-pointer whitespace-nowrap"
                      >
                        Travelling
                      </button>
                      <button
                        type="button"
                        onClick={resetCamera}
                        title="Réinitialiser la caméra et ses clés"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] text-zinc-300 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Réinitialiser
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {CAMERA_PROP_DESCRIPTORS.map((desc) => {
                      const prop = desc.key as MotionCameraProp;
                      const keys = scene.camera.tracks?.[prop];
                      return (
                        <PropRow
                          key={prop}
                          descriptor={desc}
                          value={cameraValues[prop]}
                          animated={Boolean(keys && keys.length > 0)}
                          keyedAtTime={hasKeyframeAt(keys, time)}
                          onChange={(value) => setCameraProp(prop, value)}
                          onToggleKeyframe={() => toggleCameraKeyframe(prop)}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] text-zinc-500">
                      Easing des nouvelles clés
                    </span>
                    <select
                      value={newKeyEasing}
                      onChange={(e) => setNewKeyEasing(e.target.value as MotionKeyframeEasing)}
                      className="bg-white/5 border border-white/10 rounded-md text-[11px] text-zinc-200 px-2 py-1 focus:outline-none focus:border-[#f090bc]"
                    >
                      {EASING_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <KeyframeEditor
                    descriptors={CAMERA_PROP_DESCRIPTORS}
                    labels={CAMERA_LABELS}
                    tracks={scene.camera.tracks}
                    onSetEasing={setCameraKeyEasing}
                    onDeleteKey={deleteCameraKey}
                    onSeek={onSeek}
                  />
                </>
              ) : selectedLayer && layerTransform ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                        {selectedLayer.kind === 'video' ? 'Vidéo' : selectedLayer.kind === 'image' ? 'Image' : 'Texte'}
                      </span>
                      <input
                        type="text"
                        value={selectedLayer.name}
                        onChange={(e) => {
                          const value = e.target.value;
                          updateLayer(selectedLayer.id, (l) => ({ ...l, name: value }));
                        }}
                        className="min-w-[160px] flex-1 bg-transparent border-b border-white/10 focus:border-[#f090bc] text-xs font-bold text-white py-0.5 focus:outline-none"
                        aria-label="Nom du calque"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveLayer(selectedLayer.id, 1)}
                        title="Monter le calque (vers le premier plan)"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveLayer(selectedLayer.id, -1)}
                        title="Descendre le calque (vers l'arrière-plan)"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateLayer(selectedLayer)}
                        title="Dupliquer le calque"
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-semibold text-zinc-200 cursor-pointer"
                      >
                        <Copy className="w-3 h-3.5" />
                        Dupliquer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLayer(selectedLayer.id)}
                        title="Supprimer le calque"
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-[10px] font-semibold text-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3.5" />
                        Supprimer
                      </button>
                    </div>
                  </div>

                  {/* Média manquant / remplacement */}
                  {selectedLayer.kind !== 'text' && (
                    <div className="rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-2 space-y-1.5">
                      {!selectedLayer.mediaUrl || selectedLayer.mediaUrl.startsWith('idb://') ? (
                        <p className="text-[11px] text-amber-200">
                          Média introuvable dans le stockage du navigateur : réimportez le fichier pour ce calque.
                        </p>
                      ) : (
                        <p className="text-[10px] text-zinc-500">
                          Média stocké localement (IndexedDB) · {selectedLayer.width} × {selectedLayer.height} u
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          ref={replaceInputRef}
                          type="file"
                          accept={selectedLayer.kind === 'video' ? 'video/*' : 'image/*'}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            void handleReplaceMedia(selectedLayer, file);
                          }}
                        />
                        <button
                          type="button"
                          disabled={busyMedia}
                          onClick={() => replaceInputRef.current?.click()}
                          className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-semibold text-zinc-200 cursor-pointer disabled:opacity-50"
                        >
                          {selectedLayer.mediaUrl ? 'Remplacer le média' : 'Importer le média'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Réglages texte */}
                  {selectedLayer.kind === 'text' && (
                    <div className="rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-500 w-[74px] shrink-0">
                          Texte
                        </span>
                        <textarea
                          value={selectedLayer.text ?? ''}
                          rows={2}
                          onChange={(e) => {
                            const text = e.target.value;
                            updateLayer(selectedLayer.id, (l) => {
                              const height = Math.round((l.width / measureMotionTextAspect(text || ' ')) * 100) / 100;
                              return { ...l, text, height };
                            });
                          }}
                          placeholder="Votre texte…"
                          className="flex-1 min-w-0 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] text-white resize-y focus:outline-none focus:border-[#f090bc]"
                        />
                        <input
                          type="color"
                          value={selectedLayer.textColor ?? '#ffffff'}
                          onChange={(e) => {
                            const textColor = e.target.value;
                            updateLayer(selectedLayer.id, (l) => ({ ...l, textColor }));
                          }}
                          title="Couleur du texte"
                          className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 shrink-0"
                        />
                      </div>
                    </div>
                  )}

                  {/* Fenêtre temporelle + options vidéo */}
                  <div className="flex flex-wrap items-end gap-2.5 rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-2">
                    <label className="flex flex-col gap-0.5 text-[10px] text-zinc-400">
                      Début (s)
                      <input
                        type="number"
                        min={0}
                        max={totalDuration}
                        step={0.1}
                        value={selectedLayer.startSec}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (!Number.isFinite(parsed)) return;
                          const startSec = Math.max(0, Math.min(totalDuration, parsed));
                          onPauseForEdit();
                          updateLayer(selectedLayer.id, (l) => ({
                            ...l,
                            startSec,
                            endSec: l.endSec > 0 ? Math.max(l.endSec, startSec + 0.1) : l.endSec,
                          }));
                        }}
                        className="w-[76px] px-1.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-100 focus:outline-none focus:border-[#f090bc]"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5 text-[10px] text-zinc-400">
                      Fin (s, 0 = fin vidéo)
                      <input
                        type="number"
                        min={0}
                        max={totalDuration}
                        step={0.1}
                        value={selectedLayer.endSec}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (!Number.isFinite(parsed)) return;
                          const endSec = Math.max(0, Math.min(totalDuration, parsed));
                          onPauseForEdit();
                          updateLayer(selectedLayer.id, (l) => ({
                            ...l,
                            endSec: endSec > 0 ? Math.max(endSec, l.startSec + 0.1) : 0,
                          }));
                        }}
                        className="w-[76px] px-1.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-100 focus:outline-none focus:border-[#f090bc]"
                      />
                    </label>
                    {selectedLayer.kind === 'video' && (
                      <>
                        <label className="flex flex-col gap-0.5 text-[10px] text-zinc-400">
                          Décalage source (s)
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            value={selectedLayer.videoOffsetSec ?? 0}
                            onChange={(e) => {
                              const parsed = parseFloat(e.target.value);
                              if (!Number.isFinite(parsed)) return;
                              const videoOffsetSec = Math.max(0, parsed);
                              updateLayer(selectedLayer.id, (l) => ({ ...l, videoOffsetSec }));
                            }}
                            className="w-[86px] px-1.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-100 focus:outline-none focus:border-[#f090bc]"
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 pb-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedLayer.loop !== false}
                            onChange={(e) => {
                              const loop = e.target.checked;
                              updateLayer(selectedLayer.id, (l) => ({ ...l, loop }));
                            }}
                            className="accent-[#f090bc]"
                          />
                          <span>Lecture en boucle</span>
                        </label>
                      </>
                    )}
                  </div>

                  {/* Propriétés animables */}
                  <div className="space-y-1.5">
                    {LAYER_PROP_DESCRIPTORS.map((desc) => {
                      const prop = desc.key as Motion3DProp;
                      const keys = selectedLayer.tracks?.[prop];
                      return (
                        <PropRow
                          key={prop}
                          descriptor={desc}
                          value={layerTransform[prop]}
                          animated={Boolean(keys && keys.length > 0)}
                          keyedAtTime={hasKeyframeAt(keys, time)}
                          onChange={(value) => setLayerProp(selectedLayer, prop, value)}
                          onToggleKeyframe={() => toggleLayerKeyframe(selectedLayer, prop)}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] text-zinc-500">Easing des nouvelles clés</span>
                    <select
                      value={newKeyEasing}
                      onChange={(e) => setNewKeyEasing(e.target.value as MotionKeyframeEasing)}
                      className="bg-white/5 border border-white/10 rounded-md text-[11px] text-zinc-200 px-2 py-1 focus:outline-none focus:border-[#f090bc]"
                    >
                      {EASING_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <KeyframeEditor
                    descriptors={LAYER_PROP_DESCRIPTORS}
                    labels={LAYER_PROP_LABELS}
                    tracks={selectedLayer.tracks}
                    onSetEasing={(prop, keyId, easing) => setLayerKeyEasing(selectedLayer.id, prop, keyId, easing)}
                    onDeleteKey={(prop, keyId) => deleteLayerKey(selectedLayer.id, prop, keyId)}
                    onSeek={onSeek}
                  />
                </>
              ) : (
                <p className="text-xs text-zinc-500">Sélectionnez un calque ou la caméra.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
