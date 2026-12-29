import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Download, Mic, Music, Volume2, X } from 'lucide-react';
import { generateSynchronizedTroiscoupsVoice } from '@/src/audio/narrationScripts';
import { soundEngine } from '@/src/audio/soundEngine';
import { BottomTimelineDock } from '@/src/components/BottomTimelineDock';
import { CanvasDirectEditor } from '@/src/components/CanvasDirectEditor';
import { SceneLibraryModal } from '@/src/components/SceneLibraryModal';
import { CopiedSceneBundle } from '@/src/components/ScenesTabPanel';
import { StudioSidebar } from '@/src/components/StudioSidebar';
import { TemplateCodeModal } from '@/src/components/TemplateCodeModal';
import {
  CLIENT_PRESETS,
  computeTimeline,
  DEFAULT_AUDIO_MIX,
  getDefaultPresetForStyle,
  getNormalizedSequence,
  VIDEO_STYLES,
} from '@/src/data/presets';
import { exportStudioProjectVideo, StudioExportProgress } from '@/src/motion/studioExporter';
import {
  AspectRatioId,
  CanvasOverlayItem,
  ExportResolutionId,
  ExtraSceneItem,
  StudioProject,
  VideoStyleId,
} from '@/src/types/studio';
import { exportStudioSourceZip } from '@/src/utils/projectExporter';
import {
  hasIdbRefsInProject,
  hydrateProjectAudio,
  prepareProjectAudioForStorage,
  sanitizeProjectDeadBlobs,
} from '@/src/utils/mediaStore';

const STORAGE_KEY = 'studio_motion_hc_saved_v1';
const AUTOSAVE_KEY = 'studio_motion_hc_autosave_v1';
const AUTOSAVE_DELAY_MS = 500;

interface AutosaveEnvelope {
  version: 1;
  savedAt: number;
  project: StudioProject;
  lostBlobMedia?: boolean;
}

/** Message affiché quand un média local (audio ou média 3D) n'est pas (ou plus) disponible. */
function localMediaUnavailableMessage(count?: number): string {
  const prefix =
    count && count > 1
      ? `${count} médias locaux (audio, image ou vidéo 3D) sont introuvables`
      : 'Un média local (audio, image ou vidéo 3D) est introuvable';
  return `${prefix} dans le stockage du navigateur : réimportez-le ou régénérez-le si nécessaire.`;
}

/** Message affiché quand un média local n'a pas pu être stocké durablement. */
function localMediaNotPersistedMessage(count: number): string {
  return count > 1
    ? `${count} médias locaux n’ont pas pu être stockés durablement (IndexedDB indisponible ou plein) : ils seront perdus au rechargement.`
    : 'Un média local n’a pas pu être stocké durablement (IndexedDB indisponible ou plein) : il sera perdu au rechargement.';
}

/** Prépare une liste de projets pour `localStorage` (médias `blob:` → références IndexedDB). */
async function persistSavedList(list: StudioProject[]): Promise<StudioProject[]> {
  const out: StudioProject[] = [];
  for (const item of list) {
    const { project: persisted } = await prepareProjectAudioForStorage(item);
    out.push(persisted);
  }
  return out;
}

function loadAutosavedProject(): { project: StudioProject; lostBlobMedia: boolean } | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AutosaveEnvelope> | null;
    const saved = parsed?.project;
    if (!saved || typeof saved !== 'object' || typeof saved.styleId !== 'string') return null;
    if (!VIDEO_STYLES.some((style) => style.id === saved.styleId)) return null;

    const base = getDefaultPresetForStyle(saved.styleId);
    const merged: StudioProject = {
      ...base,
      ...saved,
      styleId: base.styleId,
      audioMix: { ...DEFAULT_AUDIO_MIX, ...base.audioMix, ...(saved.audioMix ?? {}) },
    };
    // Au démarrage, toute URL `blob:` restante provient d'une session précédente : elle est morte.
    // Les références `idb://` sont conservées et résolues ensuite via IndexedDB.
    const { project, stripped } = sanitizeProjectDeadBlobs(merged);
    return { project, lostBlobMedia: Boolean(parsed?.lostBlobMedia) || stripped };
  } catch (err) {
    console.warn('[Studio Motion HC] Autosave illisible, démarrage sur le preset par défaut.', err);
    return null;
  }
}

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

const CAPTURE_DOWNLOADS_KEY = 'hc-capture-downloads';

/**
 * Saves an export. In dev, when `hc-capture-downloads` is enabled, the blob is
 * streamed to /api/dev/save-blob instead (embedded browsers block large downloads).
 */
async function triggerBlobDownload(blob: Blob, filename: string): Promise<void> {
  try {
    if (localStorage.getItem(CAPTURE_DOWNLOADS_KEY) === '1') {
      const res = await fetch(`/api/dev/save-blob?name=${encodeURIComponent(filename)}`, {
        method: 'POST',
        body: blob,
      });
      if (res.ok) return;
    }
  } catch {
    // fall back to the classic anchor download
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [autosaveBoot] = useState(() => loadAutosavedProject());
  const [workspacesByStyle, setWorkspacesByStyle] = useState<Partial<Record<VideoStyleId, StudioProject>>>(() => {
    const initial: Partial<Record<VideoStyleId, StudioProject>> = {
      'djida-boutique': getDefaultPresetForStyle('djida-boutique'),
      'djida-store': getDefaultPresetForStyle('djida-store'),
      'renaitre-association': getDefaultPresetForStyle('renaitre-association'),
      'cabinet-hc': getDefaultPresetForStyle('cabinet-hc'),
      'cabinet-hc-light': getDefaultPresetForStyle('cabinet-hc-light'),
      'agence-showcase': getDefaultPresetForStyle('agence-showcase'),
      'troiscoups-ui': getDefaultPresetForStyle('troiscoups-ui'),
    };
    if (autosaveBoot) initial[autosaveBoot.project.styleId] = autosaveBoot.project;
    return initial;
  });
  const [project, setProject] = useState<StudioProject>(
    () => autosaveBoot?.project ?? getDefaultPresetForStyle('djida-boutique')
  );
  const [savedProjects, setSavedProjects] = useState<StudioProject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as StudioProject[];
      return Array.isArray(parsed) ? parsed.map((p) => sanitizeProjectDeadBlobs(p).project) : [];
    } catch (err) {
      console.warn('[Studio Motion HC] Projets sauvegardés illisibles.', err);
      return [];
    }
  });
  const [autosaveError, setAutosaveError] = useState<string | null>(null);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [storageNotice, setStorageNotice] = useState<string | null>(() =>
    autosaveBoot?.lostBlobMedia ? localMediaUnavailableMessage() : null
  );

  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [soundOn, setSoundOn] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  // Transcription / sous-titres désactivés par défaut : la vidéo reste propre,
  // le bouton « Sous-titres » du dock permet de les réactiver à la demande.
  const [showSubtitles, setShowSubtitles] = useState(false);
  const [exportResolution, setExportResolution] = useState<ExportResolutionId>('1080p');

  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [isExportingWav, setIsExportingWav] = useState(false);
  const [isExportingVoiceWav, setIsExportingVoiceWav] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [codeModalStyleId, setCodeModalStyleId] = useState<VideoStyleId | null>(null);
  const [isSceneLibraryOpen, setIsSceneLibraryOpen] = useState(false);
  const [copiedSceneBundle, setCopiedSceneBundle] = useState<CopiedSceneBundle | null>(null);
  const [exportProgress, setExportProgress] = useState<StudioExportProgress>({
    time: 0,
    total: 45,
    percent: 0,
    stageLabel: 'Préparation…',
  });
  const [exportError, setExportError] = useState<string | null>(null);

  const exportPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const bootProjectRef = useRef<StudioProject | null>(autosaveBoot?.project ?? null);
  const bootSavedProjectsRef = useRef<StudioProject[]>(savedProjects);

  const { slots, totalDuration } = useMemo(() => computeTimeline(project), [project]);

  // Sync audio mood & 3-bus mix when project changes
  useEffect(() => {
    soundEngine.setMood(project.audioMood);
    soundEngine.setMixConfig({ ...DEFAULT_AUDIO_MIX, ...project.audioMix });
  }, [project.audioMood, project.audioMix]);

  // Keep time within bounds if duration changes
  useEffect(() => {
    if (timeRef.current >= totalDuration) {
      timeRef.current = 0;
      setTime(0);
      soundEngine.reset(0);
    }
  }, [totalDuration]);

  // Restaure les pistes audio persistées en IndexedDB du projet repris au démarrage
  useEffect(() => {
    const bootProject = bootProjectRef.current;
    if (!bootProject || !hasIdbRefsInProject(bootProject)) return;
    let cancelled = false;
    void (async () => {
      try {
        const { project: hydrated, missing } = await hydrateProjectAudio(bootProject);
        if (cancelled) return;
        const audioChanged = hydrated.audioMix !== bootProject.audioMix;
        const sceneChanged = hydrated.motionScene !== bootProject.motionScene;
        if (audioChanged || sceneChanged) {
          // Ne remplace chaque partie que si l'utilisateur ne l'a pas déjà modifiée entre-temps.
          setProject((prev) => {
            const audioOk = !audioChanged || prev.audioMix === bootProject.audioMix;
            const sceneOk = !sceneChanged || prev.motionScene === bootProject.motionScene;
            if (!audioOk && !sceneOk) return prev;
            return {
              ...prev,
              ...(audioOk && audioChanged ? { audioMix: hydrated.audioMix } : {}),
              ...(sceneOk && sceneChanged ? { motionScene: hydrated.motionScene } : {}),
            };
          });
          setWorkspacesByStyle((prev) => {
            const current = prev[hydrated.styleId];
            if (!current) return prev;
            const audioOk = !audioChanged || current.audioMix === bootProject.audioMix;
            const sceneOk = !sceneChanged || current.motionScene === bootProject.motionScene;
            if (!audioOk && !sceneOk) return prev;
            return {
              ...prev,
              [hydrated.styleId]: {
                ...current,
                ...(audioOk && audioChanged ? { audioMix: hydrated.audioMix } : {}),
                ...(sceneOk && sceneChanged ? { motionScene: hydrated.motionScene } : {}),
              },
            };
          });
        }
        if (missing > 0) setStorageNotice(localMediaUnavailableMessage(missing));
      } catch (err) {
        console.warn('[Studio Motion HC] Restauration des médias locaux impossible.', err);
        if (!cancelled) setStorageNotice(localMediaUnavailableMessage());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Restaure les pistes audio IndexedDB des projets sauvegardés (chargés depuis localStorage)
  useEffect(() => {
    const pending = bootSavedProjectsRef.current.filter(hasIdbRefsInProject);
    if (pending.length === 0) return;
    let cancelled = false;
    void (async () => {
      let missing = 0;
      const hydratedById = new Map<string, StudioProject>();
      for (const item of pending) {
        try {
          const { project: hydrated, missing: itemMissing } = await hydrateProjectAudio(item);
          hydratedById.set(item.id, hydrated);
          missing += itemMissing;
        } catch (err) {
          console.warn('[Studio Motion HC] Restauration d’un projet sauvegardé impossible.', err);
        }
      }
      if (cancelled) return;
      if (hydratedById.size > 0) {
        setSavedProjects((prev) => prev.map((item) => hydratedById.get(item.id) ?? item));
      }
      if (missing > 0) setStorageNotice(localMediaUnavailableMessage(missing));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Autosave du projet en cours (survit au rafraîchissement de l'onglet).
  // Les pistes audio locales (`blob:`) sont stockées dans IndexedDB puis référencées en `idb://`.
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const { project: storedProject, stripped } = await prepareProjectAudioForStorage(project);
          if (cancelled) return;
          const envelope: AutosaveEnvelope = {
            version: 1,
            savedAt: Date.now(),
            project: storedProject,
            lostBlobMedia: stripped > 0,
          };
          localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(envelope));
          if (cancelled) return;
          setAutosaveError(null);
          if (stripped > 0) setStorageNotice(localMediaNotPersistedMessage(stripped));
        } catch (err) {
          if (cancelled) return;
          console.warn('[Studio Motion HC] Sauvegarde automatique impossible.', err);
          setAutosaveError(
            'Sauvegarde automatique impossible : le stockage du navigateur est plein ou bloqué. Enregistrez votre projet ou allégez les médias importés avant de fermer l’onglet.'
          );
        }
      })();
    }, AUTOSAVE_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [project]);

  // Avertit avant fermeture si l'autosave a échoué ou si un export est en cours
  const hasActiveExport = isExportingVideo || isExportingWav || isExportingVoiceWav || isExportingZip;
  useEffect(() => {
    if (!autosaveError && !hasActiveExport) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [autosaveError, hasActiveExport]);

  // Unlock Web Audio on first gesture
  useEffect(() => {
    const unlock = () => {
      if (soundOn) {
        const running = soundEngine.unlock();
        if (running) setAudioUnlocked(true);
        else setTimeout(() => setAudioUnlocked(soundEngine.isRunning()), 60);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [soundOn]);

  // 60fps animation loop
  useEffect(() => {
    if (!isPlaying || isExportingVideo) {
      soundEngine.stopActiveBuffers();
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000) * speed;
      lastFrameRef.current = now;

      const prevT = timeRef.current;
      let nextT = prevT + dt;
      if (nextT >= totalDuration) {
        nextT = 0;
        soundEngine.reset(0);
      } else {
        soundEngine.syncTime(prevT, nextT, true, slots);
      }

      if (soundOn && !audioUnlocked && soundEngine.isRunning()) {
        setAudioUnlocked(true);
      }

      timeRef.current = nextT;
      setTime(nextT);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, totalDuration, slots, isExportingVideo, soundOn, audioUnlocked]);

  // Spacebar shortcut when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.code === 'Space' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !isExportingVideo) {
        e.preventDefault();
        soundEngine.unlock();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExportingVideo]);

  const seekTo = useCallback(
    (target: number, autoPlay = false) => {
      soundEngine.unlock();
      const clamped = Math.max(0, Math.min(totalDuration, target));
      timeRef.current = clamped;
      soundEngine.reset(clamped);
      setTime(clamped);
      if (autoPlay) setIsPlaying(true);
    },
    [totalDuration]
  );

  const toggleSound = useCallback(() => {
    soundEngine.unlock();
    setSoundOn((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      setAudioUnlocked(next && soundEngine.isRunning());
      return next;
    });
  }, []);

  const handleLoadPreset = useCallback(async (preset: StudioProject) => {
    let loaded: StudioProject = preset;
    if (hasIdbRefsInProject(loaded)) {
      try {
        const { project: hydrated, missing } = await hydrateProjectAudio(loaded);
        loaded = hydrated;
        if (missing > 0) setStorageNotice(localMediaUnavailableMessage(missing));
      } catch (err) {
        console.warn('[Studio Motion HC] Restauration des médias locaux du projet impossible.', err);
        setStorageNotice(localMediaUnavailableMessage());
      }
    }
    const normalized: StudioProject = {
      ...loaded,
      audioMix: { ...DEFAULT_AUDIO_MIX, ...loaded.audioMix },
    };
    setWorkspacesByStyle((prev) => ({
      ...prev,
      [project.styleId]: project,
      [normalized.styleId]: normalized,
    }));
    setProject(normalized);
    timeRef.current = 0;
    soundEngine.reset(0);
    setTime(0);
    setIsPlaying(true);
  }, [project]);

  const handleSwitchWorkspace = useCallback(
    (targetStyleId: VideoStyleId) => {
      if (targetStyleId === project.styleId) return;
      const savedCurrent = project;
      const nextProj =
        workspacesByStyle[targetStyleId] ?? getDefaultPresetForStyle(targetStyleId);
      setWorkspacesByStyle((prev) => ({
        ...prev,
        [savedCurrent.styleId]: savedCurrent,
        [targetStyleId]: nextProj,
      }));
      setProject(nextProj);
      timeRef.current = 0;
      soundEngine.reset(0);
      setTime(0);
      setIsPlaying(true);
    },
    [project, workspacesByStyle]
  );

  const handleResetWorkspace = useCallback((targetStyleId: VideoStyleId) => {
    const fresh = getDefaultPresetForStyle(targetStyleId);
    setWorkspacesByStyle((prev) => ({
      ...prev,
      [targetStyleId]: fresh,
    }));
    setProject(fresh);
    timeRef.current = 0;
    soundEngine.reset(0);
    setTime(0);
    setIsPlaying(true);
  }, []);

  const handleSaveProject = useCallback(async () => {
    const copyId = project.id.startsWith('saved-') ? project.id : `saved-${Date.now()}`;
    // Copie en mémoire : garde les URLs `blob:` vivantes pour la session en cours.
    const liveCopy: StudioProject = { ...project, id: copyId };
    // Au-delà de 15 projets, les plus anciens sont oubliés : on nettoie la liste avant d'écrire.
    const next = [liveCopy, ...savedProjects.filter((p) => p.id !== copyId)].slice(0, 15);
    try {
      let stripped = 0;
      const preparedCopy = await prepareProjectAudioForStorage(liveCopy);
      stripped += preparedCopy.stripped;
      const persistedCopy = { ...preparedCopy.project, id: copyId };
      const persistedList = [persistedCopy];
      for (const item of next.slice(1)) {
        const preparedItem = await prepareProjectAudioForStorage(item);
        stripped += preparedItem.stripped;
        persistedList.push(preparedItem.project);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedList));
      setSavedProjects(next);
      setSavedError(null);
      if (stripped > 0) setStorageNotice(localMediaNotPersistedMessage(stripped));
    } catch (err) {
      console.warn('[Studio Motion HC] Enregistrement du projet impossible.', err);
      setSavedError(
        'Enregistrement impossible : le stockage du navigateur est plein ou bloqué. Le projet n’a pas été ajouté aux projets sauvegardés.'
      );
    }
  }, [project, savedProjects]);

  const handleDeleteSaved = useCallback(async (id: string) => {
    const next = savedProjects.filter((p) => p.id !== id);
    try {
      const persistedList = await persistSavedList(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedList));
      setSavedProjects(next);
      setSavedError(null);
    } catch (err) {
      console.warn('[Studio Motion HC] Suppression du projet sauvegardé impossible.', err);
      setSavedError('Suppression impossible : le stockage du navigateur est indisponible.');
    }
  }, [savedProjects]);

  const handleDownloadWav = useCallback(async () => {
    if (isExportingWav) return;
    setIsExportingWav(true);
    setExportError(null);
    try {
      const wavBlob = await soundEngine.renderWavBlob(
        totalDuration,
        project.audioMood,
        slots,
        { ...DEFAULT_AUDIO_MIX, ...project.audioMix }
      );
      const safe = project.companyName.toLowerCase().replace(/[^a-z0-9]+/gi, '_') || 'audio';
      triggerBlobDownload(wavBlob, `${safe}_audio.wav`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Erreur lors du rendu audio.');
    } finally {
      setIsExportingWav(false);
    }
  }, [isExportingWav, totalDuration, project.audioMood, project.audioMix, project.companyName, slots]);

  const hasAnyVoice = Boolean(
    project.audioMix?.voiceUrl ||
      (project.audioMix?.voiceClips && project.audioMix.voiceClips.some((c) => !c.muted))
  );

  const handleDownloadVoiceWav = useCallback(async () => {
    if (isExportingVoiceWav) return;
    setIsExportingVoiceWav(true);
    setExportError(null);
    try {
      const wavBlob = await soundEngine.renderVoiceOnlyWavBlob(totalDuration, {
        ...DEFAULT_AUDIO_MIX,
        ...project.audioMix,
      });
      const safe = project.companyName.toLowerCase().replace(/[^a-z0-9]+/gi, '_') || 'voix_off';
      triggerBlobDownload(wavBlob, `${safe}_voix_off.wav`);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Aucune voix off active à télécharger.'
      );
    } finally {
      setIsExportingVoiceWav(false);
    }
  }, [isExportingVoiceWav, totalDuration, project.audioMix, project.companyName]);

  const handleExportSourceZip = useCallback(async () => {
    if (isExportingZip) return;
    setIsExportingZip(true);
    setExportError(null);
    try {
      const { blob, filename } = await exportStudioSourceZip();
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Erreur lors de la création du ZIP.');
    } finally {
      setIsExportingZip(false);
    }
  }, [isExportingZip]);

  const handleInsertTemplateScene = useCallback(
    (scene: ExtraSceneItem, overlays: CanvasOverlayItem[]) => {
      const seq = getNormalizedSequence(project);
      const nextSeq = [...seq];
      const ctaIdx = nextSeq.indexOf('builtin:cta');
      if (ctaIdx >= 0) nextSeq.splice(ctaIdx, 0, scene.uid);
      else nextSeq.push(scene.uid);

      const nextProject: StudioProject = {
        ...project,
        extraScenes: [...(project.extraScenes ?? []), scene],
        sceneSequence: nextSeq,
        overlays: overlays.length > 0 ? [...(project.overlays ?? []), ...overlays] : project.overlays,
      };
      setProject(nextProject);

      const { slots: nextSlots } = computeTimeline(nextProject);
      const inserted = nextSlots.find((s) => s.uid === scene.uid);
      const targetTime = inserted ? inserted.start + 0.35 : 0;
      timeRef.current = targetTime;
      soundEngine.reset(targetTime);
      setTime(targetTime);
      setIsPlaying(false);
    },
    [project]
  );

  const handleGenerateTroiscoupsVoice = useCallback(
    async (forceRefresh = false, overrideProject?: StudioProject) => {
      const targetProject = overrideProject ?? project;
      const timeline = computeTimeline(targetProject);
      setIsGeneratingVoice(true);
      setVoiceError(null);
      try {
        const res = await generateSynchronizedTroiscoupsVoice({
          project: targetProject,
          slots: timeline.slots,
          totalDuration: timeline.totalDuration,
          forceRefresh,
        });
        await Promise.all(
          res.voiceClips.map((c) => soundEngine.preloadAudioUrl(c.audioUrl))
        );
        setProject((prev) => {
          const base = prev.id === targetProject.id ? prev : targetProject;
          return {
            ...base,
            audioMix: {
              ...DEFAULT_AUDIO_MIX,
              ...base.audioMix,
              sfxEnabled: true,
              sfxPack: base.audioMix?.sfxPack ?? 'troiscoups',
              voiceUrl: res.voiceUrl,
              voiceName: res.voiceName,
              voiceDelaySec: 0,
              duckMusicOnVoice: true,
              syncVoiceToVideo: false,
              voicePlacements: res.placements,
              voiceClips: res.voiceClips,
            },
          };
        });
        soundEngine.reset(timeRef.current);
      } catch (err) {
        setVoiceError(
          err instanceof Error
            ? err.message
            : 'Impossible de générer la voix pour le moment.'
        );
      } finally {
        setIsGeneratingVoice(false);
      }
    },
    [project]
  );

  const handleChangeDuration = useCallback(
    (dur: 30 | 45) => {
      if (project.durationSec === dur) return;
      setProject((p) => ({ ...p, durationSec: dur }));
    },
    [project.durationSec]
  );

  const handleStartVideoExport = useCallback(async () => {
    if (isExportingVideo) return;
    setExportError(null);
    setIsPlaying(false);
    setIsExportingVideo(true);
    setExportProgress({
      time: 0,
      total: totalDuration,
      percent: 0,
      stageLabel: 'Initialisation du rendu…',
    });

    const controller = new AbortController();
    exportAbortRef.current = controller;
    await new Promise((r) => setTimeout(r, 80));

    try {
      const result = await exportStudioProjectVideo({
        project,
        includeSubtitles: showSubtitles,
        previewCanvas: exportPreviewCanvasRef.current,
        onProgress: (p) => setExportProgress(p),
        signal: controller.signal,
        resolution: exportResolution,
      });
      triggerBlobDownload(result.blob, result.filename);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setExportError(err instanceof Error ? err.message : 'Impossible d’exporter la vidéo.');
      }
    } finally {
      exportAbortRef.current = null;
      setIsExportingVideo(false);
    }
  }, [isExportingVideo, totalDuration, project, showSubtitles, exportResolution]);

  const activeSlot = useMemo(() => {
    for (let i = slots.length - 1; i >= 0; i--) {
      if (time >= slots[i].start) return slots[i];
    }
    return slots[0];
  }, [slots, time]);

  const activeStyleMeta = VIDEO_STYLES.find((s) => s.id === project.styleId) ?? VIDEO_STYLES[0];

  return (
    <div className="min-h-screen bg-[#090708] text-zinc-100 flex flex-col">
      {/* Studio Top Bar */}
      <header className="w-full border-b border-white/10 bg-[#0f0c0e] px-5 py-2 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src="/brand/hd-creative-house-light.png"
            alt="HD Creative House"
            title="HD Creative House — Studio Motion"
            className="h-11 w-auto shrink-0 select-none"
            draggable={false}
          />
          <span className="hidden md:flex items-center gap-2.5 pl-4 border-l border-white/10 min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#f090bc] whitespace-nowrap">
              Studio Motion
            </span>
            <span className="text-xs text-zinc-500 truncate">
              {project.companyName} · {activeStyleMeta.name}
            </span>
          </span>
        </div>

        {/* Aspect Ratio & Duration Switchers */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5">
            {(['16:9', '9:16', '1:1'] as AspectRatioId[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setProject((p) => ({ ...p, aspectRatio: ratio }))}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  project.aspectRatio === ratio
                    ? 'bg-[#f090bc] text-zinc-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5">
            {([30, 45] as const).map((dur) => (
              <button
                key={dur}
                type="button"
                onClick={() => handleChangeDuration(dur)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  project.durationSec === dur
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {dur}s
              </button>
            ))}
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-white/5"
            title="Définition de l’export MP4 : 1080p (Full HD) ou 4K UHD"
          >
            {(['1080p', '4k'] as ExportResolutionId[]).map((res) => (
              <button
                key={res}
                type="button"
                onClick={() => setExportResolution(res)}
                aria-pressed={exportResolution === res}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  exportResolution === res
                    ? 'bg-[#f090bc] text-zinc-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {res === '4k' ? '4K' : '1080p'}
              </button>
            ))}
          </div>
        </div>

        {/* Export Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCodeModalStyleId(project.styleId)}
            title="Voir uniquement le code du modèle de cette vidéo"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5 text-[#f090bc]" />
            <span>Code modèle</span>
          </button>
          <button
            type="button"
            onClick={handleExportSourceZip}
            disabled={isExportingZip}
            title="Télécharger le code complet du studio pour VS Code"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{isExportingZip ? 'Archive…' : 'Studio VS Code'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadVoiceWav}
            disabled={isExportingVoiceWav || !hasAnyVoice}
            title={
              hasAnyVoice
                ? 'Télécharger uniquement la voix off (.wav) sans musique ni effets'
                : 'Générez, enregistrez au micro ou importez d’abord une voix off'
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-emerald-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
          >
            <Mic className="w-3.5 h-3.5 text-emerald-300" />
            <span>{isExportingVoiceWav ? 'Voix…' : 'Voix .wav'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadWav}
            disabled={isExportingWav}
            title="Télécharger l’audio complet (Musique + Effets + Voix)"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Music className="w-3.5 h-3.5" />
            <span>{isExportingWav ? 'Rendu…' : 'Audio .wav'}</span>
          </button>
          <button
            type="button"
            onClick={handleStartVideoExport}
            disabled={isExportingVideo}
            title={
              exportResolution === '4k'
                ? 'Exporter en MP4 4K UHD (3840×2160 max) — plus lent, nécessite WebCodecs 4K ou un repli MediaRecorder'
                : 'Exporter en MP4 Full HD 1080p'
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exporter MP4{exportResolution === '4k' ? ' · 4K' : ''}</span>
          </button>
        </div>
      </header>

      {/* Main 2-Column Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left: Zero-Timeline Instant Editor */}
        <StudioSidebar
          project={project}
          slots={slots}
          savedProjects={savedProjects}
          copiedBundle={copiedSceneBundle}
          isExportingZip={isExportingZip}
          isGeneratingVoice={isGeneratingVoice}
          voiceError={voiceError}
          onChange={setProject}
          onLoadPreset={handleLoadPreset}
          onSwitchWorkspace={handleSwitchWorkspace}
          onResetWorkspace={handleResetWorkspace}
          onSaveProject={handleSaveProject}
          onDeleteSaved={handleDeleteSaved}
          onJumpToScene={(s) => seekTo(s, false)}
          onCopyBundle={setCopiedSceneBundle}
          onOpenSceneLibrary={() => setIsSceneLibraryOpen(true)}
          onExportSourceZip={handleExportSourceZip}
          onOpenTemplateCode={(styleId) => setCodeModalStyleId(styleId)}
          onGenerateTroiscoupsVoice={handleGenerateTroiscoupsVoice}
        />

        {/* Right: Live 60fps WYSIWYG Preview Stage */}
        <main className="flex-1 flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-[#070607] min-w-0">
          {(autosaveError || savedError || storageNotice) && (
            <div className="mb-3 space-y-2">
              {autosaveError && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl bg-amber-950/60 border border-amber-500/40 text-sm text-amber-100 flex items-start justify-between gap-4"
                >
                  <span>{autosaveError}</span>
                  <button
                    type="button"
                    onClick={() => setAutosaveError(null)}
                    className="text-xs underline shrink-0 cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              )}
              {savedError && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-sm text-red-200 flex items-start justify-between gap-4"
                >
                  <span>{savedError}</span>
                  <button
                    type="button"
                    onClick={() => setSavedError(null)}
                    className="text-xs underline shrink-0 cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              )}
              {storageNotice && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl bg-sky-950/50 border border-sky-500/40 text-sm text-sky-100 flex items-start justify-between gap-4"
                >
                  <span>{storageNotice}</span>
                  <button
                    type="button"
                    onClick={() => setStorageNotice(null)}
                    className="text-xs underline shrink-0 cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              )}
            </div>
          )}
          {exportError && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-sm text-red-200 flex items-center justify-between">
              <span>{exportError}</span>
              <button
                type="button"
                onClick={() => setExportError(null)}
                className="text-xs underline ml-4 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Centered Direct-Edit Canvas Stage */}
          <div className="flex-1 flex flex-col items-center justify-center min-h-[340px] relative">
            <div className="relative flex flex-col items-center justify-center w-full max-w-[960px]">
              <CanvasDirectEditor
                project={project}
                slots={slots}
                activeSlot={activeSlot}
                time={time}
                showSubtitles={showSubtitles}
                isPlaying={isPlaying}
                onChange={setProject}
                onPauseForEdit={() => setIsPlaying(false)}
                onSeek={(target) => {
                  setIsPlaying(false);
                  seekTo(target, false);
                }}
                onOpenSceneLibrary={() => setIsSceneLibraryOpen(true)}
                onUnlockSound={() => {
                  if (soundOn && !audioUnlocked) {
                    soundEngine.unlock();
                    setAudioUnlocked(true);
                  }
                }}
              />

              {soundOn && !audioUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    setAudioUnlocked(true);
                  }}
                  className="absolute top-14 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 hover:bg-black/90 border border-[#f090bc]/50 text-xs font-semibold text-[#fbc7df] backdrop-blur-md cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Activer le son</span>
                </button>
              )}
            </div>
          </div>

          <BottomTimelineDock
            project={project}
            slots={slots}
            activeSlot={activeSlot}
            time={time}
            totalDuration={totalDuration}
            isPlaying={isPlaying}
            speed={speed}
            soundOn={soundOn}
            showSubtitles={showSubtitles}
            isGeneratingVoice={isGeneratingVoice}
            voiceError={voiceError}
            onChange={setProject}
            onTogglePlay={() => {
              soundEngine.unlock();
              setIsPlaying((p) => !p);
            }}
            onSeek={seekTo}
            onToggleSpeed={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
            onToggleSubtitles={() => setShowSubtitles((s) => !s)}
            onToggleSound={toggleSound}
            onGenerateVoice={() => {
              soundEngine.unlock();
              void handleGenerateTroiscoupsVoice(false);
            }}
          />
        </main>
      </div>

      {/* Video + Audio Export Modal */}
      {isExportingVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-[680px] rounded-2xl bg-[#120f11] border border-white/15 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Exportation MP4 {exportResolution === '4k' ? '4K UHD' : 'Full HD 1080p'} + audio ({project.aspectRatio})
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Rendu synchronisé avec la bande sonore « {project.audioMood} » ({totalDuration}s)
                  {project.motionScene?.enabled ? ' · moteur Motion 3D inclus' : ''}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Annuler"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-white/10 bg-black mb-5 flex items-center justify-center max-h-[380px]">
              <canvas
                ref={exportPreviewCanvasRef}
                className="max-h-[380px] max-w-full w-auto h-auto block"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-zinc-300">{exportProgress.stageLabel}</span>
                <span className="text-[#f090bc]">
                  {formatTimecode(exportProgress.time)} / {formatTimecode(exportProgress.total)} ·{' '}
                  {Math.round(exportProgress.percent)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#f090bc] to-[#fbc7df] transition-all duration-150"
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
              >
                Annuler l’export
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Isolated Template Code Modal */}
      <TemplateCodeModal
        isOpen={codeModalStyleId !== null}
        initialStyleId={codeModalStyleId ?? project.styleId}
        project={project}
        onClose={() => setCodeModalStyleId(null)}
      />

      {/* Scene Template Library Modal */}
      <SceneLibraryModal
        isOpen={isSceneLibraryOpen}
        project={project}
        onClose={() => setIsSceneLibraryOpen(false)}
        onCopyTemplate={(scene, overlays) => setCopiedSceneBundle({ scene, overlays })}
        onInsertTemplate={handleInsertTemplateScene}
      />
    </div>
  );
}
