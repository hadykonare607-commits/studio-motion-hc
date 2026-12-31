import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  BookmarkPlus,
  Code2,
  Download,
  FolderOpen,
  Lock,
  Mic,
  Music,
  Palette,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  buildDefaultLineForSlot,
  buildNarrationSegments,
  VOICE_PERSONA_OPTIONS,
  VOICE_TONE_OPTIONS,
} from '@/src/audio/narrationScripts';
import {
  EXTRACTED_SFX_LIBRARY,
  HC_EDITORIAL_SFX_LIBRARY,
  soundEngine,
} from '@/src/audio/soundEngine';
import { EffectsTabPanel } from '@/src/components/EffectsTabPanel';
import { CopiedSceneBundle, ScenesTabPanel } from '@/src/components/ScenesTabPanel';
import {
  applyBriefTextToProject,
  CLIENT_PRESETS,
  DEFAULT_AUDIO_MIX,
  VIDEO_STYLES,
} from '@/src/data/presets';
import { getTemplateInterfaceSpec } from '@/src/data/templateInterfaces';
import {
  AudioMixConfig,
  AudioMoodId,
  ComputedSceneSlot,
  FontPairingId,
  SfxPackId,
  StudioProject,
  VideoStyleId,
} from '@/src/types/studio';

interface StudioSidebarProps {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  savedProjects: StudioProject[];
  copiedBundle: CopiedSceneBundle | null;
  isExportingZip: boolean;
  isGeneratingVoice: boolean;
  voiceError: string | null;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
  onLoadPreset: (preset: StudioProject) => void;
  onSwitchWorkspace: (styleId: VideoStyleId) => void;
  onResetWorkspace: (styleId: VideoStyleId) => void;
  onSaveProject: () => void;
  onDeleteSaved: (id: string) => void;
  onJumpToScene: (startSec: number) => void;
  onCopyBundle: (bundle: CopiedSceneBundle) => void;
  onOpenSceneLibrary: () => void;
  onExportSourceZip: () => void;
  onOpenTemplateCode: (styleId: VideoStyleId) => void;
  onGenerateTroiscoupsVoice: (forceRefresh?: boolean, overrideProject?: StudioProject) => void;
}

type SidebarTab = 'brand' | 'scenes' | 'effects' | 'audio' | 'express';

const AUDIO_LABELS: { id: AudioMoodId; label: string }[] = [
  { id: 'troiscoups-lounge', label: 'Troiscoups Lounge · Vidéo Réf. (98 BPM)' },
  { id: 'corporate-pulse', label: 'Corporate Pulse (112 BPM)' },
  { id: 'prestige-piano', label: 'Prestige Feutré (84 BPM)' },
  { id: 'urban-impact', label: 'Impact Urbain (124 BPM)' },
  { id: 'minimal-ambient', label: 'Data Minimal (96 BPM)' },
  { id: 'afro-groove', label: 'Afro Groove (106 BPM)' },
  { id: 'cinematic-rise', label: 'Cinéma Épique (92 BPM)' },
];

const FONT_LABELS: { id: FontPairingId; label: string }[] = [
  { id: 'modern-sans', label: 'Plus Jakarta · Moderne' },
  { id: 'luxury-serif', label: 'Playfair · Luxe & Éditorial' },
  { id: 'brutalist-display', label: 'Syne · Brutaliste & Impact' },
  { id: 'tech-mono', label: 'JetBrains Mono · Data' },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function StudioSidebar({
  project,
  slots,
  savedProjects,
  copiedBundle,
  isExportingZip,
  isGeneratingVoice,
  voiceError,
  onChange,
  onLoadPreset,
  onSwitchWorkspace,
  onResetWorkspace,
  onSaveProject,
  onDeleteSaved,
  onJumpToScene,
  onCopyBundle,
  onOpenSceneLibrary,
  onExportSourceZip,
  onOpenTemplateCode,
  onGenerateTroiscoupsVoice,
}: StudioSidebarProps) {
  const [tab, setTab] = useState<SidebarTab>('brand');
  const templateSpec = getTemplateInterfaceSpec(project.styleId);
  const [briefDraft, setBriefDraft] = useState('');
  const [expressSuccess, setExpressSuccess] = useState(false);
  const [showVoiceScriptEditor, setShowVoiceScriptEditor] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isDownloadingVoiceWav, setIsDownloadingVoiceWav] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  const audioMix: AudioMixConfig = { ...DEFAULT_AUDIO_MIX, ...project.audioMix };
  const narrationSegments = buildNarrationSegments(project, slots);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const updateAudioMix = (patch: Partial<AudioMixConfig>) => {
    onChange((prev) => ({
      ...prev,
      audioMix: { ...DEFAULT_AUDIO_MIX, ...prev.audioMix, ...patch },
    }));
  };

  const handleCustomMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    void soundEngine.preloadAudioUrl(url);
    updateAudioMix({
      musicSource: 'custom',
      customMusicUrl: url,
      customMusicName: file.name,
    });
  };

  const handleVoiceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const buf = await soundEngine.preloadAudioUrl(url);
    const dur = buf?.duration ? Number(buf.duration.toFixed(2)) : 6;
    updateAudioMix({
      voiceUrl: url,
      voiceName: file.name,
      voiceClips: [
        ...(audioMix.voiceClips ?? []),
        {
          id: `imp-${Date.now()}`,
          name: file.name.replace(/\.[^.]+$/, ''),
          audioUrl: url,
          startSec: 0,
          durationSec: dur,
          volume: 1.2,
          muted: false,
        },
      ],
    });
  };

  const startMicRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Enregistrement micro non supporté par ce navigateur.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;

      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const buf = await soundEngine.preloadAudioUrl(url);
        const dur = buf?.duration ? Number(buf.duration.toFixed(2)) : 4;
        const label = `Micro (${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})`;
        updateAudioMix({
          voiceUrl: url,
          voiceName: label,
          voiceClips: [
            ...(audioMix.voiceClips ?? []),
            {
              id: `mic-${Date.now()}`,
              name: label,
              audioUrl: url,
              startSec: 0,
              durationSec: dur,
              volume: 1.3,
              muted: false,
            },
          ],
        });
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
      };

      mr.start(200);
      setRecordSec(0);
      setIsRecording(true);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSec((s) => s + 0.1);
      }, 100);
    } catch {
      setMicError('Accès micro refusé. Vous pouvez importer un fichier MP3/WAV ci-dessous.');
    }
  };

  const stopMicRecording = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleDownloadVoiceOnlyWav = async () => {
    if (isDownloadingVoiceWav) return;
    setMicError(null);
    setIsDownloadingVoiceWav(true);
    try {
      const blob = await soundEngine.renderVoiceOnlyWavBlob(project.durationSec, audioMix);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safe = (project.companyName || 'voix_off')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '_');
      a.href = url;
      a.download = `${safe}_voix_off.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setMicError(
        err instanceof Error ? err.message : 'Impossible de télécharger la voix off.'
      );
    } finally {
      setIsDownloadingVoiceWav(false);
    }
  };

  const handleStyleSelect = (styleId: VideoStyleId) => {
    onSwitchWorkspace(styleId);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    onChange((prev) => ({ ...prev, logoUrl: url }));
  };

  const handleTeamPhotoUpload = async (idx: 0 | 1, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    onChange((prev) => {
      const next = [...prev.team] as StudioProject['team'];
      next[idx] = { ...next[idx], photoUrl: url };
      return { ...prev, team: next };
    });
  };

  const handleMockupImageUpload = async (
    idx: 0 | 1 | 2,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    onChange((prev) => {
      const curr: [string | null, string | null, string | null] = [
        prev.mockupImages?.[0] ?? null,
        prev.mockupImages?.[1] ?? null,
        prev.mockupImages?.[2] ?? null,
      ];
      curr[idx] = url;
      return { ...prev, mockupImages: curr };
    });
  };

  const handleApplyBrief = () => {
    if (!briefDraft.trim()) return;
    onChange((prev) => applyBriefTextToProject(prev, briefDraft));
    setExpressSuccess(true);
    setTimeout(() => setExpressSuccess(false), 2500);
    setTab('scenes');
  };

  return (
    <aside className="w-full lg:w-[410px] xl:w-[430px] shrink-0 border-r border-white/10 bg-[#0f0c0e] flex flex-col lg:h-[calc(100vh-61px)]">
      {/* Segmented Navigation */}
      <div className="p-3 border-b border-white/10 shrink-0">
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-white/5">
          <button
            type="button"
            onClick={() => setTab('brand')}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'brand' ? 'bg-[#f090bc] text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Style
          </button>
          <button
            type="button"
            onClick={() => setTab('scenes')}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'scenes' ? 'bg-[#f090bc] text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Scènes
          </button>
          <button
            type="button"
            onClick={() => setTab('effects')}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'effects' ? 'bg-[#f090bc] text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Effets
          </button>
          <button
            type="button"
            onClick={() => setTab('audio')}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'audio' ? 'bg-[#f090bc] text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Audio
          </button>
          <button
            type="button"
            onClick={() => setTab('express')}
            className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'express' ? 'bg-[#f090bc] text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Projets
          </button>
        </div>
      </div>

      {/* Active Isolated Workspace Header Banner */}
      <div className="px-3 pt-2.5 pb-2 border-b border-white/10 bg-[#120f11] shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Lock className="w-3 h-3 text-[#f090bc] shrink-0" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 truncate">
              Espaces Templates Isolés (100% Modifiables)
            </span>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-[#f090bc]/15 text-[10px] font-mono font-bold text-[#fbc7df] whitespace-nowrap">
            {templateSpec.workspaceBadge}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              'djida-boutique',
              'djida-store',
              'renaitre-association',
              'cabinet-hc',
              'cabinet-hc-light',
              'agence-showcase',
              'troiscoups-ui',
            ] as VideoStyleId[]
          ).map((vidId) => {
            const sp = getTemplateInterfaceSpec(vidId);
            const active = project.styleId === vidId;
            return (
              <button
                key={vidId}
                type="button"
                onClick={() => handleStyleSelect(vidId)}
                className={`px-2 py-2 rounded-lg text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1d171b] border-[#f090bc] text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                }`}
              >
                <div className="text-[10.5px] font-bold truncate">{sp.workspaceTitle}</div>
                <div className="text-[9px] font-mono text-zinc-400 truncate mt-0.5">
                  {sp.workspaceBadge}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Editor Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {tab === 'brand' && (
          <>
            {/* 1. Dedicated Active Workspace Card */}
            <div className="p-3.5 rounded-xl bg-[#171316] border border-[#f090bc]/40 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-[#fbc7df]">
                    INTERFACE ACTIVE · {templateSpec.workspaceBadge}
                  </div>
                  <h2 className="text-sm font-bold text-white truncate mt-0.5">
                    {templateSpec.workspaceTitle}
                  </h2>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenTemplateCode(project.styleId)}
                    title={`Voir uniquement le code du template ${templateSpec.workspaceTitle}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-[#f090bc] text-[10px] font-mono font-semibold text-zinc-200 hover:text-zinc-950 transition-colors cursor-pointer"
                  >
                    <Code2 className="w-3 h-3" />
                    <span>Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onResetWorkspace(project.styleId)}
                    title="Réinitialiser cet espace template à ses valeurs d’origine"
                    className="p-1.5 rounded-md bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                {templateSpec.subtitle}
              </p>
              <p className="text-[10px] text-emerald-300/90 font-medium">
                Vos textes, images, couleurs et calques ici restent séparés des autres modèles vidéo.
              </p>
            </div>

            {/* 2. Client Identity (Dedicated Labels) */}
            <div className="space-y-3 pt-1">
              <span className="block text-xs font-semibold text-zinc-300">
                Identité · {templateSpec.workspaceTitle}
              </span>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  {templateSpec.identityLabels.companyName}
                </label>
                <input
                  type="text"
                  value={project.companyName}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, companyName: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-[#f090bc]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  {templateSpec.identityLabels.slogan}
                </label>
                <input
                  type="text"
                  value={project.slogan}
                  onChange={(e) => onChange((p) => ({ ...p, slogan: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-[#f090bc]"
                />
              </div>

              {/* Media & Photos 100% Modifiables (Dedicated per template) */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <span className="block text-xs font-semibold text-zinc-300">
                  {templateSpec.mediaSlots.sectionTitle}
                </span>

                {/* Logo */}
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-dashed border-white/20 text-xs font-medium text-zinc-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#f090bc] shrink-0" />
                    <span className="truncate">
                      {project.logoUrl ? 'Logo importé · Remplacer' : templateSpec.mediaSlots.logoLabel}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {project.logoUrl && (
                    <button
                      type="button"
                      onClick={() => onChange((p) => ({ ...p, logoUrl: null }))}
                      className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 transition-colors cursor-pointer"
                      title="Revenir au logo typographique"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Template Photos 1 & 2 */}
                <div className="grid grid-cols-1 gap-2">
                  {([0, 1] as const).map((idx) => {
                    const photoUrl = project.team[idx].photoUrl;
                    const slotLabel =
                      idx === 0
                        ? templateSpec.mediaSlots.photo1Label
                        : templateSpec.mediaSlots.photo2Label;
                    const slotHint =
                      idx === 0
                        ? templateSpec.mediaSlots.photo1Hint
                        : templateSpec.mediaSlots.photo2Hint;
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.04] border border-white/10"
                      >
                        <label className="flex-1 flex items-center gap-2.5 cursor-pointer min-w-0">
                          {photoUrl ? (
                            <img
                              src={photoUrl}
                              alt={slotLabel}
                              className="w-9 h-9 rounded object-cover shrink-0 border border-white/15"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded bg-white/5 flex items-center justify-center shrink-0">
                              <Upload className="w-4 h-4 text-zinc-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-white truncate">
                              {slotLabel}
                            </div>
                            <div className="text-[10px] text-zinc-400 truncate">
                              {slotHint}
                            </div>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleTeamPhotoUpload(idx, e)}
                            className="hidden"
                          />
                        </label>
                        {photoUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onChange((prev) => {
                                const next = [...prev.team] as StudioProject['team'];
                                next[idx] = { ...next[idx], photoUrl: null };
                                return { ...prev, team: next };
                              })
                            }
                            title="Retirer cette photo"
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Mockup / Screen Slots */}
                {(templateSpec.isFullVideoClone ||
                  project.mockupImages?.some(Boolean)) && (
                  <div className="pt-1">
                    <span className="block text-[10px] font-mono text-zinc-400 mb-1.5">
                      {templateSpec.mediaSlots.mockupTitle}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([0, 1, 2] as const).map((mIdx) => {
                        const imgUrl = project.mockupImages?.[mIdx];
                        const mLabel = templateSpec.mediaSlots.mockupLabels[mIdx];
                        return (
                          <div key={mIdx} className="relative">
                            <label className="flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-dashed border-white/15 cursor-pointer text-center min-h-[68px]">
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={mLabel}
                                  className="w-full h-8 rounded object-cover"
                                />
                              ) : (
                                <Upload className="w-3.5 h-3.5 text-zinc-400" />
                              )}
                              <span className="text-[10px] text-zinc-300 leading-tight">
                                {mLabel}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleMockupImageUpload(mIdx, e)}
                                className="hidden"
                              />
                            </label>
                            {imgUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  onChange((prev) => {
                                    const curr: [string | null, string | null, string | null] = [
                                      prev.mockupImages?.[0] ?? null,
                                      prev.mockupImages?.[1] ?? null,
                                      prev.mockupImages?.[2] ?? null,
                                    ];
                                    curr[mIdx] = null;
                                    return { ...prev, mockupImages: curr };
                                  })
                                }
                                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center cursor-pointer"
                                title="Effacer"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Colors (Dedicated for Active Template), Fonts & Audio */}
            <div className="space-y-3.5 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <Palette className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>Palette dédiée · {templateSpec.workspaceTitle}</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {templateSpec.palettes.map((pal) => {
                  const selected =
                    project.accentColor === pal.accentColor && project.bgColor === pal.bgColor;
                  return (
                    <button
                      key={pal.name}
                      type="button"
                      onClick={() =>
                        onChange((p) => ({
                          ...p,
                          bgColor: pal.bgColor,
                          accentColor: pal.accentColor,
                          secondaryColor: pal.secondaryColor,
                          surfaceColor: pal.surfaceColor,
                        }))
                      }
                      className={`px-2 py-1.5 rounded-lg border flex items-center gap-2 cursor-pointer transition-colors text-left ${
                        selected
                          ? 'border-[#f090bc] bg-white/10 text-white'
                          : 'border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-0.5 shrink-0">
                        <span
                          className="w-3 h-3 rounded-sm border border-white/20"
                          style={{ backgroundColor: pal.bgColor }}
                        />
                        <span
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: pal.accentColor }}
                        />
                      </span>
                      <span className="text-[10px] font-medium truncate">{pal.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1 truncate">
                    {templateSpec.colorLabels.bg}
                  </label>
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/5 border border-white/10">
                    <input
                      type="color"
                      value={project.bgColor}
                      onChange={(e) => onChange((p) => ({ ...p, bgColor: e.target.value }))}
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-[11px] text-zinc-300">{project.bgColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1 truncate">
                    {templateSpec.colorLabels.accent}
                  </label>
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/5 border border-white/10">
                    <input
                      type="color"
                      value={project.accentColor}
                      onChange={(e) => onChange((p) => ({ ...p, accentColor: e.target.value }))}
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-[11px] text-zinc-300">{project.accentColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1 truncate">
                    {templateSpec.colorLabels.secondary}
                  </label>
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/5 border border-white/10">
                    <input
                      type="color"
                      value={project.secondaryColor}
                      onChange={(e) => onChange((p) => ({ ...p, secondaryColor: e.target.value }))}
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-[11px] text-zinc-300">
                      {project.secondaryColor}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1 truncate">
                    {templateSpec.colorLabels.surface}
                  </label>
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/5 border border-white/10">
                    <input
                      type="color"
                      value={project.surfaceColor ?? '#f7f4f5'}
                      onChange={(e) => onChange((p) => ({ ...p, surfaceColor: e.target.value }))}
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-[11px] text-zinc-300">
                      {project.surfaceColor ?? '#f7f4f5'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Typographie</label>
                  <select
                    value={project.fontPairing}
                    onChange={(e) =>
                      onChange((p) => ({ ...p, fontPairing: e.target.value as FontPairingId }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-[#191518] border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
                  >
                    {FONT_LABELS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Musique</label>
                  <select
                    value={project.audioMood}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        audioMood: e.target.value as AudioMoodId,
                        audioMix: { ...DEFAULT_AUDIO_MIX, ...p.audioMix, musicSource: 'preset' },
                      }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-[#191518] border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
                  >
                    {AUDIO_LABELS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Other Editable Engine Workspaces & Sector Starters */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <span className="block text-xs font-semibold text-zinc-300">
                Autres moteurs visuels (Espaces séparés)
              </span>
              <div className="space-y-1.5">
                {VIDEO_STYLES.filter(
                  (s) =>
                    s.id !== 'djida-boutique' &&
                    s.id !== 'djida-store' &&
                    s.id !== 'renaitre-association' &&
                    s.id !== 'cabinet-hc' &&
                    s.id !== 'cabinet-hc-light' &&
                    s.id !== 'agence-showcase' &&
                    s.id !== 'troiscoups-ui'
                ).map((st) => {
                  const active = project.styleId === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`w-full text-left p-2.5 rounded-xl border transition-colors ${
                        active
                          ? 'bg-[#1d171b] border-[#f090bc]/65'
                          : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleStyleSelect(st.id)}
                          className="flex-1 text-left cursor-pointer min-w-0"
                        >
                          <div className="text-xs font-semibold text-white truncate">{st.name}</div>
                          <div className="text-[10px] font-mono text-zinc-400 truncate">{st.tag}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenTemplateCode(st.id)}
                          title={`Voir le code du template ${st.name}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-[#f090bc] text-[10px] font-mono text-zinc-200 hover:text-zinc-950 transition-colors cursor-pointer shrink-0"
                        >
                          <Code2 className="w-3 h-3" />
                          <span>Code</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Sector Demo Starters */}
            <div className="pt-2 border-t border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-400">
                  Démos sectorielles prêtes à l’emploi
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CLIENT_PRESETS.map((preset) => {
                  const active =
                    project.styleId === preset.styleId && project.companyName === preset.companyName;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onLoadPreset(preset)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white/15 border-[#f090bc]/60 text-white'
                          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {preset.companyName}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {tab === 'scenes' && (
          <ScenesTabPanel
            project={project}
            slots={slots}
            copiedBundle={copiedBundle}
            onCopyBundle={onCopyBundle}
            onOpenSceneLibrary={onOpenSceneLibrary}
            onChange={onChange}
            onJumpToScene={onJumpToScene}
          />
        )}

        {tab === 'effects' && (
          <EffectsTabPanel project={project} onChange={onChange} />
        )}

        {tab === 'audio' && (
          <div className="space-y-6">
            {/* Quick 1-click Reference Audio Kit Applier for ANY Video */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#f090bc]/15 via-white/[0.04] to-transparent border border-[#f090bc]/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#fbc7df]">
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Kit Audio Troiscoups (Vidéo Réf.)</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f090bc]/20 text-[#fbc7df]">
                  Réutilisable
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Applique la voix féminine posée, les effets air/clavier/switch et l’ambiance lounge
                à <strong>{project.companyName}</strong> ou toute autre vidéo.
              </p>
              <button
                type="button"
                disabled={isGeneratingVoice}
                onClick={() => {
                  const nextProject: StudioProject = {
                    ...project,
                    audioMood: 'troiscoups-lounge',
                    audioMix: {
                      ...audioMix,
                      musicSource: 'preset',
                      sfxEnabled: true,
                      sfxPack: 'troiscoups',
                      sfxVolume: Math.max(0.85, audioMix.sfxVolume),
                      voicePersona: audioMix.voicePersona ?? 'troiscoups-kore',
                      voiceDelaySec: 0,
                      duckMusicOnVoice: true,
                    },
                  };
                  onChange(() => nextProject);
                  onGenerateTroiscoupsVoice(false, nextProject);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] disabled:opacity-50 text-xs font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                <AudioLines className="w-3.5 h-3.5" />
                <span>
                  {isGeneratingVoice
                    ? 'Synthèse de la voix Troiscoups…'
                    : 'Appliquer Voix + Effets Troiscoups'}
                </span>
              </button>
            </div>

            {/* 1. Music Layer */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Music className="w-3.5 h-3.5 text-[#f090bc]" />
                  <span>Musique de fond</span>
                </div>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {Math.round(audioMix.musicVolume * 100)}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-white/5">
                {(
                  [
                    { id: 'preset', label: 'Styles' },
                    { id: 'custom', label: 'Votre MP3' },
                    { id: 'none', label: 'Sans' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateAudioMix({ musicSource: opt.id })}
                    className={`py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      audioMix.musicSource === opt.id
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {audioMix.musicSource === 'preset' && (
                <select
                  value={project.audioMood}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, audioMood: e.target.value as AudioMoodId }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#191518] border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
                >
                  {AUDIO_LABELS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              )}

              {audioMix.musicSource === 'custom' && (
                <div className="space-y-2">
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-dashed border-white/20 text-xs font-medium text-zinc-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span className="truncate">
                      {audioMix.customMusicName
                        ? audioMix.customMusicName
                        : 'Importer une musique (MP3, WAV, M4A)'}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleCustomMusicUpload}
                      className="hidden"
                    />
                  </label>
                  {audioMix.customMusicUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAudioMix({
                          musicSource: 'preset',
                          customMusicUrl: null,
                          customMusicName: null,
                        })
                      }
                      className="text-[11px] text-zinc-400 hover:text-red-300 cursor-pointer"
                    >
                      Retirer le fichier importé
                    </button>
                  )}
                </div>
              )}

              {audioMix.musicSource !== 'none' && (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Volume musique</label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioMix.musicVolume}
                    onChange={(e) =>
                      updateAudioMix({ musicVolume: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f090bc] cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* 2. Sound Effects (SFX) Layer */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Volume2 className="w-3.5 h-3.5 text-[#f090bc]" />
                  <span>Effets sonores (Copie Vidéo Réf.)</span>
                </div>
                <button
                  type="button"
                  onClick={() => updateAudioMix({ sfxEnabled: !audioMix.sfxEnabled })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    audioMix.sfxEnabled
                      ? 'bg-[#f090bc] text-zinc-950'
                      : 'bg-white/10 text-zinc-400'
                  }`}
                >
                  {audioMix.sfxEnabled ? 'Actifs' : 'Coupés'}
                </button>
              </div>

              {audioMix.sfxEnabled && (
                <>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-white/5">
                    {(
                      [
                        { id: 'youtube-pack', label: 'YouTube (25)' },
                        { id: 'troiscoups', label: 'Troiscoups' },
                        { id: 'classic', label: 'Classique' },
                      ] as { id: SfxPackId; label: string }[]
                    ).map((pack) => {
                      const activePack = (audioMix.sfxPack ?? 'troiscoups') === pack.id;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => updateAudioMix({ sfxPack: pack.id })}
                          className={`py-1.5 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            activePack
                              ? 'bg-white/15 text-[#fbc7df]'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {pack.label}
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                      <span>Intensité des effets</span>
                      <span>{Math.round(audioMix.sfxVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={audioMix.sfxVolume}
                      onChange={(e) =>
                        updateAudioMix({ sfxVolume: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#f090bc] cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[11px] text-zinc-500 self-center mr-1">Pack actif :</span>
                    {(
                      [
                        { id: 'whoosh', label: 'Air Whoosh' },
                        { id: 'type', label: 'Flip / Clavier' },
                        { id: 'click', label: 'Switch ON' },
                        { id: 'pop', label: 'Pop Bulle' },
                        { id: 'chime', label: 'Cloche KPI' },
                        { id: 'impact', label: 'Impact' },
                        { id: 'reveal', label: 'Révélation' },
                      ] as const
                    ).map((sfx) => (
                      <button
                        key={sfx.id}
                        type="button"
                        onClick={() =>
                          soundEngine.previewSfx(sfx.id, audioMix.sfxPack ?? 'troiscoups')
                        }
                        className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/15 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
                      >
                        {sfx.label}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-[#fbc7df]">
                        Pack YouTube · 25 Effets Sonores
                      </span>
                      <span className="text-zinc-500 font-mono">Clic = écouter</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-1">
                      {EXTRACTED_SFX_LIBRARY.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            soundEngine.previewSfx(item.type, 'youtube-pack', 1, item.audioUrl)
                          }
                          title={`${item.category} · Écouter ${item.label}`}
                          className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-white/[0.06] hover:bg-[#f090bc] hover:text-zinc-950 text-[10px] font-medium text-zinc-200 cursor-pointer transition-colors text-left"
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[8.5px] opacity-70 font-mono shrink-0">
                            {item.category.slice(0, 5)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-emerald-200">
                        Pack Cabinet HC · 23 Effets Éditorial
                      </span>
                      <span className="text-zinc-500 font-mono">Clic = écouter</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-1">
                      {HC_EDITORIAL_SFX_LIBRARY.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            soundEngine.previewSfx(
                              item.type,
                              audioMix.sfxPack ?? 'troiscoups',
                              1,
                              item.audioUrl
                            )
                          }
                          title={`${item.category}${item.description ? ` · ${item.description}` : ''} · Écouter ${item.label}`}
                          className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-emerald-400/10 hover:bg-emerald-400 hover:text-zinc-950 text-[10px] font-medium text-emerald-50 cursor-pointer transition-colors text-left"
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="text-[8.5px] opacity-70 font-mono shrink-0">
                            {item.category.slice(0, 5)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* 3. Voiceover Layer — Multi-Voice (Fille/Garçon/Grave/Doux) + Video Sync */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Mic className="w-3.5 h-3.5 text-[#f090bc]" />
                  <span>Voix off &amp; Synchro vidéo</span>
                </div>
                {audioMix.voiceUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      updateAudioMix({
                        voiceUrl: null,
                        voiceName: null,
                        voicePlacements: [],
                        voiceClips: [],
                      })
                    }
                    className="p-1 rounded text-zinc-400 hover:text-red-400 cursor-pointer"
                    title="Supprimer la voix"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Voice Persona Grid (Fille / Garçon) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Choix de la voix (Fille / Garçon)</span>
                  <span className="text-[10px] font-mono text-zinc-500">FR Studio</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {VOICE_PERSONA_OPTIONS.map((opt) => {
                    const active = (audioMix.voicePersona ?? 'troiscoups-kore') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isGeneratingVoice}
                        onClick={() => {
                          const nextProject: StudioProject = {
                            ...project,
                            audioMix: {
                              ...DEFAULT_AUDIO_MIX,
                              ...audioMix,
                              voicePersona: opt.id,
                            },
                          };
                          onChange(() => nextProject);
                          if (audioMix.voiceUrl) {
                            onGenerateTroiscoupsVoice(false, nextProject);
                          }
                        }}
                        className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'bg-[#f090bc]/15 border-[#f090bc] text-white'
                            : 'bg-[#191518] border-white/10 text-zinc-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold truncate">{opt.shortLabel}</span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                              opt.gender === 'Fille'
                                ? 'bg-pink-500/20 text-pink-200'
                                : 'bg-sky-500/20 text-sky-200'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Tone Selector (Doux, Grave, Dynamique, Pro, Troiscoups) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] text-zinc-400">
                  Caractère / Ton (doux, grave, dynamique…)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {VOICE_TONE_OPTIONS.map((tone) => {
                    const activeTone = (audioMix.voiceTone ?? 'troiscoups') === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        disabled={isGeneratingVoice}
                        onClick={() => {
                          const nextProject: StudioProject = {
                            ...project,
                            audioMix: {
                              ...DEFAULT_AUDIO_MIX,
                              ...audioMix,
                              voiceTone: tone.id,
                            },
                          };
                          onChange(() => nextProject);
                          if (audioMix.voiceUrl) {
                            onGenerateTroiscoupsVoice(false, nextProject);
                          }
                        }}
                        title={tone.hint}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                          activeTone
                            ? 'bg-white/15 border-[#f090bc] text-[#fbc7df]'
                            : 'bg-[#191518] border-white/10 text-zinc-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {tone.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Custom Voice Nuance */}
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1">
                  Indication vocale sur mesure (optionnel)
                </label>
                <input
                  type="text"
                  value={audioMix.voiceStylePrompt ?? ''}
                  onChange={(e) => updateAudioMix({ voiceStylePrompt: e.target.value })}
                  placeholder="Ex : voix très douce et posée, léger sourire, débit calme…"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0f0c0e] border border-white/10 text-[11px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#f090bc]"
                />
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed px-2.5 py-2 rounded-lg bg-white/[0.02] border border-white/10">
                Vitesse naturelle <strong className="text-zinc-200">1.0×</strong> (sans aucune
                accélération). Glissez vos blocs voix et ajustez la durée de chaque scène dans
                l’interface en bas sous la vidéo.
              </p>

              {/* Generate AI Voice Button (1 single quota-saving request) */}
              <button
                type="button"
                disabled={isGeneratingVoice}
                onClick={() => onGenerateTroiscoupsVoice(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] disabled:opacity-50 text-xs font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingVoice ? 'animate-spin' : ''}`} />
                <span>
                  {isGeneratingVoice
                    ? 'Synthèse en cours…'
                    : audioMix.voiceUrl
                      ? 'Régénérer la voix IA (1 req. · 1×)'
                      : 'Générer la voix IA (1 req. · 1×)'}
                </span>
              </button>

              {voiceError && (
                <p className="text-[11px] text-[#fbc7df] bg-[#2a1420]/50 border border-[#f090bc]/30 rounded-lg p-2 leading-relaxed">
                  {voiceError}
                </p>
              )}

              {/* Toggleable Per-Scene Narration Script Editor */}
              <div className="pt-1">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowVoiceScriptEditor((s) => !s)}
                    className="text-[11px] font-semibold text-zinc-300 hover:text-[#fbc7df] underline cursor-pointer"
                  >
                    {showVoiceScriptEditor
                      ? 'Masquer le texte dicté par scène'
                      : `Modifier le texte dicté (${narrationSegments.length} scènes)`}
                  </button>
                  {showVoiceScriptEditor && (
                    <button
                      type="button"
                      onClick={() => {
                        const fresh: Record<string, string> = {};
                        slots.forEach((sl) => {
                          fresh[sl.uid] = buildDefaultLineForSlot(project, sl);
                        });
                        updateAudioMix({ voiceScripts: fresh });
                      }}
                      className="text-[10px] text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Réinitialiser depuis scènes
                    </button>
                  )}
                </div>

                {showVoiceScriptEditor && (
                  <div className="mt-2.5 space-y-2 max-h-60 overflow-y-auto pr-1">
                    {narrationSegments.map((seg) => (
                      <div key={seg.uid} className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                          <span>
                            {seg.index}. {seg.title}
                          </span>
                          <span>{seg.start.toFixed(1)}s</span>
                        </div>
                        <textarea
                          rows={2}
                          value={seg.text}
                          onChange={(e) =>
                            updateAudioMix({
                              voiceScripts: {
                                ...(audioMix.voiceScripts ?? {}),
                                [seg.uid]: e.target.value,
                              },
                            })
                          }
                          className="w-full p-2 rounded-lg bg-[#0f0c0e] border border-white/10 text-[11px] text-zinc-100 focus:outline-none focus:border-[#f090bc]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Manual Mic / Import fallback */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startMicRecording}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#dc1420]/90 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Micro</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopMicRecording}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white text-zinc-950 text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    <Square className="w-3 h-3 fill-red-600 text-red-600" />
                    <span>Stop ({recordSec.toFixed(1)}s)</span>
                  </button>
                )}

                <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Importer MP3/WAV</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleVoiceUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {micError && <p className="text-[11px] text-[#fbc7df]">{micError}</p>}

              {audioMix.voiceUrl || (audioMix.voiceClips?.length ?? 0) > 0 ? (
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-emerald-300 font-medium truncate">
                      Piste active : {audioMix.voiceName || 'Voix off'}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isDownloadingVoiceWav}
                    onClick={handleDownloadVoiceOnlyWav}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 disabled:opacity-50 text-xs font-bold text-emerald-200 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {isDownloadingVoiceWav
                        ? 'Préparation du fichier WAV…'
                        : 'Télécharger la voix off (.wav)'}
                    </span>
                  </button>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                      <span>Volume voix</span>
                      <span>{Math.round(audioMix.voiceVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={audioMix.voiceVolume}
                      onChange={(e) =>
                        updateAudioMix({ voiceVolume: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#f090bc] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                      <span>Démarrage de la voix</span>
                      <span>{audioMix.voiceDelaySec.toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={15}
                      step={0.5}
                      value={audioMix.voiceDelaySec}
                      onChange={(e) =>
                        updateAudioMix({ voiceDelaySec: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#f090bc] cursor-pointer"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={audioMix.duckMusicOnVoice}
                      onChange={(e) =>
                        updateAudioMix({ duckMusicOnVoice: e.target.checked })
                      }
                      className="accent-[#f090bc] rounded"
                    />
                    <span>Baisser la musique automatiquement quand la voix parle</span>
                  </label>
                </div>
              ) : (
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Générez la voix ci-dessus, enregistrez au micro ou importez un MP3 : vous pourrez
                  l’écouter dans la vidéo et la télécharger seule en <strong className="text-zinc-200">.wav</strong>.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'express' && (
          <div className="space-y-6">
            {/* Smart Instant Brief Importer */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sparkles className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>Import Express (Coller un brief client)</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Collez le nom de l’entreprise, le slogan, la présentation, les chiffres et contacts
                ci-dessous pour remplir toutes les scènes en un clic.
              </p>
              <textarea
                rows={7}
                value={briefDraft}
                onChange={(e) => setBriefDraft(e.target.value)}
                placeholder={`Exemple :\nNdiaye Logistique\nTransport & Fret Express en Afrique de l'Ouest\nLivrez vos marchandises sans retard ni perte\nProblème : 30% des colis subissent des délais imprévus.\nSolution : Suivi GPS en temps réel et livraison en 24h.\n+99% de fiabilité · 45 véhicules\ncontact@ndiayefret.sn · +221 77 123 45 67`}
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#f090bc]"
              />
              <button
                type="button"
                onClick={handleApplyBrief}
                disabled={!briefDraft.trim()}
                className="w-full py-2.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] disabled:opacity-40 text-xs font-bold text-zinc-950 transition-colors cursor-pointer"
              >
                Remplir automatiquement la vidéo
              </button>
              {expressSuccess && (
                <p className="text-xs text-emerald-400 font-medium">
                  Scènes mises à jour automatiquement.
                </p>
              )}
            </div>

            {/* Saved Client Projects */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <FolderOpen className="w-3.5 h-3.5 text-[#f090bc]" />
                  <span>Projets clients sauvegardés</span>
                </div>
                <button
                  type="button"
                  onClick={onSaveProject}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Sauvegarder</span>
                </button>
              </div>

              {savedProjects.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  Aucun projet enregistré pour l’instant. Cliquez sur « Sauvegarder » pour archiver
                  ce client et le modifier plus tard.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedProjects.map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadPreset(sp)}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-white truncate">
                          {sp.companyName}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400">
                          {sp.styleId} · {sp.aspectRatio} · {sp.durationSec}s
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSaved(sp.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* VS Code Full Source Code Export */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Code2 className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>Code Source pour VS Code (.zip)</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Téléchargez l’intégralité du code TypeScript, des templates vidéo, de l’audio, des
                images et du guide <span className="font-mono text-zinc-200">README.md</span> pour
                maintenir et modifier le studio localement dans VS Code (<span className="font-mono text-zinc-200">npm install &amp;&amp; npm run dev</span>).
              </p>
              <button
                type="button"
                onClick={onExportSourceZip}
                disabled={isExportingZip}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#f090bc]" />
                <span>
                  {isExportingZip
                    ? 'Création de l’archive ZIP…'
                    : 'Télécharger le code du studio (.zip)'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
