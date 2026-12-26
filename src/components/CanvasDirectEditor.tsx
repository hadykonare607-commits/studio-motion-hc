import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgePercent,
  Box,
  Circle,
  ClipboardPaste,
  Copy,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Maximize2,
  Minimize2,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Trash2,
  Type,
  Upload,
  Wallpaper,
  X,
} from 'lucide-react';
import { CanvaLayersPanel } from '@/src/components/CanvaLayersPanel';
import { Motion3DPanel } from '@/src/components/Motion3DPanel';
import { StudioCanvasPreview } from '@/src/components/StudioCanvasPreview';
import { DEFAULT_BACKGROUND_CONFIG, PRESET_BACKGROUNDS } from '@/src/data/sceneTemplates';
import {
  DirectTextHotspot,
  getEditableSceneHotspots,
} from '@/src/motion/renderOverlaysAndEffects';
import {
  BackgroundImageConfig,
  CanvasOverlayItem,
  ComputedSceneSlot,
  ElementTransform,
  OverlayAnimationId,
  OverlayShapeKind,
  StudioProject,
} from '@/src/types/studio';

interface CanvasDirectEditorProps {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  activeSlot: ComputedSceneSlot;
  time: number;
  showSubtitles: boolean;
  isPlaying: boolean;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
  onPauseForEdit: () => void;
  onSeek?: (timeSec: number) => void;
  onUnlockSound: () => void;
  onOpenSceneLibrary: () => void;
}

type DragMode =
  | {
      kind: 'move-overlay';
      id: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      kind: 'resize-overlay';
      id: string;
      corner: 'se' | 'nw' | 'ne' | 'sw';
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
    }
  | {
      kind: 'move-hotspot';
      id: string;
      startClientX: number;
      startClientY: number;
      origDx: number;
      origDy: number;
    }
  | {
      kind: 'resize-hotspot';
      id: string;
      startClientX: number;
      startClientY: number;
      origScale: number;
      origW: number;
      origH: number;
    };

const ANIMATION_OPTIONS: { id: OverlayAnimationId; label: string }[] = [
  { id: 'pop', label: 'Pop dynamique' },
  { id: 'float', label: 'Flottement doux' },
  { id: 'pulse', label: 'Pulsation' },
  { id: 'slide-up', label: 'Glissement haut' },
  { id: 'spin', label: 'Rotation continue' },
  { id: 'none', label: 'Fixe' },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function CanvasDirectEditor({
  project,
  slots,
  activeSlot,
  time,
  showSubtitles,
  isPlaying,
  onChange,
  onPauseForEdit,
  onSeek,
  onUnlockSound,
  onOpenSceneLibrary,
}: CanvasDirectEditorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [sceneEditMode, setSceneEditMode] = useState(true);
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [showMotion3DPanel, setShowMotion3DPanel] = useState(false);
  const [showBgPopover, setShowBgPopover] = useState(false);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [editingOverlayId, setEditingOverlayId] = useState<string | null>(null);

  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [editingHotspotId, setEditingHotspotId] = useState<string | null>(null);
  const [hotspotDraft, setHotspotDraft] = useState('');

  const [copiedOverlay, setCopiedOverlay] = useState<CanvasOverlayItem | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ vx: boolean; hy: boolean }>({
    vx: false,
    hy: false,
  });
  const dragRef = useRef<DragMode | null>(null);

  const overlays = project.overlays ?? [];
  const motion3DEnabled = Boolean(project.motionScene?.enabled);
  const motion3DLayerCount = project.motionScene?.layers.length ?? 0;
  const totalDuration = slots.length > 0 ? slots[slots.length - 1].end : 45;
  const visibleOverlays = useMemo(
    () => overlays.filter((o) => o.scope === 'all' || o.scope === activeSlot.uid),
    [overlays, activeSlot.uid]
  );

  const selectedOverlay = useMemo(
    () => overlays.find((o) => o.id === selectedOverlayId) ?? null,
    [overlays, selectedOverlayId]
  );

  const allSceneHotspots = useMemo(
    () => getEditableSceneHotspots(project, activeSlot, true),
    [project, activeSlot]
  );

  const hotspots = useMemo(
    () => (sceneEditMode ? allSceneHotspots.filter((h) => !h.hidden) : []),
    [sceneEditMode, allSceneHotspots]
  );

  const selectedHotspot = useMemo(
    () => allSceneHotspots.find((h) => h.id === selectedHotspotId) ?? null,
    [allSceneHotspots, selectedHotspotId]
  );

  // Close inline text editors when changing active scene
  useEffect(() => {
    setEditingHotspotId(null);
    setSelectedHotspotId(null);
    setEditingOverlayId(null);
  }, [activeSlot.uid]);

  const updateOverlay = useCallback(
    (id: string, patch: Partial<CanvasOverlayItem>) => {
      onChange((prev) => ({
        ...prev,
        overlays: (prev.overlays ?? []).map((o) => (o.id === id ? { ...o, ...patch } : o)),
      }));
    },
    [onChange]
  );

  const moveOverlayLayer = useCallback(
    (id: string, dir: 1 | -1) => {
      onChange((prev) => {
        const arr = [...(prev.overlays ?? [])];
        const idx = arr.findIndex((o) => o.id === id);
        if (idx < 0) return prev;
        const target = clampVal(idx + dir, 0, arr.length - 1);
        if (target === idx) return prev;
        const [item] = arr.splice(idx, 1);
        arr.splice(target, 0, item);
        return { ...prev, overlays: arr };
      });
    },
    [onChange]
  );

  const deleteOverlay = useCallback(
    (id: string) => {
      onChange((prev) => ({
        ...prev,
        overlays: (prev.overlays ?? []).filter((o) => o.id !== id),
      }));
      if (selectedOverlayId === id) setSelectedOverlayId(null);
      if (editingOverlayId === id) setEditingOverlayId(null);
    },
    [onChange, selectedOverlayId, editingOverlayId]
  );

  const updateHotspotTransform = useCallback(
    (elementId: string, updater: (prev: ElementTransform) => ElementTransform) => {
      const slotUid = activeSlot.uid;
      onChange((prev) => {
        const slotMap = prev.elementTransforms?.[slotUid] ?? {};
        const curr = slotMap[elementId] ?? { dx: 0, dy: 0, scale: 1 };
        const next = updater(curr);
        return {
          ...prev,
          elementTransforms: {
            ...(prev.elementTransforms ?? {}),
            [slotUid]: {
              ...slotMap,
              [elementId]: {
                dx: clampVal(next.dx, -0.48, 0.48),
                dy: clampVal(next.dy, -0.48, 0.48),
                scale: clampVal(next.scale, 0.35, 2.4),
                hidden: next.hidden ?? curr.hidden,
                opacity:
                  next.opacity !== undefined
                    ? clampVal(next.opacity, 0.05, 1)
                    : curr.opacity,
              },
            },
          },
        };
      });
    },
    [activeSlot.uid, onChange]
  );

  const hideHotspot = useCallback(
    (elementId: string) => {
      onPauseForEdit();
      updateHotspotTransform(elementId, (curr) => ({ ...curr, hidden: true }));
      if (selectedHotspotId === elementId) setSelectedHotspotId(null);
      if (editingHotspotId === elementId) setEditingHotspotId(null);
    },
    [onPauseForEdit, updateHotspotTransform, selectedHotspotId, editingHotspotId]
  );

  const restoreAllSceneLayers = useCallback(() => {
    const slotUid = activeSlot.uid;
    onChange((prev) => {
      const slotMap = prev.elementTransforms?.[slotUid];
      if (!slotMap) return prev;
      const nextMap: Record<string, ElementTransform> = {};
      Object.entries(slotMap).forEach(([k, v]) => {
        nextMap[k] = { ...v, hidden: false };
      });
      return {
        ...prev,
        elementTransforms: {
          ...(prev.elementTransforms ?? {}),
          [slotUid]: nextMap,
        },
      };
    });
  }, [activeSlot.uid, onChange]);

  const handleReplaceHotspotImageFile = useCallback(
    async (spot: DirectTextHotspot, file: File) => {
      if (!spot.applyImage) return;
      onPauseForEdit();
      const url = await readFileAsDataUrl(file);
      onChange((prev) => spot.applyImage!(prev, url));
    },
    [onPauseForEdit, onChange]
  );

  const handleReplaceOverlayImageFile = useCallback(
    async (overlayId: string, file: File) => {
      onPauseForEdit();
      const url = await readFileAsDataUrl(file);
      updateOverlay(overlayId, { imageUrl: url });
    },
    [onPauseForEdit, updateOverlay]
  );

  const resetHotspotTransform = useCallback(
    (elementId: string) => {
      const slotUid = activeSlot.uid;
      onChange((prev) => {
        const slotMap = { ...(prev.elementTransforms?.[slotUid] ?? {}) };
        delete slotMap[elementId];
        return {
          ...prev,
          elementTransforms: {
            ...(prev.elementTransforms ?? {}),
            [slotUid]: slotMap,
          },
        };
      });
    },
    [activeSlot.uid, onChange]
  );

  const addShapeOverlay = (kind: OverlayShapeKind, extraPatch?: Partial<CanvasOverlayItem>) => {
    onPauseForEdit();
    const id = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const defaults: Record<OverlayShapeKind, Partial<CanvasOverlayItem>> = {
      text: {
        width: 0.42,
        height: 0.12,
        fillColor: 'transparent',
        strokeWidth: 0,
        textColor: '#ffffff',
        text: 'Votre texte ici',
        fontSize: 34,
        animation: 'pop',
      },
      badge: {
        width: 0.24,
        height: 0.085,
        fillColor: project.accentColor,
        strokeColor: '#ffffff',
        strokeWidth: 0,
        textColor: '#0f0c0e',
        text: 'NOUVEAU',
        fontSize: 22,
        animation: 'pop',
      },
      image: {
        width: 0.34,
        height: 0.38,
        fillColor: 'transparent',
        strokeColor: project.accentColor,
        strokeWidth: 2,
        textColor: '#ffffff',
        text: '',
        fontSize: 20,
        borderRadius: 18,
        objectFit: 'cover',
        animation: 'pop',
      },
      pill: {
        width: 0.28,
        height: 0.09,
        fillColor: 'rgba(13,19,30,0.88)',
        strokeColor: project.accentColor,
        strokeWidth: 2,
        textColor: '#ffffff',
        text: 'Offre Spéciale',
        fontSize: 20,
        animation: 'float',
      },
      rect: {
        width: 0.28,
        height: 0.22,
        fillColor: `${project.accentColor}26`,
        strokeColor: project.accentColor,
        strokeWidth: 2,
        textColor: '#ffffff',
        text: '',
        fontSize: 22,
        animation: 'pop',
      },
      circle: {
        width: 0.16,
        height: 0.26,
        fillColor: `${project.accentColor}30`,
        strokeColor: project.accentColor,
        strokeWidth: 2.5,
        textColor: '#ffffff',
        text: '',
        fontSize: 22,
        animation: 'pulse',
      },
      arrow: {
        width: 0.18,
        height: 0.12,
        fillColor: project.accentColor,
        strokeColor: '#ffffff',
        strokeWidth: 0,
        textColor: '#ffffff',
        text: '',
        fontSize: 18,
        animation: 'float',
      },
      star: {
        width: 0.11,
        height: 0.19,
        fillColor: project.accentColor,
        strokeColor: '#ffffff',
        strokeWidth: 0,
        textColor: '#0f0c0e',
        text: '',
        fontSize: 18,
        animation: 'spin',
      },
      line: {
        width: 0.36,
        height: 0.04,
        fillColor: project.accentColor,
        strokeColor: project.accentColor,
        strokeWidth: 3,
        textColor: '#ffffff',
        text: '',
        fontSize: 18,
        animation: 'slide-up',
      },
    };

    const item: CanvasOverlayItem = {
      id,
      kind,
      scope: activeSlot.uid,
      x: 0.5,
      y: kind === 'text' ? 0.22 : 0.5,
      width: 0.25,
      height: 0.14,
      rotation: 0,
      fillColor: project.accentColor,
      strokeColor: '#ffffff',
      strokeWidth: 2,
      textColor: '#ffffff',
      text: '',
      fontSize: 24,
      opacity: 1,
      animation: 'pop',
      ...defaults[kind],
      ...extraPatch,
    };

    onChange((prev) => ({
      ...prev,
      overlays: [...(prev.overlays ?? []), item],
    }));
    setSelectedHotspotId(null);
    setSelectedOverlayId(id);
    if (kind === 'text' || kind === 'badge') {
      setEditingOverlayId(id);
    }
  };

  const handleImageOverlayUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    addShapeOverlay('image', { imageUrl: url });
    e.target.value = '';
  };

  const handleSceneBackgroundUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    applyAll: boolean
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setBackgroundUrl(url, applyAll);
    e.target.value = '';
  };

  const setBackgroundUrl = (url: string | null, applyAll: boolean) => {
    onPauseForEdit();
    onChange((prev) => {
      if (applyAll) {
        const base: BackgroundImageConfig = {
          ...DEFAULT_BACKGROUND_CONFIG,
          ...prev.globalBackground,
          imageUrl: url,
        };
        return { ...prev, globalBackground: base };
      }
      const existing = prev.sceneBackgrounds?.[activeSlot.uid];
      const nextSceneBg: BackgroundImageConfig = {
        ...DEFAULT_BACKGROUND_CONFIG,
        ...existing,
        imageUrl: url,
      };
      const nextMap = { ...(prev.sceneBackgrounds ?? {}) };
      if (!url) delete nextMap[activeSlot.uid];
      else nextMap[activeSlot.uid] = nextSceneBg;
      return { ...prev, sceneBackgrounds: nextMap };
    });
  };

  const activeSceneBg = project.sceneBackgrounds?.[activeSlot.uid];
  const hasAnyBg = Boolean(activeSceneBg?.imageUrl || project.globalBackground?.imageUrl);

  const pasteCopiedOverlay = () => {
    if (!copiedOverlay) return;
    onPauseForEdit();
    const id = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const next: CanvasOverlayItem = {
      ...copiedOverlay,
      id,
      scope: activeSlot.uid,
      x: Math.min(0.88, copiedOverlay.x + 0.04),
      y: Math.min(0.88, copiedOverlay.y + 0.04),
    };
    onChange((prev) => ({
      ...prev,
      overlays: [...(prev.overlays ?? []), next],
    }));
    setSelectedOverlayId(id);
    setSelectedHotspotId(null);
  };

  // Keyboard arrow pushing (Arrow keys + Shift for 4x step) on selected element
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!selectedOverlayId && !selectedHotspotId) return;

      const step = e.shiftKey ? 0.03 : 0.008;
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (selectedOverlayId) deleteOverlay(selectedOverlayId);
        else if (selectedHotspotId) hideHotspot(selectedHotspotId);
        return;
      } else {
        return;
      }

      e.preventDefault();
      if (selectedOverlayId && selectedOverlay) {
        updateOverlay(selectedOverlayId, {
          x: clampVal(selectedOverlay.x + dx, 0.03, 0.97),
          y: clampVal(selectedOverlay.y + dy, 0.03, 0.97),
        });
      } else if (selectedHotspotId) {
        updateHotspotTransform(selectedHotspotId, (curr) => ({
          ...curr,
          dx: curr.dx + dx,
          dy: curr.dy + dy,
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedOverlayId,
    selectedOverlay,
    selectedHotspotId,
    updateOverlay,
    updateHotspotTransform,
    deleteOverlay,
    hideHotspot,
  ]);

  // Unified pointer move & corner resize handler for BOTH overlays and built-in scene elements
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const dx = (e.clientX - drag.startClientX) / rect.width;
      const dy = (e.clientY - drag.startClientY) / rect.height;

      if (drag.kind === 'move-overlay') {
        let nx = clampVal(drag.origX + dx, 0.04, 0.96);
        let ny = clampVal(drag.origY + dy, 0.04, 0.96);
        const snapX = Math.abs(nx - 0.5) < 0.018;
        const snapY = Math.abs(ny - 0.5) < 0.018;
        if (snapX) nx = 0.5;
        if (snapY) ny = 0.5;
        setSnapGuides({ vx: snapX, hy: snapY });
        updateOverlay(drag.id, { x: nx, y: ny });
      } else if (drag.kind === 'resize-overlay') {
        const signX = drag.corner === 'nw' || drag.corner === 'sw' ? -1 : 1;
        const signY = drag.corner === 'nw' || drag.corner === 'ne' ? -1 : 1;
        const nw = clampVal(drag.origW + dx * signX * 2, 0.05, 0.96);
        const nh = clampVal(drag.origH + dy * signY * 2, 0.04, 0.92);
        updateOverlay(drag.id, { width: nw, height: nh });
      } else if (drag.kind === 'move-hotspot') {
        const ndx = drag.origDx + dx;
        const ndy = drag.origDy + dy;
        const snapX = Math.abs(ndx) < 0.016;
        const snapY = Math.abs(ndy) < 0.016;
        setSnapGuides({ vx: snapX, hy: snapY });
        updateHotspotTransform(drag.id, (curr) => ({
          ...curr,
          dx: snapX ? 0 : ndx,
          dy: snapY ? 0 : ndy,
        }));
      } else if (drag.kind === 'resize-hotspot') {
        const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        const scaleDelta = delta * 2.2;
        updateHotspotTransform(drag.id, (curr) => ({
          ...curr,
          scale: clampVal(drag.origScale + scaleDelta, 0.35, 2.4),
        }));
      }
    };

    const onPointerUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setSnapGuides({ vx: false, hy: false });
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [updateOverlay, updateHotspotTransform]);

  return (
    <div className="w-full max-w-[960px] flex flex-col items-center gap-2.5">
      {/* Floating Quick-Add Shapes, Images, Background & Direct Scene Manipulation Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#110e10] border border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => addShapeOverlay('text')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <Type className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Texte</span>
          </button>
          <button
            type="button"
            onClick={() => addShapeOverlay('badge')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <BadgePercent className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Badge</span>
          </button>
          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap">
            <ImagePlus className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageOverlayUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowBgPopover((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              hasAnyBg || showBgPopover
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/5 hover:bg-white/15 text-zinc-200'
            }`}
          >
            <Wallpaper className="w-3.5 h-3.5" />
            <span>Fond</span>
          </button>
          <button
            type="button"
            onClick={() => addShapeOverlay('rect')}
            title="Ajouter un rectangle"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => addShapeOverlay('circle')}
            title="Ajouter un cercle"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <Circle className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => addShapeOverlay('arrow')}
            title="Ajouter une flèche"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => addShapeOverlay('star')}
            title="Ajouter une étoile"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <Star className="w-3.5 h-3.5" />
          </button>
          {copiedOverlay && (
            <button
              type="button"
              onClick={pasteCopiedOverlay}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f090bc]/15 hover:bg-[#f090bc]/25 border border-[#f090bc]/40 text-[11px] font-semibold text-[#fbc7df] cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Coller</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !showMotion3DPanel;
              setShowMotion3DPanel(next);
              if (next) {
                setShowLayersPanel(false);
                onPauseForEdit();
              }
            }}
            title="Moteur Motion 3D : footage, plans 3D, caméra virtuelle et keyframes"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              showMotion3DPanel
                ? 'bg-[#f090bc] text-zinc-950'
                : motion3DEnabled
                  ? 'bg-[#f090bc]/20 hover:bg-[#f090bc]/30 border border-[#f090bc]/50 text-[#fbc7df]'
                  : 'bg-white/10 hover:bg-white/15 text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>
              Moteur 3D{motion3DLayerCount > 0 ? ` (${motion3DLayerCount})` : ''}
            </span>
            {motion3DEnabled && !showMotion3DPanel && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !showLayersPanel;
              setShowLayersPanel(next);
              if (next) {
                setShowMotion3DPanel(false);
                setSceneEditMode(true);
                onPauseForEdit();
              }
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              showLayersPanel
                ? 'bg-[#f090bc] text-zinc-950'
                : 'bg-white/10 hover:bg-white/15 text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Calques ({visibleOverlays.length + allSceneHotspots.length})</span>
          </button>

          <button
            type="button"
            onClick={onOpenSceneLibrary}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-[#fbc7df] cursor-pointer whitespace-nowrap"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>Templates scènes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !sceneEditMode;
              setSceneEditMode(next);
              if (next) onPauseForEdit();
              else {
                setSelectedHotspotId(null);
                setEditingHotspotId(null);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              sceneEditMode
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/10 hover:bg-white/15 text-zinc-200'
            }`}
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>{sceneEditMode ? 'Édition scène active' : 'Éditer sur scène'}</span>
          </button>
        </div>
      </div>

      {/* Quick Background Image Picker Bar */}
      {showBgPopover && (
        <div className="w-full p-3 rounded-xl bg-[#110e10] border border-emerald-500/35 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Wallpaper className="w-3.5 h-3.5 text-emerald-400" />
              Image de fond ({activeSceneBg?.imageUrl ? `Scène « ${activeSlot.title} »` : project.globalBackground?.imageUrl ? 'Toute la vidéo' : 'Aucun'})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-white cursor-pointer whitespace-nowrap">
                <input
                  type="color"
                  value={project.sceneBgColors?.[activeSlot.uid] ?? project.bgColor}
                  onChange={(e) => {
                    const col = e.target.value;
                    onChange((p) => ({
                      ...p,
                      sceneBgColors: { ...(p.sceneBgColors ?? {}), [activeSlot.uid]: col },
                    }));
                  }}
                  className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                />
                <span>Couleur scène</span>
              </label>
              {project.sceneBgColors?.[activeSlot.uid] && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => {
                      const next = { ...(p.sceneBgColors ?? {}) };
                      delete next[activeSlot.uid];
                      return { ...p, sceneBgColors: next };
                    })
                  }
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-zinc-300 cursor-pointer"
                >
                  Couleur d’origine
                </button>
              )}
              <label className="px-2.5 py-1 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-[11px] font-bold text-zinc-950 cursor-pointer whitespace-nowrap">
                Image cette scène
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSceneBackgroundUpload(e, false)}
                  className="hidden"
                />
              </label>
              <label className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap">
                Image toute la vidéo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSceneBackgroundUpload(e, true)}
                  className="hidden"
                />
              </label>
              {hasAnyBg && (
                <button
                  type="button"
                  onClick={() => {
                    setBackgroundUrl(null, false);
                    setBackgroundUrl(null, true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-[11px] font-semibold text-red-300 cursor-pointer"
                >
                  Retirer image
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowBgPopover(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => setBackgroundUrl(bg.imageUrl, true)}
                className={`group rounded-lg overflow-hidden border text-left cursor-pointer transition-colors ${
                  project.globalBackground?.imageUrl === bg.imageUrl
                    ? 'border-[#f090bc]'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <img src={bg.imageUrl} alt={bg.name} className="w-full h-9 object-cover block" />
                <div className="px-1.5 py-1 text-[10px] font-medium text-zinc-300 truncate bg-black/50">
                  {bg.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Canvas Stage + Optional Canva Layers Drawer */}
      <div className="w-full flex flex-col xl:flex-row items-center xl:items-start justify-center gap-3">
        <div
          ref={stageRef}
          className="relative flex items-center justify-center select-none"
          onClick={(e) => {
            onUnlockSound();
            if (e.target === e.currentTarget) {
              setSelectedOverlayId(null);
              setEditingOverlayId(null);
              setSelectedHotspotId(null);
              setEditingHotspotId(null);
            }
          }}
        >
          <StudioCanvasPreview
            project={project}
            slots={slots}
            time={time}
            showSubtitles={showSubtitles}
            isPlaying={isPlaying}
          />

          {/* Snap-to-center Guides while dragging */}
          {snapGuides.vx && (
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#f090bc]/85 z-20" />
          )}
          {snapGuides.hy && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#f090bc]/85 z-20" />
          )}

          {/* Interactive Overlay & Scene Transform Handles */}
          <div className="absolute inset-0 z-10 overflow-hidden rounded-xl pointer-events-none">
            {/* Layer A: Built-in / Custom Scene Elements (Drag, Resize, Push, Replace, Delete) */}
            {sceneEditMode &&
              hotspots.map((spot) => {
                const isSelected = selectedHotspotId === spot.id;
                const isEditing = editingHotspotId === spot.id;
                return (
                  <div
                    key={spot.id}
                    style={{
                      left: `${(spot.x - spot.w / 2) * 100}%`,
                      top: `${(spot.y - spot.h / 2) * 100}%`,
                      width: `${spot.w * 100}%`,
                      height: `${spot.h * 100}%`,
                    }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onPauseForEdit();
                      setSelectedOverlayId(null);
                      setSelectedHotspotId(spot.id);
                      dragRef.current = {
                        kind: 'move-hotspot',
                        id: spot.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        origDx: spot.transform.dx,
                        origDy: spot.transform.dy,
                      };
                    }}
                    onDoubleClick={(e) => {
                      if (!spot.canEditText) return;
                      e.stopPropagation();
                      onPauseForEdit();
                      setSelectedHotspotId(spot.id);
                      setEditingHotspotId(spot.id);
                      setHotspotDraft(spot.value);
                    }}
                    className={`pointer-events-auto absolute rounded-lg border transition-colors cursor-move flex items-start justify-start ${
                      isSelected || isEditing
                        ? 'border-[#f090bc] ring-1 ring-[#f090bc] bg-[#f090bc]/10 z-30'
                        : 'border-dashed border-[#f090bc]/40 hover:border-[#f090bc] hover:bg-[#f090bc]/5'
                    }`}
                  >
                    <span className="px-1.5 py-0.5 rounded-br bg-[#f090bc] text-[9px] font-bold text-zinc-950 leading-none pointer-events-none">
                      {spot.label}
                    </span>

                    {/* Quick On-Canvas Actions (Replace image + Delete layer) */}
                    {isSelected && !isEditing && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute -top-7 right-0 flex items-center gap-1 bg-[#0f0c0e]/95 border border-white/15 rounded-md px-1.5 py-0.5 shadow-lg z-40"
                      >
                        {spot.canReplaceImage && spot.applyImage && (
                          <label
                            title="Remplacer cette image"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#fbc7df] hover:text-white cursor-pointer whitespace-nowrap px-1"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Remplacer</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                if (f) void handleReplaceHotspotImageFile(spot, f);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          onClick={() => hideHotspot(spot.id)}
                          title="Supprimer ce calque de la scène"
                          className="p-0.5 text-zinc-300 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Corner Resize Handles for Scene Elements */}
                    {isSelected && !isEditing && (
                      <>
                        <div
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            onPauseForEdit();
                            dragRef.current = {
                              kind: 'resize-hotspot',
                              id: spot.id,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              origScale: spot.transform.scale,
                              origW: spot.w,
                              origH: spot.h,
                            };
                          }}
                          title="Glisser pour agrandir ou réduire"
                          className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 rounded-full bg-[#f090bc] border-2 border-[#0f0c0e] cursor-nwse-resize z-30"
                        />
                        <div
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            onPauseForEdit();
                            dragRef.current = {
                              kind: 'resize-hotspot',
                              id: spot.id,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              origScale: spot.transform.scale,
                              origW: spot.w,
                              origH: spot.h,
                            };
                          }}
                          title="Glisser pour agrandir ou réduire"
                          className="absolute -left-1.5 -top-1.5 w-3 h-3 rounded-full bg-[#f090bc] border-2 border-[#0f0c0e] cursor-nwse-resize z-30"
                        />
                      </>
                    )}

                  {isEditing && spot.canEditText && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute inset-x-1 bottom-1 top-5 flex items-center gap-1 z-40"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={hotspotDraft}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHotspotDraft(val);
                          onChange((prev) => spot.applyValue(prev, val));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            setEditingHotspotId(null);
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded-md bg-[#0f0c0e]/95 border border-[#f090bc] text-xs font-semibold text-white shadow-xl focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingHotspotId(null)}
                        className="p-1.5 rounded-md bg-[#f090bc] text-zinc-950 cursor-pointer shrink-0"
                        title="Valider"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

          {/* Layer B: User-Added Images, Text, Badges & Shapes */}
          {visibleOverlays.map((ov) => {
            const isSelected = ov.id === selectedOverlayId;
            const isEditingText = ov.id === editingOverlayId;
            return (
              <div
                key={ov.id}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onPauseForEdit();
                  setSelectedHotspotId(null);
                  setSelectedOverlayId(ov.id);
                  dragRef.current = {
                    kind: 'move-overlay',
                    id: ov.id,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    origX: ov.x,
                    origY: ov.y,
                  };
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onPauseForEdit();
                  setSelectedOverlayId(ov.id);
                  if (ov.kind !== 'image') setEditingOverlayId(ov.id);
                }}
                style={{
                  left: `${(ov.x - ov.width / 2) * 100}%`,
                  top: `${(ov.y - ov.height / 2) * 100}%`,
                  width: `${ov.width * 100}%`,
                  height: `${ov.height * 100}%`,
                }}
                className={`pointer-events-auto absolute cursor-move rounded-lg transition-shadow ${
                  isSelected
                    ? 'ring-2 ring-[#f090bc] bg-[#f090bc]/5 z-30'
                    : 'hover:ring-1 hover:ring-white/40 z-20'
                }`}
              >
                {isSelected && (
                  <>
                    {/* Top-right Quick Actions */}
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute -top-8 right-0 flex items-center gap-1 bg-[#0f0c0e]/95 border border-white/15 rounded-md px-1 py-0.5 shadow-lg z-40"
                    >
                      <button
                        type="button"
                        onClick={() => setCopiedOverlay({ ...ov })}
                        title="Copier cet élément"
                        className="p-1 text-zinc-300 hover:text-[#f090bc] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOverlay(ov.id)}
                        title="Supprimer"
                        className="p-1 text-zinc-300 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {/* 4 Corner Resize Handles */}
                    {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                      const posClass =
                        corner === 'nw'
                          ? '-left-1.5 -top-1.5 cursor-nwse-resize'
                          : corner === 'ne'
                          ? '-right-1.5 -top-1.5 cursor-nesw-resize'
                          : corner === 'sw'
                          ? '-left-1.5 -bottom-1.5 cursor-nesw-resize'
                          : '-right-1.5 -bottom-1.5 cursor-nwse-resize';
                      return (
                        <div
                          key={corner}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            onPauseForEdit();
                            dragRef.current = {
                              kind: 'resize-overlay',
                              id: ov.id,
                              corner,
                              startClientX: e.clientX,
                              startClientY: e.clientY,
                              origX: ov.x,
                              origY: ov.y,
                              origW: ov.width,
                              origH: ov.height,
                            };
                          }}
                          title="Glisser pour agrandir ou réduire"
                          className={`absolute ${posClass} w-3.5 h-3.5 rounded-full bg-[#f090bc] border-2 border-[#0f0c0e] z-40`}
                        />
                      );
                    })}
                  </>
                )}

                {isEditingText && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute inset-0 flex items-center justify-center p-1 z-40"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={ov.text}
                      onChange={(e) => updateOverlay(ov.id, { text: e.target.value })}
                      onBlur={() => setEditingOverlayId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === 'Escape') setEditingOverlayId(null);
                      }}
                      placeholder="Texte…"
                      className="w-full px-2 py-1 rounded-md bg-black/90 border border-[#f090bc] text-center text-xs font-bold text-white focus:outline-none"
                    />
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </div>

        {/* Canva-Style Layers Drawer */}
        {showLayersPanel && (
          <CanvaLayersPanel
            activeSlot={activeSlot}
            visibleOverlays={visibleOverlays}
            allHotspots={allSceneHotspots}
            selectedOverlayId={selectedOverlayId}
            selectedHotspotId={selectedHotspotId}
            onSelectOverlay={(id) => {
              onPauseForEdit();
              setSelectedHotspotId(null);
              setSelectedOverlayId(id);
            }}
            onSelectHotspot={(id) => {
              onPauseForEdit();
              setSceneEditMode(true);
              setSelectedOverlayId(null);
              setSelectedHotspotId(id);
            }}
            onMoveOverlayLayer={moveOverlayLayer}
            onDuplicateOverlay={(ov) => {
              onPauseForEdit();
              const id = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
              onChange((prev) => ({
                ...prev,
                overlays: [
                  ...(prev.overlays ?? []),
                  {
                    ...ov,
                    id,
                    scope: activeSlot.uid,
                    x: Math.min(0.88, ov.x + 0.04),
                    y: Math.min(0.88, ov.y + 0.04),
                  },
                ],
              }));
              setSelectedOverlayId(id);
              setSelectedHotspotId(null);
            }}
            onDeleteOverlay={deleteOverlay}
            onReplaceOverlayImage={(id, file) => void handleReplaceOverlayImageFile(id, file)}
            onUpdateOverlay={updateOverlay}
            onUpdateHotspotTransform={updateHotspotTransform}
            onResetHotspotTransform={resetHotspotTransform}
            onReplaceHotspotImage={(spot, file) => void handleReplaceHotspotImageFile(spot, file)}
            onRestoreAllSceneLayers={restoreAllSceneLayers}
            onClose={() => setShowLayersPanel(false)}
          />
        )}
      </div>

      {/* Moteur Motion 3D : footage, plans 3D, caméra et keyframes */}
      {showMotion3DPanel && (
        <Motion3DPanel
          project={project}
          time={time}
          totalDuration={totalDuration}
          onChange={onChange}
          onPauseForEdit={onPauseForEdit}
          onSeek={onSeek}
          onClose={() => setShowMotion3DPanel(false)}
        />
      )}

      {/* Bottom Inspector Strip: Built-in Scene Element Selected (Move / Enlarge / Replace / Opacity / Delete) */}
      {sceneEditMode && selectedHotspot && !selectedHotspot.hidden && (
        <div className="w-full px-3.5 py-2.5 rounded-xl bg-[#110e10] border border-[#f090bc]/45 flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-[#fbc7df] font-semibold whitespace-nowrap">
            <Layers className="w-3.5 h-3.5" />
            <span>{selectedHotspot.label}</span>
          </div>

          {selectedHotspot.canEditText && (
            <input
              type="text"
              value={selectedHotspot.value}
              onChange={(e) => {
                const v = e.target.value;
                onChange((prev) => selectedHotspot.applyValue(prev, v));
              }}
              placeholder="Modifier le texte…"
              className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
            />
          )}

          {/* Directional Push Buttons */}
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({ ...c, dx: c.dx - 0.015 }))
              }
              title="Pousser à gauche"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({ ...c, dy: c.dy - 0.015 }))
              }
              title="Pousser en haut"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({ ...c, dy: c.dy + 0.015 }))
              }
              title="Pousser en bas"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({ ...c, dx: c.dx + 0.015 }))
              }
              title="Pousser à droite"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Enlarge / Shrink Scale */}
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg px-2 py-1 text-[11px] tabular-nums">
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({
                  ...c,
                  scale: c.scale - 0.08,
                }))
              }
              title="Réduire"
              className="p-0.5 hover:text-[#f090bc] cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-zinc-200 w-10 text-center">
              {Math.round(selectedHotspot.transform.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({
                  ...c,
                  scale: c.scale + 0.08,
                }))
              }
              title="Agrandir"
              className="p-0.5 hover:text-[#f090bc] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {selectedHotspot.canReplaceImage && selectedHotspot.applyImage && (
            <div className="flex items-center gap-1.5">
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-[11px] font-bold text-zinc-950 cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>Remplacer l’image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleReplaceHotspotImageFile(selectedHotspot, f);
                  }}
                  className="hidden"
                />
              </label>
              {selectedHotspot.imageUrl && (
                <button
                  type="button"
                  onClick={() => onChange((prev) => selectedHotspot.applyImage!(prev, null))}
                  className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-zinc-200 cursor-pointer whitespace-nowrap"
                  title="Retirer cette image"
                >
                  Retirer image
                </button>
              )}
            </div>
          )}

          {/* Opacity Slider */}
          <div className="flex items-center gap-1.5 bg-white/5 rounded-lg px-2 py-1 text-[11px] text-zinc-300 tabular-nums">
            <span>Opacité</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={selectedHotspot.transform.opacity ?? 1}
              onChange={(e) =>
                updateHotspotTransform(selectedHotspot.id, (c) => ({
                  ...c,
                  opacity: parseFloat(e.target.value),
                }))
              }
              className="w-14 accent-[#f090bc] cursor-pointer"
            />
            <span className="font-mono w-8 text-right">
              {Math.round((selectedHotspot.transform.opacity ?? 1) * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => resetHotspotTransform(selectedHotspot.id)}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
            title="Remettre à la position et taille d'origine"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Recentrer</span>
          </button>

          <button
            type="button"
            onClick={() => hideHotspot(selectedHotspot.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-[11px] font-semibold text-red-300 cursor-pointer whitespace-nowrap"
            title="Supprimer ce calque de la scène"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer</span>
          </button>
        </div>
      )}

      {/* Bottom Inspector Strip: Overlay / Image / Shape Selected */}
      {selectedOverlay && (
        <div className="w-full px-3.5 py-2.5 rounded-xl bg-[#110e10] border border-[#f090bc]/40 flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-[#fbc7df] font-semibold whitespace-nowrap">
            {selectedOverlay.kind === 'image' ? (
              <ImageIcon className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{selectedOverlay.kind === 'image' ? 'Image' : 'Forme / Texte'}</span>
          </div>

          <input
            type="text"
            value={selectedOverlay.text}
            onChange={(e) => updateOverlay(selectedOverlay.id, { text: e.target.value })}
            placeholder={
              selectedOverlay.kind === 'image' ? 'Légende optionnelle…' : 'Texte sur la forme…'
            }
            className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
          />

          {/* Quick Nudge Arrows + Size +/- */}
          <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-1">
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, { x: clampVal(selectedOverlay.x - 0.015, 0.03, 0.97) })
              }
              title="Pousser gauche"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, { y: clampVal(selectedOverlay.y - 0.015, 0.03, 0.97) })
              }
              title="Pousser haut"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, { y: clampVal(selectedOverlay.y + 0.015, 0.03, 0.97) })
              }
              title="Pousser bas"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, { x: clampVal(selectedOverlay.x + 0.015, 0.03, 0.97) })
              }
              title="Pousser droite"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, {
                  width: clampVal(selectedOverlay.width * 1.12, 0.05, 0.96),
                  height: clampVal(selectedOverlay.height * 1.12, 0.04, 0.92),
                })
              }
              title="Agrandir"
              className="p-1 rounded hover:bg-white/15 text-[#f090bc] cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateOverlay(selectedOverlay.id, {
                  width: clampVal(selectedOverlay.width * 0.88, 0.05, 0.96),
                  height: clampVal(selectedOverlay.height * 0.88, 0.04, 0.92),
                })
              }
              title="Réduire"
              className="p-1 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
            >
              <Minimize2 className="w-3 h-3" />
            </button>
          </div>

          {selectedOverlay.kind === 'image' ? (
            <>
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-[11px] font-bold text-zinc-950 cursor-pointer whitespace-nowrap">
                <Upload className="w-3 h-3" />
                <span>Remplacer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleReplaceOverlayImageFile(selectedOverlay.id, f);
                  }}
                  className="hidden"
                />
              </label>
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 tabular-nums">
                <span>Opacité</span>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={selectedOverlay.opacity ?? 1}
                  onChange={(e) =>
                    updateOverlay(selectedOverlay.id, {
                      opacity: parseFloat(e.target.value),
                    })
                  }
                  className="w-14 accent-[#f090bc] cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 tabular-nums">
                <span>Arrondi</span>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={2}
                  value={selectedOverlay.borderRadius ?? 18}
                  onChange={(e) =>
                    updateOverlay(selectedOverlay.id, {
                      borderRadius: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-14 accent-[#f090bc] cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateOverlay(selectedOverlay.id, {
                    objectFit: selectedOverlay.objectFit === 'contain' ? 'cover' : 'contain',
                  })
                }
                className="px-2 py-1 rounded-lg bg-white/10 text-[11px] text-zinc-200 cursor-pointer whitespace-nowrap"
              >
                {selectedOverlay.objectFit === 'contain' ? 'Entier' : 'Remplir'}
              </button>
            </>
          ) : (
            <>
              <label className="flex items-center gap-1 text-[11px] text-zinc-300">
                <span>Fond</span>
                <input
                  type="color"
                  value={
                    selectedOverlay.fillColor.startsWith('#')
                      ? selectedOverlay.fillColor
                      : project.accentColor
                  }
                  onChange={(e) =>
                    updateOverlay(selectedOverlay.id, { fillColor: e.target.value })
                  }
                  className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center gap-1 text-[11px] text-zinc-300">
                <span>Texte</span>
                <input
                  type="color"
                  value={selectedOverlay.textColor}
                  onChange={(e) =>
                    updateOverlay(selectedOverlay.id, { textColor: e.target.value })
                  }
                  className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>
            </>
          )}

          <select
            value={selectedOverlay.animation}
            onChange={(e) =>
              updateOverlay(selectedOverlay.id, {
                animation: e.target.value as OverlayAnimationId,
              })
            }
            className="px-2 py-1.5 rounded-lg bg-[#191518] border border-white/10 text-[11px] text-white"
          >
            {ANIMATION_OPTIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              updateOverlay(selectedOverlay.id, {
                scope: selectedOverlay.scope === 'all' ? activeSlot.uid : 'all',
              })
            }
            className={`px-2 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer whitespace-nowrap ${
              selectedOverlay.scope === 'all'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-white/10 text-zinc-200'
            }`}
          >
            {selectedOverlay.scope === 'all' ? 'Toutes scènes' : 'Cette scène'}
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => moveOverlayLayer(selectedOverlay.id, 1)}
              title="Mettre au premier plan"
              className="px-1.5 py-1 rounded bg-white/5 hover:bg-white/15 text-[10px] text-zinc-300 cursor-pointer"
            >
              Avant
            </button>
            <button
              type="button"
              onClick={() => moveOverlayLayer(selectedOverlay.id, -1)}
              title="Envoyer à l’arrière"
              className="px-1.5 py-1 rounded bg-white/5 hover:bg-white/15 text-[10px] text-zinc-300 cursor-pointer"
            >
              Arrière
            </button>
          </div>

          <button
            type="button"
            onClick={() => deleteOverlay(selectedOverlay.id)}
            className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
            title="Supprimer l’élément"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
