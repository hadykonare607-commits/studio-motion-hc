import { Image as ImageIcon, Layers, Sparkles, Trash2, Upload, Wand2 } from 'lucide-react';
import { DEFAULT_VIDEO_EFFECTS } from '@/src/data/presets';
import { DEFAULT_BACKGROUND_CONFIG, PRESET_BACKGROUNDS } from '@/src/data/sceneTemplates';
import {
  BackgroundImageConfig,
  ColorFilterId,
  StudioProject,
  VideoEffectsConfig,
} from '@/src/types/studio';

interface EffectsTabPanelProps {
  project: StudioProject;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
}

const EFFECT_TOGGLES: {
  key: keyof Omit<VideoEffectsConfig, 'colorFilter' | 'intensity'>;
  label: string;
  desc: string;
}[] = [
  { key: 'particles', label: 'Particules flottantes', desc: 'Étincelles lumineuses animées' },
  { key: 'lightLeak', label: 'Reflets cinématiques', desc: 'Halos dorés en mouvement' },
  { key: 'vignette', label: 'Vignettage cinéma', desc: 'Bords assombris pour centrer l’œil' },
  { key: 'borderFrame', label: 'Cadre géométrique', desc: 'Bordure fine et coins de visée' },
  { key: 'glitchBeat', label: 'Impulsions Glitch', desc: 'Micro-flashs RGB sur le rythme' },
  { key: 'confetti', label: 'Pluie de confettis', desc: 'Célébration aux couleurs de la marque' },
  { key: 'scanlines', label: 'Trame écran Tech', desc: 'Lignes horizontales subtiles' },
  { key: 'grain', label: 'Grain pellicule', desc: 'Texture cinéma organique' },
];

const COLOR_FILTERS: { id: ColorFilterId; label: string }[] = [
  { id: 'none', label: 'Couleurs d’origine' },
  { id: 'warm-gold', label: 'Chaleur Dorée' },
  { id: 'cool-tech', label: 'Bleu Cinéma' },
  { id: 'high-contrast', label: 'Contraste Studio' },
  { id: 'noir', label: 'Noir & Blanc' },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function EffectsTabPanel({ project, onChange }: EffectsTabPanelProps) {
  const fx: VideoEffectsConfig = { ...DEFAULT_VIDEO_EFFECTS, ...project.effects };
  const bg: BackgroundImageConfig = { ...DEFAULT_BACKGROUND_CONFIG, ...project.globalBackground };
  const overlays = project.overlays ?? [];
  const perSceneBgCount = Object.keys(project.sceneBackgrounds ?? {}).filter(
    (k) => Boolean(project.sceneBackgrounds?.[k]?.imageUrl)
  ).length;

  const updateFx = (patch: Partial<VideoEffectsConfig>) => {
    onChange((prev) => ({
      ...prev,
      effects: { ...DEFAULT_VIDEO_EFFECTS, ...prev.effects, ...patch },
    }));
  };

  const updateGlobalBg = (patch: Partial<BackgroundImageConfig>) => {
    onChange((prev) => ({
      ...prev,
      globalBackground: {
        ...DEFAULT_BACKGROUND_CONFIG,
        ...prev.globalBackground,
        ...patch,
      },
    }));
  };

  const handleGlobalBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    updateGlobalBg({ imageUrl: url });
  };

  return (
    <div className="space-y-6">
      {/* 1. Background Image Studio */}
      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <ImageIcon className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Image de fond (Toute la vidéo)</span>
          </div>
          {bg.imageUrl && (
            <button
              type="button"
              onClick={() => updateGlobalBg({ imageUrl: null })}
              className="text-[11px] text-zinc-400 hover:text-red-300 cursor-pointer whitespace-nowrap"
            >
              Supprimer
            </button>
          )}
        </div>

        <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-dashed border-white/20 text-xs font-medium text-zinc-200 cursor-pointer transition-colors">
          <Upload className="w-3.5 h-3.5 text-[#f090bc]" />
          <span>{bg.imageUrl ? 'Changer l’image de fond' : 'Importer une photo de fond'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleGlobalBgUpload}
            className="hidden"
          />
        </label>

        <div>
          <span className="block text-[10px] font-mono text-zinc-400 mb-1.5">
            Fonds studio instantanés :
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESET_BACKGROUNDS.map((preset) => {
              const active = bg.imageUrl === preset.imageUrl;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => updateGlobalBg({ imageUrl: preset.imageUrl })}
                  className={`rounded-lg overflow-hidden border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#f090bc]'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <img
                    src={preset.imageUrl}
                    alt={preset.name}
                    className="w-full h-10 object-cover block"
                  />
                  <div className="px-1.5 py-1 bg-black/50 text-[10px] text-zinc-200 truncate">
                    {preset.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {bg.imageUrl && (
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <div>
              <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                <span>Opacité du fond</span>
                <span>{Math.round(bg.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={bg.opacity}
                onChange={(e) => updateGlobalBg({ opacity: parseFloat(e.target.value) })}
                className="w-full accent-[#f090bc] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                <span>Voile sombre (lisibilité texte)</span>
                <span>{Math.round(bg.scrimOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.85}
                step={0.05}
                value={bg.scrimOpacity}
                onChange={(e) => updateGlobalBg({ scrimOpacity: parseFloat(e.target.value) })}
                className="w-full accent-[#f090bc] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                <span>Flou d’arrière-plan</span>
                <span>{bg.blur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={bg.blur}
                onChange={(e) => updateGlobalBg({ blur: parseInt(e.target.value, 10) })}
                className="w-full accent-[#f090bc] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5">
                {(['cover', 'contain'] as const).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => updateGlobalBg({ fit })}
                    className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      bg.fit === fit ? 'bg-[#f090bc] text-zinc-950 font-bold' : 'text-zinc-300'
                    }`}
                  >
                    {fit === 'cover' ? 'Remplir' : 'Contenir'}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={bg.kenBurns}
                  onChange={(e) => updateGlobalBg({ kenBurns: e.target.checked })}
                  className="accent-[#f090bc] rounded"
                />
                <span>Zoom lent</span>
              </label>
            </div>
          </div>
        )}

        {perSceneBgCount > 0 && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
            <span>{perSceneBgCount} scène(s) ont un fond dédié</span>
            <button
              type="button"
              onClick={() => onChange((p) => ({ ...p, sceneBackgrounds: {} }))}
              className="text-red-300 hover:underline cursor-pointer"
            >
              Effacer fonds scènes
            </button>
          </div>
        )}
      </div>

      {/* 2. Visual Effects */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Effets visuels en temps réel</span>
          </div>
          <button
            type="button"
            onClick={() => updateFx(DEFAULT_VIDEO_EFFECTS)}
            className="text-[11px] text-zinc-400 hover:text-white cursor-pointer"
          >
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {EFFECT_TOGGLES.map((item) => {
            const active = fx[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => updateFx({ [item.key]: !active })}
                className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1d171b] border-[#f090bc]/65'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="text-xs font-semibold text-white">{item.label}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5 leading-snug">{item.desc}</div>
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-[11px] text-zinc-400 mb-1">Filtre colorimétrique</label>
          <select
            value={fx.colorFilter}
            onChange={(e) => updateFx({ colorFilter: e.target.value as ColorFilterId })}
            className="w-full px-3 py-2 rounded-lg bg-[#191518] border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
          >
            {COLOR_FILTERS.map((cf) => (
              <option key={cf.id} value={cf.id}>
                {cf.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
            <span>Intensité globale des effets</span>
            <span>{Math.round(fx.intensity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.5}
            step={0.05}
            value={fx.intensity}
            onChange={(e) => updateFx({ intensity: parseFloat(e.target.value) })}
            className="w-full accent-[#f090bc] cursor-pointer"
          />
        </div>
      </div>

      {/* 3. Overlays, Images & Shapes List */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Layers className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Images, formes &amp; textes ajoutés ({overlays.length})</span>
          </div>
          {overlays.length > 0 && (
            <button
              type="button"
              onClick={() => onChange((p) => ({ ...p, overlays: [] }))}
              className="text-[11px] text-zinc-400 hover:text-red-300 cursor-pointer"
            >
              Tout effacer
            </button>
          )}
        </div>

        {overlays.length === 0 ? (
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-zinc-400 leading-relaxed flex items-start gap-2.5">
            <Wand2 className="w-4 h-4 text-[#f090bc] shrink-0 mt-0.5" />
            <span>
              Utilisez la barre au-dessus de la vidéo (<strong>Image, Texte, Badge, Rectangle, Cercle, Flèche, Étoile</strong>)
              pour ajouter des éléments et les déplacer, agrandir ou pousser directement sur la scène.
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {overlays.map((ov) => (
              <div
                key={ov.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-white truncate">
                    {ov.kind === 'image'
                      ? ov.text || 'Image importée'
                      : ov.text
                      ? ov.text
                      : `Forme : ${ov.kind}`}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-400 truncate">
                    {ov.kind} · {ov.animation} · {ov.scope === 'all' ? 'Toute la vidéo' : 'Scène ciblée'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      overlays: (p.overlays ?? []).filter((x) => x.id !== ov.id),
                    }))
                  }
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
