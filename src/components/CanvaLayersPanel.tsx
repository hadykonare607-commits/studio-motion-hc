import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Shapes,
  Smartphone,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { DirectTextHotspot } from '@/src/motion/renderOverlaysAndEffects';
import {
  CanvasOverlayItem,
  ComputedSceneSlot,
  ElementTransform,
} from '@/src/types/studio';

interface CanvaLayersPanelProps {
  activeSlot: ComputedSceneSlot;
  visibleOverlays: CanvasOverlayItem[];
  allHotspots: DirectTextHotspot[];
  selectedOverlayId: string | null;
  selectedHotspotId: string | null;
  onSelectOverlay: (id: string) => void;
  onSelectHotspot: (id: string) => void;
  onMoveOverlayLayer: (id: string, dir: 1 | -1) => void;
  onDuplicateOverlay: (ov: CanvasOverlayItem) => void;
  onDeleteOverlay: (id: string) => void;
  onReplaceOverlayImage: (id: string, file: File) => void;
  onUpdateOverlay: (id: string, patch: Partial<CanvasOverlayItem>) => void;
  onUpdateHotspotTransform: (
    elementId: string,
    updater: (prev: ElementTransform) => ElementTransform
  ) => void;
  onResetHotspotTransform: (elementId: string) => void;
  onReplaceHotspotImage: (spot: DirectTextHotspot, file: File) => void;
  onRestoreAllSceneLayers: () => void;
  onClose: () => void;
}

function getKindLabel(kindTag: DirectTextHotspot['kindTag']): string {
  switch (kindTag) {
    case 'image':
      return 'Image';
    case 'mockup':
      return 'Écran 3D';
    case 'shape':
      return 'Forme';
    case 'text':
    default:
      return 'Texte';
  }
}

function HotspotIcon({ kindTag }: { kindTag: DirectTextHotspot['kindTag'] }) {
  if (kindTag === 'image') return <ImageIcon className="w-3.5 h-3.5 text-sky-300" />;
  if (kindTag === 'mockup') return <Smartphone className="w-3.5 h-3.5 text-violet-300" />;
  if (kindTag === 'shape') return <Shapes className="w-3.5 h-3.5 text-[#fbc7df]" />;
  return <Type className="w-3.5 h-3.5 text-zinc-300" />;
}

export function CanvaLayersPanel({
  activeSlot,
  visibleOverlays,
  allHotspots,
  selectedOverlayId,
  selectedHotspotId,
  onSelectOverlay,
  onSelectHotspot,
  onMoveOverlayLayer,
  onDuplicateOverlay,
  onDeleteOverlay,
  onReplaceOverlayImage,
  onUpdateOverlay,
  onUpdateHotspotTransform,
  onResetHotspotTransform,
  onReplaceHotspotImage,
  onRestoreAllSceneLayers,
  onClose,
}: CanvaLayersPanelProps) {
  const hiddenCount = allHotspots.filter((h) => h.hidden).length;
  // Show highest Z-index overlays first (top-to-bottom like Canva)
  const overlaysTopDown = [...visibleOverlays].reverse();

  return (
    <div className="w-full xl:w-[310px] shrink-0 rounded-xl bg-[#110e10] border border-white/10 flex flex-col max-h-[540px] overflow-hidden">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-[#f090bc] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">
              Calques · {activeSlot.title}
            </div>
            <div className="text-[10px] text-zinc-400">
              Remplacer, masquer, réordonner ou supprimer
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Fermer le panneau calques"
          className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Section 1: User-Added Overlays */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Éléments ajoutés ({overlaysTopDown.length})
            </span>
          </div>

          {overlaysTopDown.length === 0 ? (
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-dashed border-white/10 text-[11px] text-zinc-500">
              Aucun élément ajouté sur cette scène. Utilisez Texte, Badge, Image ou Formes ci-dessus.
            </div>
          ) : (
            <div className="space-y-1.5">
              {overlaysTopDown.map((ov, idx) => {
                const isSelected = ov.id === selectedOverlayId;
                const label =
                  ov.text.trim() ||
                  (ov.kind === 'image'
                    ? 'Image importée'
                    : ov.kind === 'circle'
                    ? 'Cercle'
                    : ov.kind === 'rect'
                    ? 'Rectangle'
                    : ov.kind === 'arrow'
                    ? 'Flèche'
                    : ov.kind === 'star'
                    ? 'Étoile'
                    : 'Élément');

                return (
                  <div
                    key={ov.id}
                    className={`rounded-lg border p-2 transition-colors ${
                      isSelected
                        ? 'bg-[#201a1e] border-[#f090bc]/60'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectOverlay(ov.id)}
                        className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        {ov.kind === 'image' && ov.imageUrl ? (
                          <img
                            src={ov.imageUrl}
                            alt=""
                            className="w-8 h-8 rounded object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <div
                            className="w-8 h-8 rounded flex items-center justify-center border border-white/15 shrink-0"
                            style={{
                              backgroundColor:
                                ov.fillColor && ov.fillColor !== 'transparent'
                                  ? ov.fillColor
                                  : '#231c21',
                            }}
                          >
                            <Type className="w-3.5 h-3.5 text-white" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-white truncate">{label}</div>
                          <div className="text-[10px] text-zinc-400">
                            {ov.scope === 'all' ? 'Toutes scènes' : 'Cette scène'} ·{' '}
                            {Math.round((ov.opacity ?? 1) * 100)}%
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {ov.kind === 'image' && (
                          <label
                            title="Remplacer cette image"
                            className="p-1.5 rounded bg-white/10 hover:bg-[#f090bc] text-zinc-200 hover:text-zinc-950 cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                if (f) onReplaceOverlayImage(ov.id, f);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          onClick={() => onMoveOverlayLayer(ov.id, 1)}
                          disabled={idx === 0}
                          title="Monter d’un plan"
                          className="p-1 rounded hover:bg-white/15 disabled:opacity-30 text-zinc-300 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveOverlayLayer(ov.id, -1)}
                          disabled={idx === overlaysTopDown.length - 1}
                          title="Descendre d’un plan"
                          className="p-1 rounded hover:bg-white/15 disabled:opacity-30 text-zinc-300 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateOverlay(ov)}
                          title="Dupliquer"
                          className="p-1 rounded hover:bg-white/15 text-zinc-300 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOverlay(ov.id)}
                          title="Supprimer"
                          className="p-1 rounded hover:bg-red-500/25 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-2 text-[10px] text-zinc-400 tabular-nums">
                        <span className="shrink-0">Opacité</span>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={ov.opacity ?? 1}
                          onChange={(e) =>
                            onUpdateOverlay(ov.id, { opacity: parseFloat(e.target.value) })
                          }
                          className="flex-1 accent-[#f090bc] cursor-pointer"
                        />
                        <span className="w-8 text-right font-mono text-zinc-200">
                          {Math.round((ov.opacity ?? 1) * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Built-in Template Layers */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Calques du modèle ({allHotspots.length})
            </span>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onRestoreAllSceneLayers}
                className="text-[10px] font-semibold text-[#f090bc] hover:underline cursor-pointer whitespace-nowrap"
              >
                Tout réafficher ({hiddenCount})
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {allHotspots.map((spot) => {
              const isSelected = spot.id === selectedHotspotId;
              const opacityVal = spot.transform.opacity ?? 1;

              return (
                <div
                  key={spot.id}
                  className={`rounded-lg border p-2 transition-colors ${
                    spot.hidden
                      ? 'bg-white/[0.015] border-white/5 opacity-60'
                      : isSelected
                      ? 'bg-[#201a1e] border-[#f090bc]/60'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (spot.hidden) {
                          onUpdateHotspotTransform(spot.id, (c) => ({ ...c, hidden: false }));
                        }
                        onSelectHotspot(spot.id);
                      }}
                      className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                    >
                      {spot.imageUrl ? (
                        <img
                          src={spot.imageUrl}
                          alt=""
                          className="w-8 h-8 rounded object-cover border border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <HotspotIcon kindTag={spot.kindTag} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs font-semibold truncate ${
                            spot.hidden ? 'line-through text-zinc-400' : 'text-white'
                          }`}
                        >
                          {spot.label}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">
                          {getKindLabel(spot.kindTag)}
                          {spot.value && spot.canEditText ? ` · ${spot.value}` : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {spot.canReplaceImage && spot.applyImage && (
                        <label
                          title="Remplacer cette image"
                          className="inline-flex items-center gap-1 px-1.5 py-1 rounded bg-white/10 hover:bg-[#f090bc] text-[10px] font-semibold text-zinc-200 hover:text-zinc-950 cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Remplacer</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) onReplaceHotspotImage(spot, f);
                            }}
                            className="hidden"
                          />
                        </label>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateHotspotTransform(spot.id, (c) => ({
                            ...c,
                            hidden: !c.hidden,
                          }))
                        }
                        title={spot.hidden ? 'Afficher ce calque' : 'Masquer ce calque'}
                        className="p-1 rounded hover:bg-white/15 text-zinc-300 cursor-pointer"
                      >
                        {spot.hidden ? (
                          <EyeOff className="w-3.5 h-3.5 text-zinc-500" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {spot.hidden ? (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateHotspotTransform(spot.id, (c) => ({ ...c, hidden: false }))
                          }
                          title="Restaurer ce calque"
                          className="p-1 rounded hover:bg-emerald-500/20 text-emerald-400 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateHotspotTransform(spot.id, (c) => ({ ...c, hidden: true }))
                          }
                          title="Supprimer ce calque de la scène"
                          className="p-1 rounded hover:bg-red-500/25 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isSelected && !spot.hidden && (
                    <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-2 text-[10px] text-zinc-400 tabular-nums">
                      <span className="shrink-0">Opacité</span>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={opacityVal}
                        onChange={(e) =>
                          onUpdateHotspotTransform(spot.id, (c) => ({
                            ...c,
                            opacity: parseFloat(e.target.value),
                          }))
                        }
                        className="flex-1 accent-[#f090bc] cursor-pointer"
                      />
                      <span className="w-8 text-right font-mono text-zinc-200">
                        {Math.round(opacityVal * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onResetHotspotTransform(spot.id)}
                        title="Réinitialiser position et taille"
                        className="p-1 rounded bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
