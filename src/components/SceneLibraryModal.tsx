import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, LayoutTemplate, Plus, Search, X } from 'lucide-react';
import {
  SCENE_TEMPLATE_CATALOG,
  SceneTemplateCategory,
  SceneTemplateEntry,
} from '@/src/data/sceneTemplates';
import {
  renderCanvasOverlays,
  renderCustomSceneFrame,
} from '@/src/motion/renderOverlaysAndEffects';
import {
  CanvasOverlayItem,
  ComputedSceneSlot,
  ExtraSceneItem,
  StudioProject,
} from '@/src/types/studio';

interface SceneLibraryModalProps {
  isOpen: boolean;
  project: StudioProject;
  onClose: () => void;
  onCopyTemplate: (scene: ExtraSceneItem, overlays: CanvasOverlayItem[]) => void;
  onInsertTemplate: (scene: ExtraSceneItem, overlays: CanvasOverlayItem[]) => void;
}

const CATEGORIES: SceneTemplateCategory[] = [
  'Toutes',
  'Accroche',
  'Preuve & Chiffres',
  'Comparatif',
  'Offre & Tarif',
  'Avis & Confiance',
  'Conclusion',
];

function instantiateTemplate(entry: SceneTemplateEntry): {
  scene: ExtraSceneItem;
  overlays: CanvasOverlayItem[];
} {
  const uid = `extra:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const scene: ExtraSceneItem = {
    ...structuredClone(entry.scene),
    uid,
  };
  const overlays: CanvasOverlayItem[] = (entry.starterOverlays ?? []).map((ov, idx) => ({
    ...ov,
    id: `ov-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    scope: uid,
  }));
  return { scene, overlays };
}

function TemplateMiniCanvas({
  entry,
  project,
}: {
  entry: SceneTemplateEntry;
  project: StudioProject;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previewUid = `preview:${entry.id}`;
    const extra: ExtraSceneItem = {
      ...entry.scene,
      uid: previewUid,
    };
    const slot: ComputedSceneSlot = {
      uid: previewUid,
      key: 'extra',
      extraScene: extra,
      index: '01',
      title: extra.title,
      start: 0,
      end: 5,
      caption: '',
    };
    const previewOverlays: CanvasOverlayItem[] = (entry.starterOverlays ?? []).map((o, idx) => ({
      ...o,
      id: `pv-${idx}`,
      scope: previewUid,
    }));
    const previewProject: StudioProject = {
      ...project,
      overlays: previewOverlays,
    };

    renderCustomSceneFrame(
      ctx,
      640,
      360,
      2.2,
      previewProject,
      slot,
      extra,
      { logoImg: null, teamImgs: [null, null] },
      false
    );
    renderCanvasOverlays(ctx, 640, 360, 2.2, previewProject, slot);
  }, [entry, project]);

  return (
    <canvas
      ref={ref}
      width={640}
      height={360}
      className="w-full aspect-video rounded-lg border border-white/10 bg-[#070607] block"
    />
  );
}

export function SceneLibraryModal({
  isOpen,
  project,
  onClose,
  onCopyTemplate,
  onInsertTemplate,
}: SceneLibraryModalProps) {
  const [category, setCategory] = useState<SceneTemplateCategory>('Toutes');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCENE_TEMPLATE_CATALOG.filter((item) => {
      if (category !== 'Toutes' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.scene.headline.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1120px] max-h-[88vh] rounded-2xl bg-[#0f0c0e] border border-white/15 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#f090bc]/15 border border-[#f090bc]/40 flex items-center justify-center">
              <LayoutTemplate className="w-4 h-4 text-[#f090bc]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Espace Templates de Scènes ({SCENE_TEMPLATE_CATALOG.length})
              </h2>
              <p className="text-xs text-zinc-400">
                Scènes adaptées aux couleurs de « {project.companyName} ». Copiez pour coller partout ou ajoutez directement.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filters & Search */}
        <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0a0809]">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#f090bc] text-zinc-950'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une scène…"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#f090bc]"
            />
          </div>
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((entry) => {
            const justCopied = copiedId === entry.id;
            return (
              <div
                key={entry.id}
                className="rounded-xl bg-[#141013] border border-white/10 hover:border-[#f090bc]/45 transition-colors p-3 flex flex-col gap-3"
              >
                <TemplateMiniCanvas entry={entry} project={project} />

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-semibold text-[#f090bc] uppercase">
                      {entry.category}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {entry.badgeText}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{entry.name}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{entry.tagline}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const { scene, overlays } = instantiateTemplate(entry);
                      onCopyTemplate(scene, overlays);
                      setCopiedId(entry.id);
                      setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2200);
                    }}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      justCopied
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200'
                    }`}
                  >
                    {justCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{justCopied ? 'Copiée !' : 'Copier'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const { scene, overlays } = instantiateTemplate(entry);
                      onInsertTemplate(scene, overlays);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter &amp; éditer</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-sm text-zinc-400">
              Aucun modèle ne correspond à « {query} ».
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
