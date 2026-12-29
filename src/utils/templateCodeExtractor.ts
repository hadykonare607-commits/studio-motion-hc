import JSZip from 'jszip';
import { VIDEO_STYLES } from '@/src/data/presets';
import { StudioProject, VideoStyleId } from '@/src/types/studio';
import {
  DEFAULT_GITIGNORE,
  EXPORTED_MAC_COMMAND,
  EXPORTED_NPMRC,
  EXPORTED_PACKAGE_JSON,
  EXPORTED_VITE_CONFIG,
  EXPORTED_WINDOWS_BAT,
  VSCODE_EXTENSIONS,
  VSCODE_SETTINGS,
} from '@/src/utils/projectExporter';

const RAW_SOURCES = import.meta.glob(
  [
    '/tsconfig.json',
    '/index.html',
    '/src/index.css',
    '/src/main.tsx',
    '/src/types/studio.ts',
    '/src/motion/easing.ts',
    '/src/motion/cinematic.ts',
    '/src/motion/canvasPrimitives.ts',
    '/src/motion/templates/*.ts',
    '/src/motion/renderDjidaBoutiqueMaster.ts',
    '/src/motion/renderDjidaStoreMaster.ts',
    '/src/motion/renderRenaitreMaster.ts',
    '/src/motion/renderCabinetHcMaster.ts',
    '/src/motion/cabinetHcEditorial.ts',
    '/src/motion/renderAgenceShowcase.ts',
    '/src/motion/renderTroiscoupsTemplate.ts',
    '/src/motion/renderOverlaysAndEffects.ts',
    '/src/audio/soundEngine.ts',
    '/src/motion/studioExporter.ts',
    '/src/components/StudioCanvasPreview.tsx',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

export interface TemplateSourceDescriptor {
  styleId: VideoStyleId;
  sourcePath: string;
  exportFilename: string;
  renderFunctionName: string;
  usesCanvasPrimitives: boolean;
}

export const TEMPLATE_DESCRIPTORS: Record<VideoStyleId, TemplateSourceDescriptor> = {
  'djida-boutique': {
    styleId: 'djida-boutique',
    sourcePath: '/src/motion/renderDjidaBoutiqueMaster.ts',
    exportFilename: 'renderDjidaBoutiqueMaster.ts',
    renderFunctionName: 'renderDjidaBoutiqueMasterFrame',
    usesCanvasPrimitives: true,
  },
  'djida-store': {
    styleId: 'djida-store',
    sourcePath: '/src/motion/renderDjidaStoreMaster.ts',
    exportFilename: 'renderDjidaStoreMaster.ts',
    renderFunctionName: 'renderDjidaStoreMasterFrame',
    usesCanvasPrimitives: true,
  },
  'renaitre-association': {
    styleId: 'renaitre-association',
    sourcePath: '/src/motion/renderRenaitreMaster.ts',
    exportFilename: 'renderRenaitreMaster.ts',
    renderFunctionName: 'renderRenaitreMasterFrame',
    usesCanvasPrimitives: true,
  },
  'cabinet-hc': {
    styleId: 'cabinet-hc',
    sourcePath: '/src/motion/renderCabinetHcMaster.ts',
    exportFilename: 'renderCabinetHcMaster.ts',
    renderFunctionName: 'renderCabinetHcMasterFrame',
    usesCanvasPrimitives: true,
  },
  'cabinet-hc-light': {
    styleId: 'cabinet-hc-light',
    sourcePath: '/src/motion/cabinetHcEditorial.ts',
    exportFilename: 'cabinetHcEditorial.ts',
    renderFunctionName: 'renderCabinetHcEditorialCinematicFrame',
    usesCanvasPrimitives: true,
  },
  'kinetic-saas': {
    styleId: 'kinetic-saas',
    sourcePath: '/src/motion/templates/kineticSaas.ts',
    exportFilename: 'kineticSaas.ts',
    renderFunctionName: 'renderKineticSaasFrame',
    usesCanvasPrimitives: true,
  },
  'agence-showcase': {
    styleId: 'agence-showcase',
    sourcePath: '/src/motion/renderAgenceShowcase.ts',
    exportFilename: 'renderAgenceShowcase.ts',
    renderFunctionName: 'renderAgenceShowcaseFrame',
    usesCanvasPrimitives: false,
  },
  'troiscoups-ui': {
    styleId: 'troiscoups-ui',
    sourcePath: '/src/motion/renderTroiscoupsTemplate.ts',
    exportFilename: 'renderTroiscoupsTemplate.ts',
    renderFunctionName: 'renderTroiscoupsFrame',
    usesCanvasPrimitives: true,
  },
  'editorial-prestige': {
    styleId: 'editorial-prestige',
    sourcePath: '/src/motion/templates/editorialPrestige.ts',
    exportFilename: 'editorialPrestige.ts',
    renderFunctionName: 'renderEditorialPrestigeFrame',
    usesCanvasPrimitives: true,
  },
  'brutalist-impact': {
    styleId: 'brutalist-impact',
    sourcePath: '/src/motion/templates/brutalistImpact.ts',
    exportFilename: 'brutalistImpact.ts',
    renderFunctionName: 'renderBrutalistImpactFrame',
    usesCanvasPrimitives: true,
  },
  'data-story': {
    styleId: 'data-story',
    sourcePath: '/src/motion/templates/dataStory.ts',
    exportFilename: 'dataStory.ts',
    renderFunctionName: 'renderDataStoryFrame',
    usesCanvasPrimitives: true,
  },
  'portrait-spotlight': {
    styleId: 'portrait-spotlight',
    sourcePath: '/src/motion/templates/portraitSpotlight.ts',
    exportFilename: 'portraitSpotlight.ts',
    renderFunctionName: 'renderPortraitSpotlightFrame',
    usesCanvasPrimitives: true,
  },
};

export function getTemplateSourceCode(styleId: VideoStyleId): {
  filename: string;
  sourcePath: string;
  code: string;
  lineCount: number;
  usesCanvasPrimitives: boolean;
} {
  const desc = TEMPLATE_DESCRIPTORS[styleId] ?? TEMPLATE_DESCRIPTORS['kinetic-saas'];
  const code = RAW_SOURCES[desc.sourcePath] ?? '// Source introuvable';
  return {
    filename: desc.exportFilename,
    sourcePath: desc.sourcePath,
    code,
    lineCount: code.split('\n').length,
    usesCanvasPrimitives: desc.usesCanvasPrimitives,
  };
}

export function getCanvasPrimitivesCode(): string {
  return RAW_SOURCES['/src/motion/canvasPrimitives.ts'] ?? '';
}

function sanitizeAssetUrlForCode(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('blob:') || url.startsWith('data:')) return null;
  return url;
}

export function getVideoConfigCode(project: StudioProject, overrideStyleId?: VideoStyleId): string {
  const targetStyleId = overrideStyleId ?? project.styleId;
  const cleanedProject: StudioProject = {
    ...project,
    styleId: targetStyleId,
    logoUrl: sanitizeAssetUrlForCode(project.logoUrl),
    mockupImages: project.mockupImages
      ? [
          sanitizeAssetUrlForCode(project.mockupImages[0] ?? null),
          sanitizeAssetUrlForCode(project.mockupImages[1] ?? null),
          sanitizeAssetUrlForCode(project.mockupImages[2] ?? null),
        ]
      : undefined,
    team: [
      { ...project.team[0], photoUrl: sanitizeAssetUrlForCode(project.team[0].photoUrl) },
      { ...project.team[1], photoUrl: sanitizeAssetUrlForCode(project.team[1].photoUrl) },
    ],
    audioMix: {
      ...project.audioMix,
      customMusicUrl: sanitizeAssetUrlForCode(project.audioMix.customMusicUrl),
      voiceUrl: sanitizeAssetUrlForCode(project.audioMix.voiceUrl),
    },
  };

  return `import { StudioProject } from '@/src/types/studio';

// Configuration complète de votre vidéo pour le template « ${targetStyleId} »
export const VIDEO_PROJECT: StudioProject = ${JSON.stringify(cleanedProject, null, 2)};
`;
}

function buildStandalonePresetsFile(project: StudioProject, styleId: VideoStyleId): string {
  const cleanedProject: StudioProject = {
    ...project,
    styleId,
    logoUrl: sanitizeAssetUrlForCode(project.logoUrl),
    team: [
      { ...project.team[0], photoUrl: null },
      { ...project.team[1], photoUrl: null },
    ],
    audioMix: {
      ...project.audioMix,
      musicSource: project.audioMix.musicSource === 'custom' ? 'preset' : project.audioMix.musicSource,
      customMusicUrl: null,
      customMusicName: null,
      voiceUrl: null,
      voiceName: null,
    },
  };

  // Le film « Cabinet HC · Éditorial Ivoire » garde ses durées d’actes (5,6 / 4,2 / 4,0 / 6,6 / 12,6 / 4,8 / 7,2 s).
  const lightWeightsCode =
    styleId === 'cabinet-hc-light'
      ? `  const lightWeights: Record<keyof StudioProject['visibleScenes'], number> = {
    hook: 5.6 / 45,
    tension: 4.2 / 45,
    solution: 4.0 / 45,
    metrics: 6.6 / 45,
    pillars: 12.6 / 45,
    team: 4.8 / 45,
    cta: 7.2 / 45,
  };
  (Object.keys(lightWeights) as (keyof StudioProject['visibleScenes'])[]).forEach((k) => {
    builtins[k] = { ...builtins[k], weight: lightWeights[k] };
  });`
      : '';

  return `import {
  AspectRatioId,
  AudioMixConfig,
  ComputedSceneSlot,
  StudioProject,
} from '@/src/types/studio';

export const DEFAULT_AUDIO_MIX: AudioMixConfig = {
  musicSource: 'preset',
  musicVolume: 0.72,
  customMusicUrl: null,
  customMusicName: null,
  sfxEnabled: true,
  sfxVolume: 0.9,
  voiceUrl: null,
  voiceName: null,
  voiceVolume: 1.15,
  voiceDelaySec: 0.5,
  duckMusicOnVoice: true,
};

export const ACTIVE_VIDEO_PROJECT: StudioProject = ${JSON.stringify(cleanedProject, null, 2)};

export function computeTimeline(project: StudioProject): {
  slots: ComputedSceneSlot[];
  totalDuration: number;
} {
  const defaultSeq = [
    'builtin:hook',
    'builtin:tension',
    'builtin:solution',
    'builtin:metrics',
    'builtin:pillars',
    'builtin:team',
    'builtin:cta',
  ];
  const seq =
    project.sceneSequence && project.sceneSequence.length > 0
      ? project.sceneSequence
      : [...defaultSeq, ...(project.extraScenes ?? []).map((e) => e.uid)];
  const extraMap = new Map((project.extraScenes ?? []).map((e) => [e.uid, e]));

  const builtins: Record<
    keyof StudioProject['visibleScenes'],
    { title: string; weight: number; caption: string }
  > = {
    hook: { title: 'Accroche & Contexte', weight: 1.0, caption: \`\${project.hookTag} \${project.hookHeadline}\` },
    tension: { title: 'Problème & Tension', weight: 1.0, caption: \`\${project.tensionHeadline} \${project.tensionVerdict}\` },
    solution: { title: 'Révélation & Solution', weight: 1.1, caption: \`\${project.companyName} — \${project.solutionHeadline}\` },
    metrics: { title: 'Chiffres Clés', weight: 0.95, caption: \`\${project.metricsHeadline} : \${project.metrics.map((m) => \`\${m.value} \${m.label}\`).join(' · ')}\` },
    pillars: { title: 'Offre & Piliers', weight: 0.95, caption: \`\${project.pillarsHeadline} : \${project.pillars.map((p) => p.title).join(', ')}.\` },
    team:
      project.styleId === 'cabinet-hc' ||
      project.styleId === 'renaitre-association' ||
      project.styleId === 'djida-store' ||
      project.styleId === 'djida-boutique'
        ? {
            title:
              project.styleId === 'djida-boutique'
                ? 'Preuve Sociale · 100%'
                : project.styleId === 'djida-store'
                  ? 'Avis 5★ & TikTok'
                  : project.styleId === 'renaitre-association'
                    ? 'Action Collective & Pôles'
                    : 'Contrats & Atouts HC',
            weight: 0.95,
            caption: \`\${project.teamHeadline} — \${project.team[0].name} · \${project.team[1].name}\`,
          }
        : {
            title: 'Équipe & Visages',
            weight: 0.95,
            caption: \`\${project.team[0].name} & \${project.team[1].name} — \${project.teamHeadline}\`,
          },
    cta: { title: 'Appel à l’Action', weight: 1.05, caption: \`\${project.ctaHeadline} \${project.contactPhone || project.contactEmail}\` },
  };
${lightWeightsCode}
  const list: {
    uid: string;
    key: ComputedSceneSlot['key'];
    extraScene?: ComputedSceneSlot['extraScene'];
    title: string;
    weight: number;
    caption: string;
  }[] = [];

  for (const uid of seq) {
    if (uid.startsWith('builtin:')) {
      const k = uid.replace('builtin:', '') as keyof StudioProject['visibleScenes'];
      if (project.visibleScenes[k]) {
        list.push({ uid, key: k, ...builtins[k] });
      }
    } else {
      const extra = extraMap.get(uid);
      if (extra && extra.visible) {
        list.push({
          uid,
          key: 'extra',
          extraScene: extra,
          title: extra.title,
          weight: extra.weight || 1,
          caption: \`\${extra.kicker} \${extra.headline}\`,
        });
      }
    }
  }

  if (list.length === 0) {
    list.push({ uid: 'builtin:hook', key: 'hook', ...builtins.hook });
  }

  const totalWeight = list.reduce((acc, s) => acc + s.weight, 0);
  const totalDuration = project.durationSec;

  let cursor = 0;
  const slots: ComputedSceneSlot[] = list.map((item, idx) => {
    const dur = (item.weight / totalWeight) * totalDuration;
    const start = cursor;
    const end = idx === list.length - 1 ? totalDuration : cursor + dur;
    cursor = end;
    return {
      uid: item.uid,
      key: item.key,
      extraScene: item.extraScene,
      index: String(idx + 1).padStart(2, '0'),
      title: item.title,
      start,
      end,
      caption: item.caption,
    };
  });

  return { slots, totalDuration };
}

export function getDimensionsForRatio(ratio: AspectRatioId): { w: number; h: number } {
  switch (ratio) {
    case '9:16':
      return { w: 720, h: 1280 };
    case '1:1':
      return { w: 1080, h: 1080 };
    case '16:9':
    default:
      return { w: 1280, h: 720 };
  }
}
`;
}

function buildStandaloneRouter(desc: TemplateSourceDescriptor): string {
  const importPath = `@/src/motion/${desc.exportFilename.replace(/\.ts$/, '')}`;
  return `import { getActiveSlot } from '@/src/motion/canvasPrimitives';
import { ${desc.renderFunctionName} } from '${importPath}';
import {
  renderCanvasOverlays,
  renderCustomSceneFrame,
  renderVideoEffects,
} from '@/src/motion/renderOverlaysAndEffects';
import { ComputedSceneSlot, StudioProject } from '@/src/types/studio';

export interface StudioAssets {
  logoImg: HTMLImageElement | null;
  teamImgs: [HTMLImageElement | null, HTMLImageElement | null];
  extraImages?: Record<string, HTMLImageElement>;
}

export function renderStudioFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  project: StudioProject,
  slots: ComputedSceneSlot[],
  assets: StudioAssets,
  showSubtitles: boolean
): void {
  const activeSlot = getActiveSlot(slots, time);
  if (activeSlot.key === 'extra' && activeSlot.extraScene) {
    if (activeSlot.extraScene.sourceKind === 'custom') {
      renderCustomSceneFrame(ctx, w, h, time, project, activeSlot, activeSlot.extraScene, assets, showSubtitles);
    } else {
      const effectiveProject = activeSlot.extraScene.patch
        ? { ...project, ...activeSlot.extraScene.patch }
        : project;
      const mappedSlots = slots.map((s) =>
        s.uid === activeSlot.uid ? { ...s, key: activeSlot.extraScene!.sourceKind as ComputedSceneSlot['key'] } : s
      );
      ${desc.renderFunctionName}(ctx, w, h, time, effectiveProject, mappedSlots, assets, showSubtitles);
    }
  } else {
    ${desc.renderFunctionName}(ctx, w, h, time, project, slots, assets, showSubtitles);
  }
  renderCanvasOverlays(ctx, w, h, time, project, activeSlot, assets);
  renderVideoEffects(ctx, w, h, time, project);
}
`;
}

function buildStandaloneAppTsx(styleName: string, templateFilename: string): string {
  return `import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '@/src/audio/soundEngine';
import { StudioCanvasPreview } from '@/src/components/StudioCanvasPreview';
import { ACTIVE_VIDEO_PROJECT, computeTimeline } from '@/src/data/presets';
import { exportStudioProjectVideo } from '@/src/motion/studioExporter';
import { StudioProject } from '@/src/types/studio';

export default function App() {
  const [project] = useState<StudioProject>(ACTIVE_VIDEO_PROJECT);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [percent, setPercent] = useState(0);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const lastRef = useRef<number | null>(null);

  const { slots, totalDuration } = useMemo(() => computeTimeline(project), [project]);

  useEffect(() => {
    soundEngine.setMood(project.audioMood);
    soundEngine.setMixConfig(project.audioMix);
  }, [project]);

  useEffect(() => {
    if (!isPlaying || isExporting) {
      soundEngine.stopActiveBuffers();
      lastRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      const prev = timeRef.current;
      let next = prev + dt;
      if (next >= totalDuration) {
        next = 0;
        soundEngine.reset(0);
      } else {
        soundEngine.syncTime(prev, next, true, slots);
      }
      timeRef.current = next;
      setTime(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, isExporting, totalDuration, slots]);

  const handleExportMp4 = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setPercent(0);
    try {
      const res = await exportStudioProjectVideo({
        project,
        includeSubtitles: true,
        previewCanvas: previewCanvasRef.current,
        onProgress: (p) => setPercent(Math.round(p.percent)),
      });
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100 flex flex-col items-center justify-center p-6 gap-5">
      <header className="w-full max-w-4xl flex items-center justify-between gap-4">
        <div>
          <h1 className="text-base font-bold text-white">{project.companyName}</h1>
          <p className="text-xs text-zinc-400">
            Modèle isolé : ${styleName} (src/motion/${templateFilename})
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportMp4}
          disabled={isExporting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f090bc] text-zinc-950 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? \`Export \${percent}%\` : 'Exporter MP4'}</span>
        </button>
      </header>

      <div className="w-full max-w-4xl">
        <StudioCanvasPreview project={project} slots={slots} time={time} showSubtitles />
      </div>

      <div className="w-full max-w-4xl flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0a0f18] border border-white/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              timeRef.current = 0;
              soundEngine.reset(0);
              setTime(0);
            }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="font-mono text-xs text-zinc-400 tabular-nums">
            {time.toFixed(1)}s / {totalDuration}s
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            const next = !soundOn;
            soundEngine.setEnabled(next);
            setSoundOn(next);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs text-zinc-200 cursor-pointer"
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundOn ? 'Son actif' : 'Muet'}</span>
        </button>
      </div>

      {isExporting && <canvas ref={previewCanvasRef} className="hidden" />}
    </div>
  );
}
`;
}

export async function exportIsolatedTemplateZip(
  styleId: VideoStyleId,
  project: StudioProject
): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  const desc = TEMPLATE_DESCRIPTORS[styleId] ?? TEMPLATE_DESCRIPTORS['kinetic-saas'];
  const styleMeta = VIDEO_STYLES.find((s) => s.id === styleId) ?? VIDEO_STYLES[0];
  const { code: templateCode } = getTemplateSourceCode(styleId);

  // Root config files (clean client-only versions for local VS Code)
  ['/tsconfig.json', '/index.html'].forEach((p) => {
    const content = RAW_SOURCES[p];
    if (content) zip.file(p.replace(/^\/+/, ''), content);
  });

  zip.file('package.json', EXPORTED_PACKAGE_JSON);
  zip.file('vite.config.ts', EXPORTED_VITE_CONFIG);
  zip.file('.npmrc', EXPORTED_NPMRC);
  zip.file('DEMARRER_WINDOWS.bat', EXPORTED_WINDOWS_BAT);
  zip.file('DEMARRER_MAC_LINUX.command', EXPORTED_MAC_COMMAND);
  zip.file('.gitignore', DEFAULT_GITIGNORE);
  zip.file('.vscode/settings.json', VSCODE_SETTINGS);
  zip.file('.vscode/extensions.json', VSCODE_EXTENSIONS);

  // Core minimal dependencies
  [
    '/src/index.css',
    '/src/main.tsx',
    '/src/types/studio.ts',
    '/src/motion/easing.ts',
    '/src/motion/cinematic.ts',
    '/src/motion/canvasPrimitives.ts',
    '/src/motion/renderOverlaysAndEffects.ts',
    '/src/audio/soundEngine.ts',
    '/src/motion/studioExporter.ts',
    '/src/components/StudioCanvasPreview.tsx',
  ].forEach((p) => {
    const content = RAW_SOURCES[p];
    if (content) zip.file(p.replace(/^\/+/, ''), content);
  });

  // Only this single template
  zip.file(`src/motion/${desc.exportFilename}`, templateCode);
  zip.file('src/motion/renderStudioFrame.ts', buildStandaloneRouter(desc));
  zip.file('src/data/presets.ts', buildStandalonePresetsFile(project, styleId));
  zip.file('src/App.tsx', buildStandaloneAppTsx(styleMeta.name, desc.exportFilename));

  const readme = `# Template Vidéo Isolé : ${styleMeta.name} (${styleId})

Ce dossier VS Code contient **uniquement** le code nécessaire pour lire, modifier et exporter ce modèle vidéo en MP4 HD avec audio.

## IMPORTANT — Démarrage dans VS Code

Tapez ces deux commandes dans le terminal VS Code :
\`\`\`bash
npm install
npm run dev
\`\`\`
*(Note : tapez bien \`npm install\` **sans** le mot \`run\`. Ou double-cliquez sur \`DEMARRER_WINDOWS.bat\` / \`DEMARRER_MAC_LINUX.command\`.)*

## Fichiers à modifier
- \`src/motion/${desc.exportFilename}\` — Logique graphique, animations Canvas 2D et transitions de ce modèle uniquement.
- \`src/data/presets.ts\` — Textes, couleurs, KPI et réglages de votre vidéo (\`ACTIVE_VIDEO_PROJECT\`).
`;
  zip.file('README.md', readme);

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return {
    blob,
    filename: `template-${styleId}-vscode.zip`,
  };
}
