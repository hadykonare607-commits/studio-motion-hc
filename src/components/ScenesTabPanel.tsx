import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  LayoutTemplate,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  cloneSceneAsExtra,
  createCustomScene,
  getNormalizedSequence,
} from '@/src/data/presets';
import { getTemplateInterfaceSpec } from '@/src/data/templateInterfaces';
import { resolveEditorialFilm } from '@/src/motion/cabinetHcEditorial';
import {
  BuiltinSceneKey,
  CanvasOverlayItem,
  ComputedSceneSlot,
  ExtraSceneItem,
  PillarItem,
  SceneVisibility,
  StudioProject,
} from '@/src/types/studio';

export interface CopiedSceneBundle {
  scene: ExtraSceneItem;
  overlays: CanvasOverlayItem[];
}

interface ScenesTabPanelProps {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  copiedBundle: CopiedSceneBundle | null;
  onCopyBundle: (bundle: CopiedSceneBundle) => void;
  onOpenSceneLibrary: () => void;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
  onJumpToScene: (startSec: number) => void;
}

// Scene titles & fields are resolved dynamically from getTemplateInterfaceSpec(project.styleId)

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getDefaultItemsForLayout(layout: ExtraSceneItem['layout'], existing?: PillarItem[]): PillarItem[] {
  if (layout === 'before-after') {
    return [
      existing?.[0] ?? { title: 'AVANT', subtitle: 'Processus lent et perte de temps' },
      existing?.[1] ?? { title: 'APRÈS', subtitle: 'Résultats rapides et mesurables' },
    ];
  }
  if (layout === 'steps-3' || layout === 'pricing-spotlight') {
    return [
      existing?.[0] ?? { title: 'Étape 1 · Diagnostic', subtitle: 'Analyse rapide en 24h' },
      existing?.[1] ?? { title: 'Étape 2 · Déploiement', subtitle: 'Mise en place clé en main' },
      existing?.[2] ?? { title: 'Étape 3 · Résultats', subtitle: 'Suivi & croissance continue' },
    ];
  }
  return existing ?? [];
}

export function ScenesTabPanel({
  project,
  slots,
  copiedBundle,
  onCopyBundle,
  onOpenSceneLibrary,
  onChange,
  onJumpToScene,
}: ScenesTabPanelProps) {
  const templateSpec = getTemplateInterfaceSpec(project.styleId);
  const sequence = getNormalizedSequence(project);
  const extraMap = new Map((project.extraScenes ?? []).map((e) => [e.uid, e]));

  // Film éditorial « Cabinet HC · Éditorial Ivoire » : les actes méthode, offres et outils
  // sont stockés dans project.filmLight (valeurs par défaut résolues ici pour l’édition).
  const isEditorialLight = project.styleId === 'cabinet-hc-light';
  const editorial = isEditorialLight ? resolveEditorialFilm(project) : null;
  const lightInput = 'w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white';
  const updateFilmLight = (patch: Partial<NonNullable<StudioProject['filmLight']>>) => {
    onChange((prev) => ({ ...prev, filmLight: { ...(prev.filmLight ?? {}), ...patch } }));
  };
  const updateEditorialStep = (idx: number, field: 'title' | 'caption', value: string) => {
    if (!editorial) return;
    updateFilmLight({
      steps: editorial.steps.map((s, i) => (i === idx ? { ...s, [field]: value } : { ...s })),
    });
  };
  const updateEditorialOffer = (idx: number, field: 'title' | 'subtitle', value: string) => {
    if (!editorial) return;
    updateFilmLight({
      offers: editorial.offers.map((o, i) => (i === idx ? { ...o, [field]: value } : { ...o })),
    });
  };
  const updateEditorialTool = (idx: number, field: 'name' | 'caption', value: string) => {
    if (!editorial) return;
    updateFilmLight({
      tools: editorial.tools.map((t, i) => (i === idx ? { ...t, [field]: value } : { ...t })),
    });
  };

  const findStartByUid = (uid: string): number => {
    return slots.find((s) => s.uid === uid)?.start ?? 0;
  };

  const toggleBuiltin = (key: keyof SceneVisibility) => {
    onChange((prev) => ({
      ...prev,
      visibleScenes: {
        ...prev.visibleScenes,
        [key]: !prev.visibleScenes[key],
      },
    }));
  };

  const updateExtraScene = (uid: string, patch: Partial<ExtraSceneItem>) => {
    onChange((prev) => ({
      ...prev,
      extraScenes: (prev.extraScenes ?? []).map((e) =>
        e.uid === uid ? { ...e, ...patch } : e
      ),
    }));
  };

  const moveScene = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sequence.length) return;
    const nextSeq = [...sequence];
    const [moved] = nextSeq.splice(index, 1);
    nextSeq.splice(target, 0, moved);
    onChange((prev) => ({ ...prev, sceneSequence: nextSeq }));
  };

  const insertExtraAfter = (
    afterUid: string | null,
    item: ExtraSceneItem,
    attachedOverlays: CanvasOverlayItem[] = []
  ) => {
    onChange((prev) => {
      const seq = getNormalizedSequence(prev);
      const nextSeq = [...seq];
      if (afterUid) {
        const idx = nextSeq.indexOf(afterUid);
        if (idx >= 0) nextSeq.splice(idx + 1, 0, item.uid);
        else nextSeq.push(item.uid);
      } else {
        const ctaIdx = nextSeq.indexOf('builtin:cta');
        if (ctaIdx >= 0) nextSeq.splice(ctaIdx, 0, item.uid);
        else nextSeq.push(item.uid);
      }
      return {
        ...prev,
        extraScenes: [...(prev.extraScenes ?? []), item],
        sceneSequence: nextSeq,
        overlays:
          attachedOverlays.length > 0
            ? [...(prev.overlays ?? []), ...attachedOverlays]
            : prev.overlays,
      };
    });
  };

  const handleAddBlankScene = () => {
    const count = (project.extraScenes?.length ?? 0) + 1;
    const next = createCustomScene(count);
    insertExtraAfter(null, next);
  };

  const handleCopyUid = (uid: string) => {
    const cloned = cloneSceneAsExtra(project, uid);
    const scopedOverlays = (project.overlays ?? [])
      .filter((ov) => ov.scope === uid)
      .map((ov) => ({ ...ov }));
    onCopyBundle({ scene: cloned, overlays: scopedOverlays });
  };

  const handlePasteAfter = (afterUid: string | null) => {
    if (!copiedBundle) return;
    const freshUid = `extra:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const freshClone: ExtraSceneItem = {
      ...structuredClone(copiedBundle.scene),
      uid: freshUid,
    };
    const freshOverlays: CanvasOverlayItem[] = copiedBundle.overlays.map((ov, idx) => ({
      ...ov,
      id: `ov-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      scope: freshUid,
    }));
    insertExtraAfter(afterUid, freshClone, freshOverlays);
  };

  const handleDuplicateDirect = (uid: string) => {
    const cloned = cloneSceneAsExtra(project, uid);
    const clonedOverlays = (project.overlays ?? [])
      .filter((ov) => ov.scope === uid)
      .map((ov, idx) => ({
        ...ov,
        id: `ov-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        scope: cloned.uid,
      }));
    insertExtraAfter(uid, cloned, clonedOverlays);
  };

  const handleDeleteExtra = (uid: string) => {
    onChange((prev) => {
      const nextBgs = { ...(prev.sceneBackgrounds ?? {}) };
      delete nextBgs[uid];
      const nextTransforms = { ...(prev.elementTransforms ?? {}) };
      delete nextTransforms[uid];
      return {
        ...prev,
        extraScenes: (prev.extraScenes ?? []).filter((e) => e.uid !== uid),
        sceneSequence: getNormalizedSequence(prev).filter((id) => id !== uid),
        overlays: (prev.overlays ?? []).filter((ov) => ov.scope !== uid),
        sceneBackgrounds: nextBgs,
        elementTransforms: nextTransforms,
      };
    });
  };

  const handleTeamPhotoUpload = async (
    idx: 0 | 1,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    onChange((prev) => {
      const nextTeam = [...prev.team] as StudioProject['team'];
      nextTeam[idx] = { ...nextTeam[idx], photoUrl: url };
      return { ...prev, team: nextTeam };
    });
  };

  const renderHeaderControls = (
    uid: string,
    index: number,
    title: string,
    isVisible: boolean,
    onToggleVisible: () => void,
    isExtra: boolean
  ) => (
    <div className="flex flex-wrap items-center justify-between gap-1.5">
      <span className="text-xs font-bold text-white truncate">
        {String(index + 1).padStart(2, '0')}. {title}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onJumpToScene(findStartByUid(uid) + 0.15)}
          className="px-2 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] text-zinc-200 cursor-pointer"
        >
          Voir
        </button>
        <button
          type="button"
          onClick={() => moveScene(index, -1)}
          disabled={index === 0}
          title="Monter la scène"
          className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => moveScene(index, 1)}
          disabled={index === sequence.length - 1}
          title="Descendre la scène"
          className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleCopyUid(uid)}
          title="Copier cette scène"
          className="p-1 rounded text-zinc-400 hover:text-[#f090bc] cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
        {copiedBundle && (
          <button
            type="button"
            onClick={() => handlePasteAfter(uid)}
            title="Coller la scène copiée après celle-ci"
            className="p-1 rounded text-[#fbc7df] hover:bg-[#f090bc]/20 cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => handleDuplicateDirect(uid)}
          title="Dupliquer cette scène"
          className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[10px] font-mono text-zinc-300 cursor-pointer"
        >
          +1
        </button>
        <button
          type="button"
          onClick={onToggleVisible}
          className="p-1 rounded text-zinc-400 hover:text-white cursor-pointer"
          title="Afficher / Masquer cette scène"
        >
          {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        {isExtra && (
          <button
            type="button"
            onClick={() => handleDeleteExtra(uid)}
            className="p-1 rounded text-zinc-400 hover:text-red-400 cursor-pointer"
            title="Supprimer cette scène"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top Action Bar: Scene Templates Gallery + Blank Scene + Paste */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onOpenSceneLibrary}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LayoutTemplate className="w-4 h-4" />
          <span>Espace Templates de Scènes (Copier / Coller)</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddBlankScene}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Nouvelle scène vierge</span>
          </button>

          {copiedBundle && (
            <button
              type="button"
              onClick={() => handlePasteAfter(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-[#f090bc]/45 text-xs font-semibold text-[#fbc7df] cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Coller scène</span>
            </button>
          )}
        </div>
      </div>

      {copiedBundle && (
        <div className="px-3 py-2 rounded-lg bg-[#f090bc]/10 border border-[#f090bc]/30 text-[11px] text-[#fbc7df] flex items-center justify-between gap-2">
          <span className="truncate">En mémoire : {copiedBundle.scene.title}</span>
          <span className="text-zinc-400 shrink-0">Cliquez Coller</span>
        </div>
      )}

      {/* Ordered Scene List (Dedicated Interface for active template) */}
      {sequence.map((uid, index) => {
        if (uid.startsWith('builtin:')) {
          const key = uid.replace('builtin:', '') as BuiltinSceneKey;
          const visible = project.visibleScenes[key];
          const sceneMeta = templateSpec.scenes[key];
          const f = sceneMeta.fields;
          return (
            <div
              key={uid}
              className={`p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5 ${
                !visible ? 'opacity-55' : ''
              }`}
            >
              {renderHeaderControls(
                uid,
                index,
                sceneMeta.title,
                visible,
                () => toggleBuiltin(key),
                false
              )}
              <p className="text-[11px] text-zinc-400 leading-snug">{sceneMeta.hint}</p>

              {key === 'hook' && isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.hookHeadline?.label ?? 'Titre 1 — romain'}
                    </span>
                    <input
                      type="text"
                      value={project.hookHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, hookHeadline: e.target.value }))}
                      placeholder={f.hookHeadline?.placeholder}
                      className={lightInput}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.hookSubline?.label ?? 'Titre 2 — italique'}
                    </span>
                    <input
                      type="text"
                      value={project.tensionHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, tensionHeadline: e.target.value }))}
                      placeholder={f.hookSubline?.placeholder}
                      className={`${lightInput} italic`}
                    />
                  </div>
                </>
              )}

              {key === 'hook' && !isEditorialLight && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="block text-[10px] text-zinc-400 mb-1">
                        {f.hookTag?.label ?? 'Badge'}
                      </span>
                      <input
                        type="text"
                        value={project.hookTag}
                        onChange={(e) => onChange((p) => ({ ...p, hookTag: e.target.value }))}
                        placeholder={f.hookTag?.placeholder}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-400 mb-1">
                        {f.hookClock?.label ?? 'Horloge'}
                      </span>
                      <input
                        type="text"
                        value={project.hookClock}
                        onChange={(e) => onChange((p) => ({ ...p, hookClock: e.target.value }))}
                        placeholder={f.hookClock?.placeholder}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.hookHeadline?.label ?? 'Titre principal'}
                    </span>
                    <textarea
                      rows={2}
                      value={project.hookHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, hookHeadline: e.target.value }))}
                      placeholder={f.hookHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white resize-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.hookSubline?.label ?? 'Sous-titre'}
                    </span>
                    <input
                      type="text"
                      value={project.hookSubline}
                      onChange={(e) => onChange((p) => ({ ...p, hookSubline: e.target.value }))}
                      placeholder={f.hookSubline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                </>
              )}

              {key === 'tension' && isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.tensionHeadline?.label ?? 'Titre italique (partagé avec l’acte 1)'}
                    </span>
                    <input
                      type="text"
                      value={project.tensionHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, tensionHeadline: e.target.value }))}
                      placeholder={f.tensionHeadline?.placeholder}
                      className={`${lightInput} italic`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.tensionVerdict?.label ?? 'Verdict'}
                    </span>
                    <textarea
                      rows={2}
                      value={project.tensionVerdict}
                      onChange={(e) => onChange((p) => ({ ...p, tensionVerdict: e.target.value }))}
                      placeholder={f.tensionVerdict?.placeholder}
                      className={`${lightInput} resize-none`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      En-tête persistant (actes tension → outils)
                    </span>
                    <input
                      type="text"
                      value={editorial?.headerTag ?? ''}
                      onChange={(e) => updateFilmLight({ headerTag: e.target.value })}
                      placeholder="CABINET HC · Conseil & Data"
                      className={`${lightInput} font-mono`}
                    />
                  </div>
                </>
              )}

              {key === 'tension' && !isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.tensionHeadline?.label ?? 'Titre problème'}
                    </span>
                    <input
                      type="text"
                      value={project.tensionHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, tensionHeadline: e.target.value }))}
                      placeholder={f.tensionHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.tensionQuoteBad?.label ?? 'Ce qui bloque'}
                    </span>
                    <input
                      type="text"
                      value={project.tensionQuoteBad}
                      onChange={(e) => onChange((p) => ({ ...p, tensionQuoteBad: e.target.value }))}
                      placeholder={f.tensionQuoteBad?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.tensionVerdict?.label ?? 'Constat choc'}
                    </span>
                    <input
                      type="text"
                      value={project.tensionVerdict}
                      onChange={(e) => onChange((p) => ({ ...p, tensionVerdict: e.target.value }))}
                      placeholder={f.tensionVerdict?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-red-300"
                    />
                  </div>
                </>
              )}

              {key === 'solution' && isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionKicker?.label ?? 'Label or (mono)'}
                    </span>
                    <input
                      type="text"
                      value={project.solutionKicker}
                      onChange={(e) => onChange((p) => ({ ...p, solutionKicker: e.target.value }))}
                      placeholder={f.solutionKicker?.placeholder}
                      className={`${lightInput} font-mono`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionHeadline?.label ?? 'Promesse centrale'}
                    </span>
                    <textarea
                      rows={2}
                      value={project.slogan}
                      onChange={(e) => onChange((p) => ({ ...p, slogan: e.target.value }))}
                      placeholder={f.solutionHeadline?.placeholder}
                      className={`${lightInput} resize-none`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionSubline?.label ?? 'Mention libre (optionnel)'}
                    </span>
                    <input
                      type="text"
                      value={project.solutionSubline}
                      onChange={(e) => onChange((p) => ({ ...p, solutionSubline: e.target.value }))}
                      placeholder={f.solutionSubline?.placeholder}
                      className={lightInput}
                    />
                  </div>
                </>
              )}

              {key === 'solution' && !isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionKicker?.label ?? 'Surtitre'}
                    </span>
                    <input
                      type="text"
                      value={project.solutionKicker}
                      onChange={(e) => onChange((p) => ({ ...p, solutionKicker: e.target.value }))}
                      placeholder={f.solutionKicker?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-[#f090bc]"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionHeadline?.label ?? 'Titre solution'}
                    </span>
                    <textarea
                      rows={2}
                      value={project.solutionHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, solutionHeadline: e.target.value }))}
                      placeholder={f.solutionHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white resize-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.solutionSubline?.label ?? 'Sous-titre'}
                    </span>
                    <input
                      type="text"
                      value={project.solutionSubline}
                      onChange={(e) => onChange((p) => ({ ...p, solutionSubline: e.target.value }))}
                      placeholder={f.solutionSubline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                </>
              )}

              {key === 'metrics' && isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.metricsHeadline?.label ?? 'Surtitre optionnel'}
                    </span>
                    <input
                      type="text"
                      value={project.metricsHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, metricsHeadline: e.target.value }))}
                      placeholder={f.metricsHeadline?.placeholder}
                      className={lightInput}
                    />
                  </div>
                  {editorial?.steps.map((step, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => updateEditorialStep(idx, 'title', e.target.value)}
                        placeholder={`Temps ${idx + 1}`}
                        className="col-span-5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={step.caption}
                        onChange={(e) => updateEditorialStep(idx, 'caption', e.target.value)}
                        placeholder="Légende"
                        className="col-span-7 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-200"
                      />
                    </div>
                  ))}
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      Phrase de clôture (« Romain. Italique. »)
                    </span>
                    <input
                      type="text"
                      value={editorial?.closingLine ?? ''}
                      onChange={(e) => updateFilmLight({ closingLine: e.target.value })}
                      placeholder="Des décisions claires. Un plan exécutable."
                      className={lightInput}
                    />
                  </div>
                </>
              )}

              {key === 'metrics' && !isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.contactWebsite?.label ?? 'URL barre de recherche'}
                    </span>
                    <input
                      type="text"
                      value={project.contactWebsite}
                      onChange={(e) => onChange((p) => ({ ...p, contactWebsite: e.target.value }))}
                      placeholder={f.contactWebsite?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-[#fbc7df]"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.metricsHeadline?.label ?? 'Titre'}
                    </span>
                    <input
                      type="text"
                      value={project.metricsHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, metricsHeadline: e.target.value }))}
                      placeholder={f.metricsHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                  {project.metrics.map((m, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={m.value}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.metrics] as StudioProject['metrics'];
                            next[idx] = { ...next[idx], value: e.target.value };
                            return { ...p, metrics: next };
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono font-bold text-[#f090bc]"
                      />
                      <input
                        type="text"
                        value={m.label}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.metrics] as StudioProject['metrics'];
                            next[idx] = { ...next[idx], label: e.target.value };
                            return { ...p, metrics: next };
                          })
                        }
                        className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                      />
                    </div>
                  ))}
                </>
              )}

              {key === 'pillars' && isEditorialLight && (
                <>
                  {editorial?.offers.map((offer, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={offer.title}
                        onChange={(e) => updateEditorialOffer(idx, 'title', e.target.value)}
                        placeholder={`Offre ${idx + 1}`}
                        className="col-span-5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={offer.subtitle}
                        onChange={(e) => updateEditorialOffer(idx, 'subtitle', e.target.value)}
                        placeholder="pour …"
                        className="col-span-7 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs italic text-zinc-200"
                      />
                    </div>
                  ))}
                </>
              )}

              {key === 'pillars' && !isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.pillarsHeadline?.label ?? 'Titre'}
                    </span>
                    <input
                      type="text"
                      value={project.pillarsHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, pillarsHeadline: e.target.value }))}
                      placeholder={f.pillarsHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                  {project.pillars.map((pl, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={pl.title}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.pillars] as StudioProject['pillars'];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, pillars: next };
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={pl.subtitle}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.pillars] as StudioProject['pillars'];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            return { ...p, pillars: next };
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                      />
                    </div>
                  ))}
                </>
              )}

              {key === 'team' && isEditorialLight && (
                <div className="space-y-2.5">
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.teamHeadline?.label ?? 'Titre de l’acte'}
                    </span>
                    <input
                      type="text"
                      value={project.teamHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, teamHeadline: e.target.value }))}
                      placeholder={f.teamHeadline?.placeholder}
                      className={lightInput}
                    />
                  </div>
                  {editorial?.tools.map((tool, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={tool.name}
                        onChange={(e) => updateEditorialTool(idx, 'name', e.target.value)}
                        placeholder={`Outil ${idx + 1}`}
                        className="col-span-6 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={tool.caption}
                        onChange={(e) => updateEditorialTool(idx, 'caption', e.target.value)}
                        placeholder="Légende dorée"
                        className="col-span-6 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-200"
                      />
                    </div>
                  ))}
                </div>
              )}

              {key === 'team' && !isEditorialLight && (
                <div className="space-y-2.5">
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.teamHeadline?.label ?? 'Titre de la scène'}
                    </span>
                    <input
                      type="text"
                      value={project.teamHeadline}
                      onChange={(e) => onChange((p) => ({ ...p, teamHeadline: e.target.value }))}
                      placeholder={f.teamHeadline?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                  {([0, 1] as const).map((idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-black/30 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={project.team[idx].name}
                          onChange={(e) =>
                            onChange((p) => {
                              const next = [...p.team] as StudioProject['team'];
                              next[idx] = { ...next[idx], name: e.target.value };
                              return { ...p, team: next };
                            })
                          }
                          className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-xs font-semibold text-white"
                        />
                        {project.styleId !== 'cabinet-hc' &&
                          project.styleId !== 'renaitre-association' && (
                          <label className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] text-zinc-200 cursor-pointer whitespace-nowrap">
                            Photo
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleTeamPhotoUpload(idx, e)}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                      <input
                        type="text"
                        value={project.team[idx].role}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.team] as StudioProject['team'];
                            next[idx] = { ...next[idx], role: e.target.value };
                            return { ...p, team: next };
                          })
                        }
                        className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-xs text-zinc-300"
                      />
                      <input
                        type="text"
                        value={project.team[idx].quote}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.team] as StudioProject['team'];
                            next[idx] = { ...next[idx], quote: e.target.value };
                            return { ...p, team: next };
                          })
                        }
                        className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-xs text-zinc-400"
                      />
                    </div>
                  ))}
                </div>
              )}

              {key === 'cta' && isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.slogan?.label ?? 'Promesse sur la carte ivoire'}
                    </span>
                    <input
                      type="text"
                      value={project.slogan}
                      onChange={(e) => onChange((p) => ({ ...p, slogan: e.target.value }))}
                      placeholder={f.slogan?.placeholder}
                      className={lightInput}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.ctaButtonText?.label ?? 'Invitation (italique or)'}
                    </span>
                    <input
                      type="text"
                      value={project.ctaButtonText}
                      onChange={(e) => onChange((p) => ({ ...p, ctaButtonText: e.target.value }))}
                      placeholder={f.ctaButtonText?.placeholder}
                      className={`${lightInput} italic`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="block text-[10px] text-zinc-400 mb-1">Ville (carte ivoire)</span>
                      <input
                        type="text"
                        value={editorial?.city ?? ''}
                        onChange={(e) => updateFilmLight({ city: e.target.value })}
                        placeholder="DAKAR, SÉNÉGAL"
                        className={lightInput}
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-400 mb-1">Signature finale (« GROUPE HC »)</span>
                      <input
                        type="text"
                        value={editorial?.endTag ?? ''}
                        onChange={(e) => updateFilmLight({ endTag: e.target.value })}
                        placeholder="GROUPE HC"
                        className={`${lightInput} font-mono`}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      Signature italique or (carte sombre)
                    </span>
                    <input
                      type="text"
                      value={editorial?.endTagline ?? ''}
                      onChange={(e) => updateFilmLight({ endTagline: e.target.value })}
                      placeholder="Du diagnostic à l’influence."
                      className={`${lightInput} italic`}
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.contactPhone?.label ?? 'Téléphones'}
                    </span>
                    <input
                      type="text"
                      value={project.contactPhone}
                      onChange={(e) => onChange((p) => ({ ...p, contactPhone: e.target.value }))}
                      placeholder={f.contactPhone?.placeholder}
                      className={`${lightInput} font-mono`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={project.contactEmail}
                      onChange={(e) => onChange((p) => ({ ...p, contactEmail: e.target.value }))}
                      placeholder={f.contactEmail?.placeholder ?? 'Email'}
                      className={lightInput}
                    />
                    <input
                      type="text"
                      value={project.contactWebsite}
                      onChange={(e) => onChange((p) => ({ ...p, contactWebsite: e.target.value }))}
                      placeholder={f.contactWebsite?.placeholder ?? 'Site web (optionnel)'}
                      className={lightInput}
                    />
                  </div>
                </>
              )}

              {key === 'cta' && !isEditorialLight && (
                <>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.slogan?.label ?? 'Slogan final'}
                    </span>
                    <input
                      type="text"
                      value={project.slogan}
                      onChange={(e) => onChange((p) => ({ ...p, slogan: e.target.value }))}
                      placeholder={f.slogan?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.ctaButtonText?.label ?? 'Texte du bouton'}
                    </span>
                    <input
                      type="text"
                      value={project.ctaButtonText}
                      onChange={(e) => onChange((p) => ({ ...p, ctaButtonText: e.target.value }))}
                      placeholder={f.ctaButtonText?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-zinc-400 mb-1">
                      {f.contactPhone?.label ?? 'Téléphone / @handle'}
                    </span>
                    <input
                      type="text"
                      value={project.contactPhone}
                      onChange={(e) => onChange((p) => ({ ...p, contactPhone: e.target.value }))}
                      placeholder={f.contactPhone?.placeholder}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={project.contactEmail}
                      onChange={(e) => onChange((p) => ({ ...p, contactEmail: e.target.value }))}
                      placeholder={f.contactEmail?.placeholder ?? 'Email'}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                    <input
                      type="text"
                      value={project.contactWebsite}
                      onChange={(e) => onChange((p) => ({ ...p, contactWebsite: e.target.value }))}
                      placeholder={f.contactWebsite?.placeholder ?? 'Site / Ville'}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                </>
              )}
            </div>
          );
        }

        // Extra / Custom / Template / Copied Scene Card
        const extra = extraMap.get(uid);
        if (!extra) return null;

        const currentItems = getDefaultItemsForLayout(extra.layout, extra.items);

        return (
          <div
            key={uid}
            className={`p-3.5 rounded-xl bg-[#171316] border border-[#f090bc]/30 space-y-2.5 ${
              !extra.visible ? 'opacity-55' : ''
            }`}
          >
            {renderHeaderControls(
              uid,
              index,
              extra.title,
              extra.visible,
              () => updateExtraScene(uid, { visible: !extra.visible }),
              true
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={extra.title}
                onChange={(e) => updateExtraScene(uid, { title: e.target.value })}
                placeholder="Nom de la scène"
                className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-white"
              />
              {extra.sourceKind === 'custom' ? (
                <select
                  value={extra.layout}
                  onChange={(e) => {
                    const nextLayout = e.target.value as ExtraSceneItem['layout'];
                    updateExtraScene(uid, {
                      layout: nextLayout,
                      items: getDefaultItemsForLayout(nextLayout, extra.items),
                    });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0f0c0e] border border-white/10 text-xs text-white"
                >
                  <option value="centered">Centré éditorial</option>
                  <option value="split-card">Carte verre + logo</option>
                  <option value="kpi-focus">Chiffre géant KPI</option>
                  <option value="before-after">Comparatif Avant / Après</option>
                  <option value="steps-3">Méthode en 3 étapes</option>
                  <option value="testimonial">Témoignage 5★</option>
                  <option value="pricing-spotlight">Offre &amp; Tarif vedette</option>
                </select>
              ) : (
                <span className="px-2.5 py-1.5 rounded-lg bg-white/5 text-[11px] font-mono text-[#f090bc] flex items-center">
                  Copie ({extra.sourceKind})
                </span>
              )}
            </div>

            {extra.sourceKind === 'custom' ? (
              <>
                <input
                  type="text"
                  value={extra.kicker}
                  onChange={(e) => updateExtraScene(uid, { kicker: e.target.value })}
                  placeholder="Badge ou chiffre clé"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-[#f090bc]"
                />
                <textarea
                  rows={2}
                  value={extra.headline}
                  onChange={(e) => updateExtraScene(uid, { headline: e.target.value })}
                  placeholder="Titre principal / Citation"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white resize-none"
                />
                <input
                  type="text"
                  value={extra.subline}
                  onChange={(e) => updateExtraScene(uid, { subline: e.target.value })}
                  placeholder="Sous-titre"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                />

                {extra.layout === 'testimonial' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={extra.authorName ?? ''}
                      onChange={(e) => updateExtraScene(uid, { authorName: e.target.value })}
                      placeholder="Nom du client"
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={extra.authorRole ?? ''}
                      onChange={(e) => updateExtraScene(uid, { authorRole: e.target.value })}
                      placeholder="Fonction / Entreprise"
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                )}

                {extra.layout === 'pricing-spotlight' && (
                  <input
                    type="text"
                    value={extra.priceTag ?? ''}
                    onChange={(e) => updateExtraScene(uid, { priceTag: e.target.value })}
                    placeholder="Tarif / Badge prix (ex: DÈS 190€ / MOIS)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono font-bold text-[#fbc7df]"
                  />
                )}

                {(extra.layout === 'before-after' ||
                  extra.layout === 'steps-3' ||
                  extra.layout === 'pricing-spotlight') && (
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <span className="block text-[10px] font-mono text-zinc-400">
                      {extra.layout === 'before-after'
                        ? 'Cartes Avant / Après :'
                        : extra.layout === 'steps-3'
                        ? 'Les 3 étapes :'
                        : 'Points inclus dans l’offre :'}
                    </span>
                    {currentItems.map((it, itemIdx) => (
                      <div key={itemIdx} className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={it.title}
                          onChange={(e) => {
                            const nextItems = [...currentItems];
                            nextItems[itemIdx] = { ...nextItems[itemIdx], title: e.target.value };
                            updateExtraScene(uid, { items: nextItems });
                          }}
                          placeholder={`Titre ${itemIdx + 1}`}
                          className={`px-2 py-1 rounded bg-white/5 border border-white/10 text-xs text-white ${
                            extra.layout === 'pricing-spotlight' ? 'col-span-2' : ''
                          }`}
                        />
                        {extra.layout !== 'pricing-spotlight' && (
                          <input
                            type="text"
                            value={it.subtitle}
                            onChange={(e) => {
                              const nextItems = [...currentItems];
                              nextItems[itemIdx] = { ...nextItems[itemIdx], subtitle: e.target.value };
                              updateExtraScene(uid, { items: nextItems });
                            }}
                            placeholder="Détail"
                            className="px-2 py-1 rounded bg-white/5 border border-white/10 text-xs text-zinc-300"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <input
                  type="text"
                  value={extra.ctaText}
                  onChange={(e) => updateExtraScene(uid, { ctaText: e.target.value })}
                  placeholder="Bouton optionnel (laisser vide si aucun)"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300"
                />
              </>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={
                    extra.sourceKind === 'hook'
                      ? extra.patch?.hookHeadline ?? project.hookHeadline
                      : extra.sourceKind === 'tension'
                      ? extra.patch?.tensionHeadline ?? project.tensionHeadline
                      : extra.sourceKind === 'solution'
                      ? extra.patch?.solutionHeadline ?? project.solutionHeadline
                      : extra.sourceKind === 'metrics'
                      ? extra.patch?.metricsHeadline ?? project.metricsHeadline
                      : extra.sourceKind === 'pillars'
                      ? extra.patch?.pillarsHeadline ?? project.pillarsHeadline
                      : extra.sourceKind === 'team'
                      ? extra.patch?.teamHeadline ?? project.teamHeadline
                      : extra.patch?.ctaHeadline ?? project.ctaHeadline
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const k = extra.sourceKind;
                    const fieldMap: Record<BuiltinSceneKey, keyof StudioProject> = {
                      hook: 'hookHeadline',
                      tension: 'tensionHeadline',
                      solution: 'solutionHeadline',
                      metrics: 'metricsHeadline',
                      pillars: 'pillarsHeadline',
                      team: 'teamHeadline',
                      cta: 'ctaHeadline',
                    };
                    if (k !== 'custom') {
                      updateExtraScene(uid, {
                        headline: val,
                        patch: { ...extra.patch, [fieldMap[k]]: val },
                      });
                    }
                  }}
                  placeholder="Titre de cette scène copiée"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
                />
                <p className="text-[11px] text-zinc-400">
                  Astuce : cliquez directement sur les éléments sur l’écran pour les déplacer, agrandir ou modifier.
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
