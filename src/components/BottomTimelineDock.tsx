import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Captions,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Download,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EXTRACTED_SFX_LIBRARY,
  HC_EDITORIAL_SFX_LIBRARY,
  soundEngine,
} from '@/src/audio/soundEngine';
import { DEFAULT_AUDIO_MIX } from '@/src/data/presets';
import {
  AudioMixConfig,
  AudioMoodId,
  BuiltinSceneKey,
  ColorFilterId,
  ComputedSceneSlot,
  SceneTransitionId,
  SceneVisualEffectsOverride,
  SfxPackId,
  StudioProject,
  TimelineSfxEvent,
  TimelineSfxType,
  VoiceClipItem,
} from '@/src/types/studio';

interface BottomTimelineDockProps {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  activeSlot: ComputedSceneSlot;
  time: number;
  totalDuration: number;
  isPlaying: boolean;
  speed: 1 | 1.5;
  soundOn: boolean;
  showSubtitles: boolean;
  isGeneratingVoice: boolean;
  voiceError: string | null;
  onChange: (updater: (prev: StudioProject) => StudioProject) => void;
  onTogglePlay: () => void;
  onSeek: (targetSec: number, autoPlay?: boolean) => void;
  onToggleSpeed: () => void;
  onToggleSubtitles: () => void;
  onToggleSound: () => void;
  onGenerateVoice: () => void;
}

const SFX_PALETTE: { type: TimelineSfxType; label: string }[] = [
  { type: 'whoosh', label: 'Whoosh' },
  { type: 'impact', label: 'Impact' },
  { type: 'pop', label: 'Pop' },
  { type: 'click', label: 'Switch' },
  { type: 'chime', label: 'Cloche' },
  { type: 'type', label: 'Clavier' },
  { type: 'reveal', label: 'Révélation' },
  { type: 'riser', label: 'Riser' },
  { type: 'alert', label: 'Alerte' },
];

const TRANSITIONS: { id: SceneTransitionId; label: string }[] = [
  { id: 'cut', label: 'Cut direct' },
  { id: 'fade', label: 'Fondu' },
  { id: 'zoom-in', label: 'Zoom ciné' },
  { id: 'slide-left', label: 'Glissement' },
  { id: 'wipe', label: 'Volet' },
];

const SCENE_FILTERS: { id: ColorFilterId; label: string }[] = [
  { id: 'none', label: 'Aucun' },
  { id: 'warm-gold', label: 'Or Chaud' },
  { id: 'cool-tech', label: 'Tech Froid' },
  { id: 'high-contrast', label: 'Contraste +' },
  { id: 'noir', label: 'Noir & Blanc' },
];

const AUDIO_MOOD_OPTIONS: { id: AudioMoodId; label: string }[] = [
  { id: 'troiscoups-lounge', label: 'Troiscoups Lounge' },
  { id: 'corporate-pulse', label: 'Corporate Pulse' },
  { id: 'prestige-piano', label: 'Prestige Feutré' },
  { id: 'urban-impact', label: 'Impact Urbain' },
  { id: 'minimal-ambient', label: 'Data Minimal' },
  { id: 'afro-groove', label: 'Afro Groove' },
  { id: 'cinematic-rise', label: 'Cinéma Épique' },
];

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

async function measureAudioDuration(url: string): Promise<number> {
  try {
    const buf = await soundEngine.preloadAudioUrl(url);
    if (buf && Number.isFinite(buf.duration) && buf.duration > 0.1) {
      return Number(buf.duration.toFixed(2));
    }
  } catch {
    // ignore
  }
  return 4;
}

export function BottomTimelineDock({
  project,
  slots,
  activeSlot,
  time,
  totalDuration,
  isPlaying,
  speed,
  soundOn,
  showSubtitles,
  isGeneratingVoice,
  voiceError,
  onChange,
  onTogglePlay,
  onSeek,
  onToggleSpeed,
  onToggleSubtitles,
  onToggleSound,
  onGenerateVoice,
}: BottomTimelineDockProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [zoom, setZoom] = useState<1 | 1.5 | 2>(1);
  const [inspectorTab, setInspectorTab] = useState<'scene' | 'voice' | 'sfx' | 'music'>('scene');
  const [selectedSceneUid, setSelectedSceneUid] = useState<string>(activeSlot.uid);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);
  const [selectedSfxId, setSelectedSfxId] = useState<string | null>(null);

  // Mic recording inside bottom Voix track
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isDownloadingVoice, setIsDownloadingVoice] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const micTimerRef = useRef<number | null>(null);
  const recordStartTimelineRef = useRef<number>(0);

  const trackAreaRef = useRef<HTMLDivElement | null>(null);

  const audioMix: AudioMixConfig = useMemo(
    () => ({ ...DEFAULT_AUDIO_MIX, ...project.audioMix }),
    [project.audioMix]
  );

  // Normalize voice clips so both multi-clip and legacy single voice track appear cleanly on track
  const voiceClips: VoiceClipItem[] = useMemo(() => {
    if (audioMix.voiceClips && audioMix.voiceClips.length > 0) {
      return audioMix.voiceClips;
    }
    if (audioMix.voiceUrl) {
      return [
        {
          id: 'legacy-voice',
          name: audioMix.voiceName || 'Voix principale',
          audioUrl: audioMix.voiceUrl,
          startSec: audioMix.voiceDelaySec ?? 0,
          durationSec: Math.min(totalDuration, 8),
          volume: 1,
          muted: false,
        },
      ];
    }
    return [];
  }, [audioMix.voiceClips, audioMix.voiceUrl, audioMix.voiceName, audioMix.voiceDelaySec, totalDuration]);

  const customSfxEvents = audioMix.customSfxEvents ?? [];

  // Keep selectedSceneUid valid when slots change
  useEffect(() => {
    if (!slots.some((s) => s.uid === selectedSceneUid)) {
      setSelectedSceneUid(activeSlot.uid);
    }
  }, [slots, selectedSceneUid, activeSlot.uid]);

  useEffect(() => {
    return () => {
      if (micTimerRef.current) window.clearInterval(micTimerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  const updateAudioMix = useCallback(
    (patch: Partial<AudioMixConfig>) => {
      onChange((p) => ({
        ...p,
        audioMix: { ...DEFAULT_AUDIO_MIX, ...p.audioMix, ...patch },
      }));
    },
    [onChange]
  );

  const updateVoiceClips = useCallback(
    (updater: (curr: VoiceClipItem[]) => VoiceClipItem[]) => {
      onChange((p) => {
        const currMix = { ...DEFAULT_AUDIO_MIX, ...p.audioMix };
        const baseList: VoiceClipItem[] =
          currMix.voiceClips && currMix.voiceClips.length > 0
            ? currMix.voiceClips
            : currMix.voiceUrl
              ? [
                  {
                    id: 'legacy-voice',
                    name: currMix.voiceName || 'Voix principale',
                    audioUrl: currMix.voiceUrl,
                    startSec: currMix.voiceDelaySec ?? 0,
                    durationSec: 6,
                    volume: 1,
                    muted: false,
                  },
                ]
              : [];
        const nextList = updater(baseList);
        return {
          ...p,
          audioMix: {
            ...currMix,
            voiceClips: nextList,
            voiceUrl: nextList[0]?.audioUrl ?? null,
            voiceName: nextList[0]?.name ?? null,
          },
        };
      });
    },
    [onChange]
  );

  // Convert pointer clientX inside trackAreaRef to timeline second
  const clientXToTime = useCallback(
    (clientX: number): number => {
      const el = trackAreaRef.current;
      if (!el) return time;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      return Number((ratio * totalDuration).toFixed(2));
    },
    [time, totalDuration]
  );

  // Drag ruler / playhead
  const handleRulerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    onSeek(clientXToTime(e.clientX), false);
    const onMove = (ev: PointerEvent) => {
      onSeek(clientXToTime(ev.clientX), false);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag right edge of a Scene block to lengthen / shorten its weight smoothly
  const handleSceneResizeDown = (
    e: React.PointerEvent<HTMLDivElement>,
    slot: ComputedSceneSlot
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedSceneUid(slot.uid);
    setInspectorTab('scene');

    const startX = e.clientX;
    const trackW = trackAreaRef.current?.getBoundingClientRect().width ?? 800;
    const currentDur = Math.max(0.8, slot.end - slot.start);

    // Get baseline total weight across visible scenes
    const currentSlotRatio = currentDur / Math.max(1, totalDuration);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const deltaSec = (dx / Math.max(120, trackW)) * totalDuration;
      const nextDur = Math.max(1.2, Math.min(totalDuration * 0.65, currentDur + deltaSec));
      const scaleFactor = nextDur / Math.max(0.4, currentDur);
      const baseWeight =
        slot.key === 'extra' && slot.extraScene
          ? slot.extraScene.weight || 1
          : (project.builtinWeights?.[slot.key as BuiltinSceneKey] ?? (currentSlotRatio * 7.2));
      const nextWeight = Number(Math.max(0.3, Math.min(4.5, baseWeight * scaleFactor)).toFixed(2));

      onChange((p) => {
        if (slot.key === 'extra' && slot.extraScene) {
          return {
            ...p,
            extraScenes: (p.extraScenes ?? []).map((ex) =>
              ex.uid === slot.uid ? { ...ex, weight: nextWeight } : ex
            ),
          };
        }
        return {
          ...p,
          builtinWeights: {
            ...(p.builtinWeights ?? {}),
            [slot.key]: nextWeight,
          },
        };
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag a Voice clip horizontally along the timeline
  const handleVoiceDragDown = (
    e: React.PointerEvent<HTMLDivElement>,
    clip: VoiceClipItem
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedVoiceId(clip.id);
    setInspectorTab('voice');

    const startX = e.clientX;
    const origStart = clip.startSec;
    const trackW = trackAreaRef.current?.getBoundingClientRect().width ?? 800;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const deltaSec = (dx / Math.max(120, trackW)) * totalDuration;
      const nextStart = Number(
        Math.max(0, Math.min(totalDuration - 0.3, origStart + deltaSec)).toFixed(2)
      );
      updateVoiceClips((curr) =>
        curr.map((c) => (c.id === clip.id ? { ...c, startSec: nextStart } : c))
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag an SFX event marker horizontally along the timeline
  const handleSfxDragDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    evItem: TimelineSfxEvent
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedSfxId(evItem.id);
    setInspectorTab('sfx');
    soundEngine.previewSfx(
      evItem.type,
      audioMix.sfxPack ?? 'troiscoups',
      evItem.volume,
      evItem.audioUrl
    );

    const startX = e.clientX;
    const origTime = evItem.timeSec;
    const trackW = trackAreaRef.current?.getBoundingClientRect().width ?? 800;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const deltaSec = (dx / Math.max(120, trackW)) * totalDuration;
      const nextTime = Number(
        Math.max(0, Math.min(totalDuration - 0.05, origTime + deltaSec)).toFixed(2)
      );
      updateAudioMix({
        customSfxEvents: (audioMix.customSfxEvents ?? []).map((item) =>
          item.id === evItem.id ? { ...item, timeSec: nextTime } : item
        ),
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const triggerWavDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleDownloadFullVoiceWav = async () => {
    if (isDownloadingVoice) return;
    setMicError(null);
    setIsDownloadingVoice(true);
    try {
      const blob = await soundEngine.renderVoiceOnlyWavBlob(totalDuration, audioMix);
      const safe = (project.companyName || 'voix_off')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '_');
      triggerWavDownload(blob, `${safe}_voix_off.wav`);
    } catch (err) {
      setMicError(
        err instanceof Error ? err.message : 'Impossible de télécharger la voix off.'
      );
    } finally {
      setIsDownloadingVoice(false);
    }
  };

  const handleDownloadSelectedVoiceClipWav = async (clip: VoiceClipItem) => {
    if (isDownloadingVoice) return;
    setMicError(null);
    setIsDownloadingVoice(true);
    try {
      const blob = await soundEngine.renderSingleVoiceClipWavBlob(
        clip.audioUrl,
        (clip.volume ?? 1) * (audioMix.voiceVolume ?? 1)
      );
      const safe = clip.name.toLowerCase().replace(/[^a-z0-9]+/gi, '_') || 'clip_voix';
      triggerWavDownload(blob, `${safe}.wav`);
    } catch (err) {
      setMicError(
        err instanceof Error ? err.message : 'Impossible de télécharger ce clip voix.'
      );
    } finally {
      setIsDownloadingVoice(false);
    }
  };

  // Record mic clip directly at current playhead
  const startMicAtPlayhead = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Micro non supporté dans ce navigateur.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recordStartTimelineRef.current = Number(time.toFixed(2));
      const sceneAtStart = slots.find((s) => time >= s.start && time <= s.end) ?? activeSlot;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const dur = await measureAudioDuration(url);
        const newClip: VoiceClipItem = {
          id: `mic-${Date.now()}`,
          name: `Micro (${sceneAtStart.index}. ${sceneAtStart.title})`,
          audioUrl: url,
          startSec: recordStartTimelineRef.current,
          durationSec: dur,
          volume: 1.3,
          muted: false,
          sceneUid: sceneAtStart.uid,
        };
        updateVoiceClips((curr) => [...curr, newClip]);
        setSelectedVoiceId(newClip.id);
        setInspectorTab('voice');
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSec(0);
      const started = performance.now();
      micTimerRef.current = window.setInterval(() => {
        setRecordSec((performance.now() - started) / 1000);
      }, 100);
    } catch {
      setMicError('Accès micro refusé. Autorisez le microphone ou importez un fichier audio.');
    }
  };

  const stopMicAtPlayhead = () => {
    if (micTimerRef.current) {
      window.clearInterval(micTimerRef.current);
      micTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // Import MP3/WAV voice clip right at current playhead
  const handleImportVoiceClip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const dur = await measureAudioDuration(url);
    const newClip: VoiceClipItem = {
      id: `imp-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, ''),
      audioUrl: url,
      startSec: Number(time.toFixed(2)),
      durationSec: dur,
      volume: 1.2,
      muted: false,
      sceneUid: activeSlot.uid,
    };
    updateVoiceClips((curr) => [...curr, newClip]);
    setSelectedVoiceId(newClip.id);
    setInspectorTab('voice');
    e.target.value = '';
  };

  // Import custom background music
  const handleImportMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateAudioMix({
      musicSource: 'custom',
      customMusicUrl: url,
      customMusicName: file.name,
    });
    setInspectorTab('music');
    e.target.value = '';
  };

  // Add an SFX event right at current playhead
  const handleAddSfxAtPlayhead = (type: TimelineSfxType, label: string, audioUrl?: string) => {
    soundEngine.previewSfx(type, audioMix.sfxPack ?? 'troiscoups', 1, audioUrl);
    const ev: TimelineSfxEvent = {
      id: `sfx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timeSec: Number(Math.max(0, Math.min(totalDuration - 0.1, time)).toFixed(2)),
      type,
      volume: 1.15,
      label,
      ...(audioUrl ? { audioUrl } : {}),
    };
    updateAudioMix({
      sfxEnabled: true,
      customSfxEvents: [...(audioMix.customSfxEvents ?? []), ev],
    });
    setSelectedSfxId(ev.id);
    setInspectorTab('sfx');
  };

  // Automatically adapt scene weights to match natural voice clip durations (without ever speeding up voice!)
  const handleAdaptScenesToVoice = () => {
    if (voiceClips.length === 0) return;
    onChange((p) => {
      const nextBuiltin = { ...(p.builtinWeights ?? {}) };
      const nextExtras = [...(p.extraScenes ?? [])];
      for (const slot of slots) {
        const match = voiceClips.find((c) => c.sceneUid === slot.uid);
        if (!match) continue;
        const w = Number(Math.max(0.5, Math.min(4.0, (match.durationSec + 0.5) / 5)).toFixed(2));
        if (slot.key === 'extra' && slot.extraScene) {
          const idx = nextExtras.findIndex((x) => x.uid === slot.uid);
          if (idx >= 0) nextExtras[idx] = { ...nextExtras[idx], weight: w };
        } else {
          nextBuiltin[slot.key as BuiltinSceneKey] = w;
        }
      }
      return {
        ...p,
        builtinWeights: nextBuiltin,
        extraScenes: nextExtras,
      };
    });
  };

  const selectedSlot = slots.find((s) => s.uid === selectedSceneUid) ?? activeSlot;
  const selectedSceneFx: SceneVisualEffectsOverride =
    project.sceneEffects?.[selectedSlot.uid] ?? {};
  const selectedVoiceClip = voiceClips.find((c) => c.id === selectedVoiceId) ?? voiceClips[0] ?? null;
  const selectedSfx = customSfxEvents.find((s) => s.id === selectedSfxId) ?? customSfxEvents[0] ?? null;

  const updateSelectedSceneFx = (patch: Partial<SceneVisualEffectsOverride>) => {
    onChange((p) => ({
      ...p,
      sceneEffects: {
        ...(p.sceneEffects ?? {}),
        [selectedSlot.uid]: {
          ...(p.sceneEffects?.[selectedSlot.uid] ?? {}),
          ...patch,
        },
      },
    }));
  };

  const adjustSelectedSceneDuration = (deltaSec: number) => {
    const currDur = Math.max(0.8, selectedSlot.end - selectedSlot.start);
    const nextDur = Math.max(1.2, Math.min(totalDuration * 0.65, currDur + deltaSec));
    const ratio = nextDur / currDur;
    const baseWeight =
      selectedSlot.key === 'extra' && selectedSlot.extraScene
        ? selectedSlot.extraScene.weight || 1
        : (project.builtinWeights?.[selectedSlot.key as BuiltinSceneKey] ??
          (currDur / Math.max(1, totalDuration)) * 7.2);
    const nextW = Number(Math.max(0.3, Math.min(4.5, baseWeight * ratio)).toFixed(2));
    onChange((p) => {
      if (selectedSlot.key === 'extra' && selectedSlot.extraScene) {
        return {
          ...p,
          extraScenes: (p.extraScenes ?? []).map((ex) =>
            ex.uid === selectedSlot.uid ? { ...ex, weight: nextW } : ex
          ),
        };
      }
      return {
        ...p,
        builtinWeights: {
          ...(p.builtinWeights ?? {}),
          [selectedSlot.key]: nextW,
        },
      };
    });
  };

  // Time ruler tick marks every 5s
  const rulerTicks = useMemo(() => {
    const step = totalDuration <= 30 ? 3 : 5;
    const arr: number[] = [];
    for (let t = 0; t <= totalDuration + 0.01; t += step) {
      arr.push(Math.min(totalDuration, Number(t.toFixed(1))));
    }
    return arr;
  }, [totalDuration]);

  const playheadPct = (time / Math.max(0.1, totalDuration)) * 100;

  return (
    <section className="mt-4 w-full max-w-[1040px] mx-auto rounded-2xl bg-[#0e0b0d] border border-white/10 overflow-hidden select-none">
      {/* 1. Compact Transport + Track Mode Switcher */}
      <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#130f12]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] text-xs font-bold text-zinc-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSeek(0, true)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Recommencer au début"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <span className="font-mono text-xs text-zinc-300 tabular-nums whitespace-nowrap px-1">
            {formatTimecode(time)} / {formatTimecode(totalDuration)}
          </span>

          <button
            type="button"
            onClick={onToggleSpeed}
            className="px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 font-mono text-[11px] text-zinc-300 cursor-pointer tabular-nums"
          >
            {speed}×
          </button>
        </div>

        {/* Center Inspector Section Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.04]">
          {(
            [
              { id: 'scene', label: 'Scène & Effets', icon: Clapperboard },
              { id: 'voice', label: 'Voix & Micro', icon: Mic },
              { id: 'sfx', label: 'Effets Sonores', icon: Sparkles },
              { id: 'music', label: 'Musique', icon: Music },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = inspectorTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setInspectorTab(t.id);
                  if (!isExpanded) setIsExpanded(true);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white/15 text-[#fbc7df]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5">
          <div className="hidden sm:flex items-center gap-0.5 bg-white/5 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => (z === 2 ? 1.5 : 1))}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              title="Dézoomer la timeline"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 font-mono text-[10px] text-zinc-400 tabular-nums">{zoom}×</span>
            <button
              type="button"
              onClick={() => setZoom((z) => (z === 1 ? 1.5 : 2))}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              title="Zoomer la timeline"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleSubtitles}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
              showSubtitles
                ? 'bg-[#f090bc]/15 text-[#fbc7df]'
                : 'bg-white/5 text-zinc-400 hover:text-white'
            }`}
          >
            <Captions className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sous-titres</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
              soundOn
                ? 'bg-[#f090bc]/15 text-[#fbc7df]'
                : 'bg-white/5 text-zinc-400 hover:text-white'
            }`}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{soundOn ? 'Son' : 'Muet'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-medium text-zinc-300 cursor-pointer whitespace-nowrap"
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{isExpanded ? 'Réduire' : 'Pistes'}</span>
          </button>
        </div>
      </div>

      {/* 2. Contextual Track & Scene Effects Controls Bar */}
      {isExpanded && (
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#120f11] space-y-2">
          {inspectorTab === 'scene' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-white whitespace-nowrap">
                  {selectedSlot.index}. {selectedSlot.title}
                </span>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {selectedSlot.start.toFixed(1)}s–{selectedSlot.end.toFixed(1)}s (
                  {(selectedSlot.end - selectedSlot.start).toFixed(1)}s)
                </span>
                <div className="flex items-center gap-1 bg-white/5 rounded-md p-0.5">
                  <button
                    type="button"
                    onClick={() => adjustSelectedSceneDuration(-0.5)}
                    className="px-2 py-0.5 text-[11px] font-mono text-zinc-300 hover:text-white cursor-pointer"
                    title="Raccourcir cette scène"
                  >
                    −0.5s
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustSelectedSceneDuration(0.5)}
                    className="px-2 py-0.5 text-[11px] font-mono text-zinc-300 hover:text-white cursor-pointer"
                    title="Allonger cette scène"
                  >
                    +0.5s
                  </button>
                </div>
              </div>

              {/* Per-Scene Transition */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-400">Transition :</span>
                {TRANSITIONS.map((tr) => {
                  const curr = selectedSceneFx.transition ?? 'cut';
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => updateSelectedSceneFx({ transition: tr.id })}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                        curr === tr.id
                          ? 'bg-[#f090bc] text-zinc-950 font-bold'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {tr.label}
                    </button>
                  );
                })}
              </div>

              {/* Per-Scene Visual Effects */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-zinc-400 mr-1">Effets sur cette scène :</span>
                  {(
                    [
                      { key: 'particles', label: 'Particules' },
                      { key: 'lightLeak', label: 'Light Leak' },
                      { key: 'glitchBeat', label: 'Glitch' },
                      { key: 'confetti', label: 'Confetti' },
                      { key: 'vignette', label: 'Vignette' },
                      { key: 'borderFrame', label: 'Cadre Or' },
                      { key: 'grain', label: 'Grain Ciné' },
                    ] as const
                  ).map((fx) => {
                    const active = Boolean(selectedSceneFx[fx.key]);
                    return (
                      <button
                        key={fx.key}
                        type="button"
                        onClick={() => updateSelectedSceneFx({ [fx.key]: !active })}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                            : 'bg-white/5 text-zinc-400 hover:text-white border border-transparent'
                        }`}
                      >
                        {fx.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedSceneFx.colorFilter ?? project.effects?.colorFilter ?? 'none'}
                    onChange={(e) =>
                      updateSelectedSceneFx({ colorFilter: e.target.value as ColorFilterId })
                    }
                    className="px-2 py-1 rounded-md bg-[#191518] border border-white/10 text-[11px] text-zinc-200 focus:outline-none focus:border-[#f090bc]"
                  >
                    {SCENE_FILTERS.map((f) => (
                      <option key={f.id} value={f.id}>
                        Filtre : {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {inspectorTab === 'voice' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startMicAtPlayhead}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#dc1420] hover:bg-red-500 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Enregistrer Micro ici ({time.toFixed(1)}s)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopMicAtPlayhead}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-zinc-950 text-[11px] font-bold cursor-pointer whitespace-nowrap tabular-nums"
                    >
                      <Square className="w-3 h-3 fill-red-600 text-red-600" />
                      <span>Stop Micro ({recordSec.toFixed(1)}s)</span>
                    </button>
                  )}

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Importer Audio ici</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleImportVoiceClip}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={isGeneratingVoice}
                    onClick={onGenerateVoice}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-50 text-[11px] font-semibold text-[#fbc7df] cursor-pointer whitespace-nowrap"
                    title="Génère à vitesse naturelle 1.0× sans accélérer la voix (1 seule requête)"
                  >
                    <AudioLines className="w-3.5 h-3.5" />
                    <span>{isGeneratingVoice ? 'Synthèse…' : 'Voix IA 1× (1 req.)'}</span>
                  </button>

                  {voiceClips.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={handleAdaptScenesToVoice}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-[11px] font-semibold text-emerald-200 cursor-pointer whitespace-nowrap"
                        title="Ajuste la durée des scènes pour correspondre aux voix sans jamais accélérer la voix"
                      >
                        Adapter scènes aux voix
                      </button>
                      <button
                        type="button"
                        disabled={isDownloadingVoice}
                        onClick={handleDownloadFullVoiceWav}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#f090bc] hover:bg-[#fbc7df] disabled:opacity-50 text-[11px] font-bold text-zinc-950 cursor-pointer whitespace-nowrap"
                        title="Télécharger toute la piste voix off synchronisée en fichier .wav (sans musique ni SFX)"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {isDownloadingVoice ? 'Export…' : 'Télécharger Voix (.wav)'}
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {/* Global Voice Bus Volume */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400 whitespace-nowrap">
                    Volume Voix global :
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={audioMix.voiceVolume}
                    onChange={(e) => updateAudioMix({ voiceVolume: parseFloat(e.target.value) })}
                    className="w-24 accent-[#f090bc] cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-zinc-200 tabular-nums w-10 text-right">
                    {Math.round(audioMix.voiceVolume * 100)}%
                  </span>
                </div>
              </div>

              {(micError || voiceError) && (
                <p className="text-[11px] text-[#fbc7df]">{micError || voiceError}</p>
              )}

              {selectedVoiceClip && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5 border-t border-white/5 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-white truncate max-w-[200px]">
                      Clip : {selectedVoiceClip.name}
                    </span>
                    <span className="font-mono text-zinc-400 tabular-nums">
                      Début {selectedVoiceClip.startSec.toFixed(1)}s · Durée{' '}
                      {selectedVoiceClip.durationSec.toFixed(1)}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateVoiceClips((curr) =>
                          curr.map((c) =>
                            c.id === selectedVoiceClip.id
                              ? { ...c, startSec: Math.max(0, Number((c.startSec - 0.25).toFixed(2))) }
                              : c
                          )
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 font-mono text-zinc-300 cursor-pointer"
                    >
                      −0.25s
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateVoiceClips((curr) =>
                          curr.map((c) =>
                            c.id === selectedVoiceClip.id
                              ? {
                                  ...c,
                                  startSec: Math.min(
                                    totalDuration - 0.3,
                                    Number((c.startSec + 0.25).toFixed(2))
                                  ),
                                }
                              : c
                          )
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 font-mono text-zinc-300 cursor-pointer"
                    >
                      +0.25s
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-zinc-400">Volume clip :</span>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={selectedVoiceClip.volume}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        updateVoiceClips((curr) =>
                          curr.map((c) => (c.id === selectedVoiceClip.id ? { ...c, volume: v } : c))
                        );
                      }}
                      className="w-24 accent-[#f090bc] cursor-pointer"
                    />
                    <span className="font-mono text-[#fbc7df] tabular-nums w-10 text-right">
                      {Math.round(selectedVoiceClip.volume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateVoiceClips((curr) =>
                          curr.map((c) =>
                            c.id === selectedVoiceClip.id ? { ...c, muted: !c.muted } : c
                          )
                        )
                      }
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        selectedVoiceClip.muted
                          ? 'bg-[#f090bc]/20 text-[#fbc7df]'
                          : 'bg-white/10 text-zinc-200'
                      }`}
                    >
                      {selectedVoiceClip.muted ? 'Muet' : 'Actif'}
                    </button>
                    <button
                      type="button"
                      disabled={isDownloadingVoice}
                      onClick={() => handleDownloadSelectedVoiceClipWav(selectedVoiceClip)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-[#f090bc] hover:text-zinc-950 text-zinc-200 font-semibold cursor-pointer disabled:opacity-50"
                      title="Télécharger uniquement ce clip voix en .wav"
                    >
                      <Download className="w-3 h-3" />
                      <span>WAV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateVoiceClips((curr) =>
                          curr.filter((c) => c.id !== selectedVoiceClip.id)
                        );
                        setSelectedVoiceId(null);
                      }}
                      className="p-1 rounded text-zinc-400 hover:text-red-400 cursor-pointer"
                      title="Supprimer ce clip voix"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {inspectorTab === 'sfx' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] text-zinc-400 mr-1">Pack :</span>
                  {(
                    [
                      { id: 'youtube-pack', label: 'YouTube Pack (25)' },
                      { id: 'troiscoups', label: 'Troiscoups' },
                      { id: 'classic', label: 'Classique' },
                    ] as { id: SfxPackId; label: string }[]
                  ).map((pack) => {
                    const activePack = (audioMix.sfxPack ?? 'troiscoups') === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => updateAudioMix({ sfxPack: pack.id, sfxEnabled: true })}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          activePack
                            ? 'bg-[#f090bc] text-zinc-950'
                            : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {pack.label}
                      </button>
                    );
                  })}

                  <span className="text-[11px] text-zinc-500 mx-1">|</span>
                  <span className="text-[11px] text-zinc-400 mr-1">
                    Rapide ({time.toFixed(1)}s) :
                  </span>
                  {SFX_PALETTE.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleAddSfxAtPlayhead(item.type, item.label)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-[#f090bc] hover:text-zinc-950 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={audioMix.useAutoSfx !== false}
                      onChange={(e) => updateAudioMix({ useAutoSfx: e.target.checked })}
                      className="accent-[#f090bc] rounded"
                    />
                    <span>Effets auto scènes</span>
                  </label>

                  <span className="text-[11px] text-zinc-400">Volume SFX :</span>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={audioMix.sfxVolume}
                    onChange={(e) =>
                      updateAudioMix({ sfxVolume: parseFloat(e.target.value), sfxEnabled: true })
                    }
                    className="w-24 accent-[#f090bc] cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-zinc-200 tabular-nums w-10 text-right">
                    {Math.round(audioMix.sfxVolume * 100)}%
                  </span>
                </div>
              </div>

              {/* All 25 real extracted MP3 SFX ready to place on timeline */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-white/5">
                <span className="text-[10px] font-mono text-[#fbc7df] whitespace-nowrap shrink-0 mr-1">
                  25 Effets Réels ({time.toFixed(1)}s) :
                </span>
                {EXTRACTED_SFX_LIBRARY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAddSfxAtPlayhead(item.type, item.label, item.audioUrl)}
                    title={`${item.category} · Ajouter « ${item.label} » à ${time.toFixed(1)}s`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.06] hover:bg-[#f090bc] hover:text-zinc-950 text-[10.5px] font-medium text-zinc-200 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Pack Cabinet HC · Éditorial : 23 effets WAV 48 kHz prêts à poser */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-white/5">
                <span className="text-[10px] font-mono text-emerald-200 whitespace-nowrap shrink-0 mr-1">
                  Pack Cabinet HC · 23 FX ({time.toFixed(1)}s) :
                </span>
                {HC_EDITORIAL_SFX_LIBRARY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAddSfxAtPlayhead(item.type, item.label, item.audioUrl)}
                    title={`${item.category}${item.description ? ` · ${item.description}` : ''} · Ajouter « ${item.label} » à ${time.toFixed(1)}s`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-400/10 hover:bg-emerald-400 hover:text-zinc-950 text-[10.5px] font-medium text-emerald-50 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {selectedSfx && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/5 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">
                      Effet : {selectedSfx.label ?? selectedSfx.type}
                    </span>
                    <span className="font-mono text-zinc-400 tabular-nums">
                      à {selectedSfx.timeSec.toFixed(2)}s
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        soundEngine.previewSfx(
                          selectedSfx.type,
                          audioMix.sfxPack ?? 'troiscoups',
                          selectedSfx.volume,
                          selectedSfx.audioUrl
                        )
                      }
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 text-zinc-200 cursor-pointer"
                    >
                      Tester
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400">Volume effet :</span>
                    <input
                      type="range"
                      min={0.2}
                      max={2}
                      step={0.05}
                      value={selectedSfx.volume}
                      onChange={(e) => {
                        const vol = parseFloat(e.target.value);
                        updateAudioMix({
                          customSfxEvents: (audioMix.customSfxEvents ?? []).map((item) =>
                            item.id === selectedSfx.id ? { ...item, volume: vol } : item
                          ),
                        });
                      }}
                      className="w-24 accent-[#f090bc] cursor-pointer"
                    />
                    <span className="font-mono text-[#fbc7df] tabular-nums w-10 text-right">
                      {Math.round(selectedSfx.volume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updateAudioMix({
                          customSfxEvents: (audioMix.customSfxEvents ?? []).filter(
                            (item) => item.id !== selectedSfx.id
                          ),
                        });
                        setSelectedSfxId(null);
                      }}
                      className="p-1 rounded text-zinc-400 hover:text-red-400 cursor-pointer"
                      title="Supprimer cet effet sonore"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {inspectorTab === 'music' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={audioMix.musicSource === 'none' ? '__none__' : project.audioMood}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '__none__') {
                      updateAudioMix({ musicSource: 'none' });
                    } else {
                      onChange((p) => ({
                        ...p,
                        audioMood: val as AudioMoodId,
                        audioMix: { ...DEFAULT_AUDIO_MIX, ...p.audioMix, musicSource: 'preset' },
                      }));
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#191518] border border-white/10 text-xs text-white focus:outline-none focus:border-[#f090bc]"
                >
                  <option value="__none__">Sans musique</option>
                  {AUDIO_MOOD_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-white cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {audioMix.musicSource === 'custom' && audioMix.customMusicName
                      ? audioMix.customMusicName
                      : 'Importer Musique MP3/WAV'}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleImportMusic}
                    className="hidden"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={audioMix.duckMusicOnVoice}
                    onChange={(e) => updateAudioMix({ duckMusicOnVoice: e.target.checked })}
                    className="accent-[#f090bc] rounded"
                  />
                  <span>Baisser auto sous la voix</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-400">Volume Musique :</span>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={audioMix.musicVolume}
                  onChange={(e) => updateAudioMix({ musicVolume: parseFloat(e.target.value) })}
                  className="w-28 accent-[#f090bc] cursor-pointer"
                />
                <span className="font-mono text-[11px] text-zinc-200 tabular-nums w-10 text-right">
                  {Math.round(audioMix.musicVolume * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Multi-Track Timeline Canvas (Ruler + 4 Interactive Tracks) */}
      {isExpanded && (
        <div className="flex bg-[#0b090a]">
          {/* Fixed Left Track Headers */}
          <div className="w-[104px] sm:w-[124px] shrink-0 border-r border-white/10 bg-[#110e10] text-[11px] font-medium text-zinc-300">
            <div className="h-6 border-b border-white/10 px-2.5 flex items-center text-[10px] font-mono text-zinc-500">
              Temps
            </div>
            <button
              type="button"
              onClick={() => setInspectorTab('scene')}
              className="w-full h-11 border-b border-white/10 px-2.5 flex items-center gap-1.5 hover:bg-white/5 cursor-pointer text-left"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[#f090bc] shrink-0" />
              <span className="truncate">Scènes</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab('voice')}
              className="w-full h-11 border-b border-white/10 px-2.5 flex items-center gap-1.5 hover:bg-white/5 cursor-pointer text-left"
            >
              <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">Voix ({voiceClips.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab('sfx')}
              className="w-full h-9 border-b border-white/10 px-2.5 flex items-center gap-1.5 hover:bg-white/5 cursor-pointer text-left"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">Effets SFX</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab('music')}
              className="w-full h-8 px-2.5 flex items-center gap-1.5 hover:bg-white/5 cursor-pointer text-left"
            >
              <Music className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <span className="truncate">Musique</span>
            </button>
          </div>

          {/* Scrollable Zoomable Track Grid */}
          <div className="flex-1 overflow-x-auto">
            <div
              ref={trackAreaRef}
              className="relative"
              style={{ width: `${zoom * 100}%`, minWidth: '100%' }}
            >
              {/* Ruler Row */}
              <div
                onPointerDown={handleRulerPointerDown}
                className="relative h-6 border-b border-white/10 bg-[#110e10] cursor-ew-resize"
              >
                {rulerTicks.map((t) => (
                  <div
                    key={t}
                    className="absolute top-0 bottom-0 border-l border-white/15 pl-1 flex items-center text-[10px] font-mono text-zinc-500 tabular-nums pointer-events-none"
                    style={{ left: `${(t / Math.max(0.1, totalDuration)) * 100}%` }}
                  >
                    {t}s
                  </div>
                ))}
              </div>

              {/* Track 1: Scènes (Click to select + Drag right edge to resize duration) */}
              <div className="relative h-11 border-b border-white/10 bg-[#141013]">
                {slots.map((slot, idx) => {
                  const leftPct = (slot.start / totalDuration) * 100;
                  const widthPct = ((slot.end - slot.start) / totalDuration) * 100;
                  const isSelected = selectedSceneUid === slot.uid;
                  const hasSceneFx = Boolean(
                    project.sceneEffects?.[slot.uid] &&
                      (project.sceneEffects[slot.uid].transition !== 'cut' ||
                        project.sceneEffects[slot.uid].particles ||
                        project.sceneEffects[slot.uid].lightLeak ||
                        project.sceneEffects[slot.uid].glitchBeat ||
                        project.sceneEffects[slot.uid].confetti ||
                        project.sceneEffects[slot.uid].vignette ||
                        project.sceneEffects[slot.uid].borderFrame)
                  );
                  return (
                    <div
                      key={slot.uid}
                      onClick={() => {
                        setSelectedSceneUid(slot.uid);
                        setInspectorTab('scene');
                        onSeek(slot.start + 0.05, false);
                      }}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      className={`absolute top-1 bottom-1 px-2 rounded-md border flex items-center justify-between overflow-hidden cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#f090bc]/20 border-[#f090bc] text-white'
                          : idx % 2 === 0
                            ? 'bg-white/[0.06] border-white/15 text-zinc-200 hover:border-white/35'
                            : 'bg-white/[0.04] border-white/15 text-zinc-300 hover:border-white/35'
                      }`}
                    >
                      <span className="text-[11px] font-medium truncate pr-2">
                        {slot.index}. {slot.title}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400 tabular-nums shrink-0 pr-1.5">
                        {hasSceneFx ? 'FX · ' : ''}
                        {(slot.end - slot.start).toFixed(1)}s
                      </span>
                      {/* Resize Handle on right edge */}
                      <div
                        onPointerDown={(e) => handleSceneResizeDown(e, slot)}
                        title="Glisser pour modifier la durée de cette scène"
                        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-[#f090bc]/60"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Track 2: Voix Clips (Draggable horizontally, never sped up) */}
              <div className="relative h-11 border-b border-white/10 bg-[#091119]">
                {voiceClips.length === 0 ? (
                  <div className="h-full flex items-center px-3 text-[11px] text-zinc-500">
                    Aucune piste voix — cliquez sur « Enregistrer Micro » ou « Importer Audio » ci-dessus
                  </div>
                ) : (
                  voiceClips.map((clip) => {
                    const leftPct = (clip.startSec / totalDuration) * 100;
                    const widthPct = Math.max(
                      3,
                      (Math.min(clip.durationSec, totalDuration - clip.startSec) / totalDuration) *
                        100
                    );
                    const active = selectedVoiceClip?.id === clip.id;
                    return (
                      <div
                        key={clip.id}
                        onPointerDown={(e) => handleVoiceDragDown(e, clip)}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        title="Glisser horizontalement pour caler la voix sur la scène"
                        className={`absolute top-1.5 bottom-1.5 px-2 rounded-md border flex items-center justify-between gap-1 cursor-grab active:cursor-grabbing overflow-hidden ${
                          clip.muted
                            ? 'bg-zinc-800/70 border-zinc-600/50 text-zinc-500'
                            : active
                              ? 'bg-emerald-500/30 border-emerald-400 text-white'
                              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-100 hover:border-emerald-400'
                        }`}
                      >
                        <span className="text-[10px] font-semibold truncate">{clip.name}</span>
                        <span className="text-[9px] font-mono tabular-nums shrink-0 text-emerald-200">
                          {Math.round(clip.volume * 100)}%
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Track 3: Effets Sonores (SFX Events, draggable markers) */}
              <div className="relative h-9 border-b border-white/10 bg-[#110e10]">
                {customSfxEvents.length === 0 ? (
                  <div className="h-full flex items-center px-3 text-[10px] text-zinc-500">
                    {audioMix.useAutoSfx !== false
                      ? 'Effets auto actifs — ajoutez vos propres SFX dans l’onglet Effets Sonores'
                      : 'Cliquez dans « Effets Sonores » pour poser un effet sur la timeline'}
                  </div>
                ) : (
                  customSfxEvents.map((ev) => {
                    const leftPct = (ev.timeSec / totalDuration) * 100;
                    const active = selectedSfx?.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onPointerDown={(e) => handleSfxDragDown(e, ev)}
                        style={{ left: `${leftPct}%` }}
                        title={`${ev.label ?? ev.type} à ${ev.timeSec.toFixed(2)}s (${Math.round(ev.volume * 100)}%)`}
                        className={`-translate-x-1/2 absolute top-1 bottom-1 px-2 rounded border text-[10px] font-semibold cursor-grab active:cursor-grabbing whitespace-nowrap ${
                          active
                            ? 'bg-sky-500 text-zinc-950 border-white font-bold z-10'
                            : 'bg-sky-500/25 border-sky-400/60 text-sky-100 hover:bg-sky-500/40'
                        }`}
                      >
                        {ev.label ?? ev.type}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Track 4: Musique */}
              <div
                onClick={() => setInspectorTab('music')}
                className="relative h-8 bg-[#100d0f] flex items-center px-2 cursor-pointer"
              >
                {audioMix.musicSource === 'none' ? (
                  <span className="text-[10px] text-zinc-500">Musique coupée</span>
                ) : (
                  <div className="w-full h-5 rounded bg-purple-500/15 border border-purple-400/35 px-2.5 flex items-center justify-between text-[10px] text-purple-100">
                    <span className="truncate font-medium">
                      {audioMix.musicSource === 'custom' && audioMix.customMusicName
                        ? audioMix.customMusicName
                        : `Style : ${AUDIO_MOOD_OPTIONS.find((m) => m.id === project.audioMood)?.label ?? project.audioMood}`}
                    </span>
                    <span className="font-mono tabular-nums text-purple-200">
                      Vol {Math.round(audioMix.musicVolume * 100)}%
                    </span>
                  </div>
                )}
              </div>

              {/* Vertical Yellow Playhead Line */}
              <div
                className="absolute top-0 bottom-0 w-px bg-[#f090bc] pointer-events-none z-20"
                style={{ left: `${playheadPct}%` }}
              >
                <div className="w-2.5 h-2.5 -ml-[4.5px] bg-[#f090bc] rotate-45" />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
