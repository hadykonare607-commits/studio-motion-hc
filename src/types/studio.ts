export type VideoStyleId =
  | 'djida-boutique'
  | 'djida-store'
  | 'renaitre-association'
  | 'cabinet-hc'
  | 'cabinet-hc-light'
  | 'kinetic-saas'
  | 'agence-showcase'
  | 'troiscoups-ui'
  | 'editorial-prestige'
  | 'brutalist-impact'
  | 'data-story'
  | 'portrait-spotlight';

export type AspectRatioId = '16:9' | '9:16' | '1:1';

/** Résolution d'export vidéo : 1080p (par défaut) ou 4K UHD. */
export type ExportResolutionId = '1080p' | '4k';

export type AudioMoodId =
  | 'troiscoups-lounge'
  | 'corporate-pulse'
  | 'prestige-piano'
  | 'urban-impact'
  | 'minimal-ambient'
  | 'afro-groove'
  | 'cinematic-rise';

export type SfxPackId = 'youtube-pack' | 'troiscoups' | 'classic';
export type VoicePersonaId =
  | 'troiscoups-kore'
  | 'troiscoups-zephyr'
  | 'garcon-charon'
  | 'garcon-puck'
  | 'garcon-fenrir';

export type VoiceToneId = 'troiscoups' | 'doux' | 'grave' | 'energique' | 'chirurgical';

export interface VoicePlacementInfo {
  uid: string;
  startSec: number;
  durationSec: number;
  windowSec: number;
  tempoApplied: number;
}

export interface VoiceClipItem {
  id: string;
  name: string;
  audioUrl: string;
  startSec: number;
  durationSec: number;
  volume: number; // 0..2.0 (0%..200%)
  muted?: boolean;
  sceneUid?: string;
}

export type TimelineSfxType =
  | 'whoosh'
  | 'pop'
  | 'click'
  | 'impact'
  | 'chime'
  | 'type'
  | 'alert'
  | 'riser'
  | 'reveal';

export interface TimelineSfxEvent {
  id: string;
  timeSec: number;
  type: TimelineSfxType;
  volume: number; // 0.1..2.0
  label?: string;
  audioUrl?: string;
  /** Extrait optionnel d'un sample long : point de départ dans le fichier (secondes). */
  offsetSec?: number;
  /** Extrait optionnel : durée jouée (secondes). Un fondu de sortie court est appliqué. */
  durationSec?: number;
}

export interface AudioMixConfig {
  musicSource: 'preset' | 'custom' | 'none';
  musicVolume: number;
  customMusicUrl: string | null;
  customMusicName: string | null;
  sfxEnabled: boolean;
  sfxVolume: number;
  sfxPack?: SfxPackId;
  useAutoSfx?: boolean;
  customSfxEvents?: TimelineSfxEvent[];
  voiceUrl: string | null;
  voiceName: string | null;
  voiceVolume: number;
  voiceDelaySec: number;
  duckMusicOnVoice: boolean;
  voicePersona?: VoicePersonaId;
  voiceTone?: VoiceToneId;
  voiceStylePrompt?: string;
  voiceScripts?: Record<string, string>;
  syncVoiceToVideo?: boolean;
  voicePlacements?: VoicePlacementInfo[];
  voiceClips?: VoiceClipItem[];
}

export type FontPairingId = 'modern-sans' | 'luxury-serif' | 'brutalist-display' | 'tech-mono';

export interface KpiMetric {
  value: string;
  label: string;
}

export interface PillarItem {
  title: string;
  subtitle: string;
}

export interface TeamMemberItem {
  name: string;
  role: string;
  quote: string;
  photoUrl: string | null;
}

export type BuiltinSceneKey =
  | 'hook'
  | 'tension'
  | 'solution'
  | 'metrics'
  | 'pillars'
  | 'team'
  | 'cta';

export interface SceneVisibility {
  hook: boolean;
  tension: boolean;
  solution: boolean;
  metrics: boolean;
  pillars: boolean;
  team: boolean;
  cta: boolean;
}

export interface ExtraSceneItem {
  uid: string;
  sourceKind: BuiltinSceneKey | 'custom';
  title: string;
  kicker: string;
  headline: string;
  subline: string;
  ctaText: string;
  layout:
    | 'centered'
    | 'split-card'
    | 'kpi-focus'
    | 'before-after'
    | 'steps-3'
    | 'testimonial'
    | 'pricing-spotlight';
  weight: number;
  visible: boolean;
  items?: PillarItem[];
  authorName?: string;
  authorRole?: string;
  priceTag?: string;
  patch?: Partial<StudioProject>;
}

export type OverlayShapeKind =
  | 'text'
  | 'badge'
  | 'image'
  | 'rect'
  | 'circle'
  | 'pill'
  | 'arrow'
  | 'star'
  | 'line';

export type OverlayAnimationId = 'pop' | 'float' | 'pulse' | 'slide-up' | 'spin' | 'none';

export interface CanvasOverlayItem {
  id: string;
  kind: OverlayShapeKind;
  scope: 'all' | string; // 'all' or slot.uid (e.g. 'builtin:hook' or 'extra:scene-123')
  x: number; // normalized center X (0..1)
  y: number; // normalized center Y (0..1)
  width: number; // normalized width (0.04..0.95)
  height: number; // normalized height (0.04..0.95)
  rotation: number; // degrees
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  textColor: string;
  text: string;
  fontSize: number; // relative px at 1280x720
  opacity: number; // 0..1
  animation: OverlayAnimationId;
  imageUrl?: string | null;
  borderRadius?: number; // px corner radius
  objectFit?: 'cover' | 'contain';
}

export interface BackgroundImageConfig {
  imageUrl: string | null;
  opacity: number; // 0..1
  blur: number; // 0..24 px
  scrimOpacity: number; // 0..0.9 dark protective overlay
  fit: 'cover' | 'contain';
  kenBurns: boolean;
}

export interface ElementTransform {
  dx: number; // normalized offset X (-0.5..0.5)
  dy: number; // normalized offset Y (-0.5..0.5)
  scale: number; // scale multiplier (0.35..2.5)
  hidden?: boolean; // true = deleted/hidden layer on this scene
  opacity?: number; // 0..1 layer opacity
}

// ---------------------------------------------------------------------------
// Moteur Motion 3D : plans image / vidéo / texte, caméra perspective, keyframes
// ---------------------------------------------------------------------------

export type MotionKeyframeEasing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'expoOut' | 'hold';

export interface MotionKeyframe {
  id: string;
  time: number; // secondes sur la timeline du projet
  value: number;
  easing: MotionKeyframeEasing; // lissage du segment qui part de cette clé vers la suivante
}

export type Motion3DProp =
  | 'x'
  | 'y'
  | 'z'
  | 'rotationX'
  | 'rotationY'
  | 'rotationZ'
  | 'scale'
  | 'opacity';

export type MotionCameraProp = 'x' | 'y' | 'z' | 'rotationX' | 'rotationY' | 'rotationZ' | 'fov';

export type Motion3DLayerKind = 'image' | 'video' | 'text';

export interface Motion3DLayerTransform {
  x: number; // unités monde (caméra par défaut à z = 12.5, regard vers -Z)
  y: number;
  z: number;
  rotationX: number; // degrés
  rotationY: number; // degrés
  rotationZ: number; // degrés
  scale: number;
  opacity: number; // 0..1
}

export interface Motion3DLayer {
  id: string;
  name: string;
  kind: Motion3DLayerKind;
  visible: boolean;
  /** URL image/vidéo (blob:, idb:// ou http). Requis pour kind image/video. */
  mediaUrl: string | null;
  text?: string;
  textColor?: string;
  /** Dimensions du plan en unités monde à l'échelle 1. */
  width: number;
  height: number;
  /** Fenêtre d'apparition sur la timeline (secondes). endSec = 0 => jusqu'à la fin. */
  startSec: number;
  endSec: number;
  /** Décalage de lecture dans la vidéo source (secondes). */
  videoOffsetSec?: number;
  loop?: boolean;
  transform: Motion3DLayerTransform;
  tracks?: Partial<Record<Motion3DProp, MotionKeyframe[]>>;
}

export interface Motion3DCamera {
  x: number;
  y: number;
  z: number;
  rotationX: number; // degrés
  rotationY: number; // degrés
  rotationZ: number; // degrés
  fov: number; // champ de vision vertical en degrés
  tracks?: Partial<Record<MotionCameraProp, MotionKeyframe[]>>;
}

export interface Motion3DScene {
  enabled: boolean;
  /** true = se superpose au rendu (fond transparent) ; false = fond opaque bgColor. */
  transparent: boolean;
  bgColor: string;
  layers: Motion3DLayer[];
  camera: Motion3DCamera;
}

export type ColorFilterId = 'none' | 'warm-gold' | 'cool-tech' | 'high-contrast' | 'noir';

export type SceneTransitionId = 'fade' | 'zoom-in' | 'slide-left' | 'wipe' | 'cut';

export interface SceneVisualEffectsOverride {
  transition?: SceneTransitionId;
  particles?: boolean;
  vignette?: boolean;
  scanlines?: boolean;
  grain?: boolean;
  lightLeak?: boolean;
  glitchBeat?: boolean;
  confetti?: boolean;
  borderFrame?: boolean;
  colorFilter?: ColorFilterId;
  intensity?: number;
}

export interface VideoEffectsConfig {
  particles: boolean;
  vignette: boolean;
  scanlines: boolean;
  grain: boolean;
  lightLeak: boolean;
  glitchBeat: boolean;
  confetti: boolean;
  borderFrame: boolean;
  colorFilter: ColorFilterId;
  intensity: number; // 0.2..1.5
}

export interface StudioProject {
  id: string;
  projectName: string;
  styleId: VideoStyleId;
  aspectRatio: AspectRatioId;
  audioMood: AudioMoodId;
  fontPairing: FontPairingId;
  durationSec: 30 | 45;

  // Brand identity
  companyName: string;
  sector: string;
  slogan: string;
  logoUrl: string | null;
  bgColor: string;
  accentColor: string;
  secondaryColor: string;

  // Scene 1: Hook & Problem
  hookTag: string;
  hookHeadline: string;
  hookSubline: string;
  hookClock: string;

  // Scene 2: Tension / Pain Point
  tensionHeadline: string;
  tensionQuoteBad: string;
  tensionVerdict: string;

  // Scene 3: Solution / Brand Reveal
  solutionKicker: string;
  solutionHeadline: string;
  solutionSubline: string;

  // Scene 4: Metrics / Data Proof
  metricsHeadline: string;
  metrics: [KpiMetric, KpiMetric, KpiMetric];

  // Scene 5: Pillars / Offer
  pillarsHeadline: string;
  pillars: [PillarItem, PillarItem, PillarItem];

  // Scene 6: Team / Human Proof
  teamHeadline: string;
  team: [TeamMemberItem, TeamMemberItem];

  // Scene 7: CTA & Contact
  ctaHeadline: string;
  ctaButtonText: string;
  contactEmail: string;
  contactPhone: string;
  contactWebsite: string;

  visibleScenes: SceneVisibility;
  audioMix: AudioMixConfig;

  // Extended scene timeline, custom/duplicated scenes, direct canvas shapes, images, transforms & visual effects
  surfaceColor?: string;
  textColor?: string;
  mockupImages?: [string | null, string | null, string | null];
  sceneBgColors?: Record<string, string>;
  sceneSequence?: string[];
  builtinWeights?: Partial<Record<BuiltinSceneKey, number>>;
  extraScenes?: ExtraSceneItem[];
  overlays?: CanvasOverlayItem[];
  effects?: VideoEffectsConfig;
  sceneEffects?: Record<string, SceneVisualEffectsOverride>;
  globalBackground?: BackgroundImageConfig;
  sceneBackgrounds?: Record<string, BackgroundImageConfig>;
  elementTransforms?: Record<string, Record<string, ElementTransform>>;
  /** Moteur Motion 3D (WebGL) : plans image/vidéo/texte, caméra et keyframes. */
  motionScene?: Motion3DScene;
  /** Film éditorial Cabinet HC (Ivoire & Or) : contenu des actes méthode, offres et outils. */
  filmLight?: FilmLightConfig;
}

export interface FilmLightStep {
  title: string;
  caption: string;
}

export interface FilmLightOffer {
  title: string;
  subtitle: string;
}

export interface FilmLightTool {
  name: string;
  caption: string;
}

/** Contenu du template « Cabinet HC · Éditorial Ivoire » (tous les champs sont optionnels). */
export interface FilmLightConfig {
  headerTag?: string;
  endTag?: string;
  /** Ville affichée sur la carte de visite (défaut « DAKAR, SÉNÉGAL »). */
  city?: string;
  /** Phrase de clôture de l'acte méthode (défaut « Des décisions claires. Un plan exécutable. »). */
  closingLine?: string;
  /** Signature italique de la carte sombre finale (défaut « Du diagnostic à l'influence. »). */
  endTagline?: string;
  steps?: FilmLightStep[];
  offers?: FilmLightOffer[];
  tools?: FilmLightTool[];
}

export interface ComputedSceneSlot {
  uid: string;
  key: BuiltinSceneKey | 'extra';
  extraScene?: ExtraSceneItem;
  index: string;
  title: string;
  start: number;
  end: number;
  caption: string;
}


