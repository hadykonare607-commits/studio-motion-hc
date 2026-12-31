import leaPortrait from '@/src/assets/images/avatar_lea_client_1794776388546.jpg';
import thomasPortrait from '@/src/assets/images/avatar_thomas_coach_1794776389516.jpg';
import inesPortrait from '@/src/assets/images/avatar_ines_founder_1794776388813.jpg';
import karimPortrait from '@/src/assets/images/avatar_karim_lead_1794776390025.jpg';
import {
  AspectRatioId,
  AudioMixConfig,
  AudioMoodId,
  BuiltinSceneKey,
  ComputedSceneSlot,
  ExtraSceneItem,
  FontPairingId,
  StudioProject,
  VideoEffectsConfig,
  VideoStyleId,
} from '@/src/types/studio';
import { resolveEditorialFilm } from '@/src/motion/cabinetHcEditorial';

export const DEFAULT_AUDIO_MIX: AudioMixConfig = {
  musicSource: 'preset',
  musicVolume: 0.65,
  customMusicUrl: null,
  customMusicName: null,
  sfxEnabled: true,
  sfxVolume: 0.95,
  sfxPack: 'troiscoups',
  voiceUrl: null,
  voiceName: null,
  voiceVolume: 1.25,
  voiceDelaySec: 0,
  duckMusicOnVoice: true,
  voicePersona: 'troiscoups-kore',
  voiceTone: 'troiscoups',
  syncVoiceToVideo: false,
  useAutoSfx: true,
};

export const DEFAULT_VIDEO_EFFECTS: VideoEffectsConfig = {
  particles: false,
  vignette: false,
  scanlines: false,
  grain: false,
  lightLeak: false,
  glitchBeat: false,
  confetti: false,
  borderFrame: false,
  colorFilter: 'none',
  intensity: 0.85,
};

export const DEFAULT_BUILTIN_SEQUENCE: string[] = [
  'builtin:hook',
  'builtin:tension',
  'builtin:solution',
  'builtin:metrics',
  'builtin:pillars',
  'builtin:team',
  'builtin:cta',
];

export interface VideoStyleMeta {
  id: VideoStyleId;
  name: string;
  tag: string;
  description: string;
  defaultFont: FontPairingId;
  defaultAudio: AudioMoodId;
}

export const VIDEO_STYLES: VideoStyleMeta[] = [
  {
    id: 'djida-boutique',
    name: 'Djida Store · Boutique & Produits',
    tag: 'Obsidienne & Fuchsia · 11 Produits + Boutique en Ligne',
    description: 'Présentation boutique Djida Store (11 vraies photos produits, logo officiel PNG, Pack SFX YouTube 25 sons, Boutique en ligne & WhatsApp).',
    defaultFont: 'modern-sans',
    defaultAudio: 'afro-groove',
  },
  {
    id: 'djida-store',
    name: 'Djida Store · La Rose du Raffinement',
    tag: 'Obsidienne & Fuchsia · E-Commerce Beauté & Parfums',
    description: 'Vidéo promotionnelle dynamique pour Djida Store (captures réelles du site, produits cosmétiques FCFA, avis 5★, TikTok & commande WhatsApp).',
    defaultFont: 'modern-sans',
    defaultAudio: 'afro-groove',
  },
  {
    id: 'renaitre-association',
    name: 'Association RENAÎTRE · Këru Soutura',
    tag: 'Marine, Émeraude & Or · Lieu Sûr & Appel Humain',
    description: 'Présentation officielle de l’Association RENAÎTRE (couleurs Marine/Émeraude/Or, valeurs, domaines d’action et appel final bienveillant).',
    defaultFont: 'modern-sans',
    defaultAudio: 'prestige-piano',
  },
  {
    id: 'cabinet-hc',
    name: 'Cabinet HC · Film Multi-Templates',
    tag: 'Fusion Agence Chart + Troiscoups UI · Encre Nuit & Or',
    description:
      'Présentation brève du Cabinet HC et offre complète combinant tous vos templates envoyés (sans mention d’équipe). Identité Cabinet HC : encre nuit, ivoire et or.',
    defaultFont: 'modern-sans',
    defaultAudio: 'prestige-piano',
  },
  {
    id: 'cabinet-hc-light',
    name: 'Cabinet HC · Éditorial Ivoire',
    tag: 'Papier Ivoire & Or · Film 45 s en 7 actes',
    description:
      'Film éditorial clair inspiré du film de présentation Cabinet HC : Playfair Display, filets d’or, méthode en 4 temps, index des 6 offres, outils propriétaires et carte de visite ivoire → nuit.',
    defaultFont: 'luxury-serif',
    defaultAudio: 'prestige-piano',
  },
  {
    id: 'kinetic-saas',
    name: 'Cinétique B2B',
    tag: 'SaaS · Conseil · Services',
    description: 'Horloges, cartes flottantes en verre dépoli, radar orbital et globe 3D.',
    defaultFont: 'modern-sans',
    defaultAudio: 'corporate-pulse',
  },
  {
    id: 'agence-showcase',
    name: 'Vitrine Agence & App 3D',
    tag: 'Agence · Print · Web · Produit',
    description: 'Style Agence Chart : alternance blanc/bleu/rouge, barre de recherche, organigramme et maquettes iPhone + MacBook.',
    defaultFont: 'modern-sans',
    defaultAudio: 'corporate-pulse',
  },
  {
    id: 'troiscoups-ui',
    name: 'UI Tactile & Cartes Motion',
    tag: 'Studio · SaaS · Lancement',
    description: 'Style Troiscoups : cartes verre fumé, interrupteurs animés, courbes de vitesse, waveform & barre 100%.',
    defaultFont: 'modern-sans',
    defaultAudio: 'minimal-ambient',
  },
  {
    id: 'editorial-prestige',
    name: 'Éditorial & Prestige',
    tag: 'Immobilier · Luxe · Hôtellerie',
    description: 'Volets d’architecture, typographie serif élégante et cadres lumineux feutrés.',
    defaultFont: 'luxury-serif',
    defaultAudio: 'prestige-piano',
  },
  {
    id: 'brutalist-impact',
    name: 'Impact Brutaliste',
    tag: 'Événements · Retail · Startups',
    description: 'Mots géants plein écran, flashs contrastés et rubans typographiques rapides.',
    defaultFont: 'brutalist-display',
    defaultAudio: 'urban-impact',
  },
  {
    id: 'data-story',
    name: 'Data Story & KPI',
    tag: 'Fintech · Banque · ONG',
    description: 'Grille analytique, compteurs odomètres, barres et courbes de croissance animées.',
    defaultFont: 'tech-mono',
    defaultAudio: 'minimal-ambient',
  },
  {
    id: 'portrait-spotlight',
    name: 'Portrait & Confiance',
    tag: 'Santé · Avocats · Coachs',
    description: 'Écran scindé humain, portraits mis en lumière et citations animées.',
    defaultFont: 'modern-sans',
    defaultAudio: 'prestige-piano',
  },
];

export interface ColorPalettePreset {
  name: string;
  bgColor: string;
  accentColor: string;
  secondaryColor: string;
}

export const COLOR_PALETTES: ColorPalettePreset[] = [
  { name: 'Djida Store · Obsidienne & Fuchsia', bgColor: '#0b070e', accentColor: '#e11d74', secondaryColor: '#f472b6' },
  { name: 'RENAÎTRE · Marine, Émeraude & Or', bgColor: '#0b2d5c', accentColor: '#157a67', secondaryColor: '#d99b2b' },
  { name: 'Obsidienne & Or', bgColor: '#08101a', accentColor: '#facc15', secondaryColor: '#d4a72c' },
  { name: 'Émeraude & Citron', bgColor: '#061408', accentColor: '#bef264', secondaryColor: '#84cc16' },
  { name: 'Ivoire & Terracotta', bgColor: '#171210', accentColor: '#fb923c', secondaryColor: '#fde68a' },
  { name: 'Cobalt & Cyan', bgColor: '#060e24', accentColor: '#38bdf8', secondaryColor: '#818cf8' },
  { name: 'Noir & Vermillon', bgColor: '#0d0708', accentColor: '#fb7185', secondaryColor: '#f43f5e' },
  { name: 'Sauge & Crème', bgColor: '#0b1914', accentColor: '#6ee7b7', secondaryColor: '#fef3c7' },
  { name: 'Prune & Champagne', bgColor: '#140b1c', accentColor: '#f5d0fe', secondaryColor: '#eab308' },
  { name: 'Bleu Électrique & Carmin', bgColor: '#0b57ff', accentColor: '#dc1420', secondaryColor: '#f8fafc' },
  { name: 'Bleu Cobalt & Obsidian', bgColor: '#1645d8', accentColor: '#60a5fa', secondaryColor: '#edf1f7' },
  { name: 'Acier & Menthe', bgColor: '#0b1218', accentColor: '#2dd4bf', secondaryColor: '#a7f3d0' },
];

export const CLIENT_PRESETS: StudioProject[] = [
  {
    id: 'preset-djida-boutique',
    projectName: 'Djida Store · Boutique & Produits',
    styleId: 'djida-boutique',
    aspectRatio: '16:9',
    audioMood: 'afro-groove',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'DJIDA STORE',
    sector: 'Boutique en ligne · Cosmétiques, Parfums & Soins Beauté',
    slogan: 'Djida Store, le raffinement à portée de main !',
    logoUrl: '/assets/aistudio/Plan_de_travail_1_e8a0eb47.png',
    bgColor: '#0b070e',
    accentColor: '#e11d74',
    secondaryColor: '#f472b6',
    surfaceColor: '#ffffff',
    mockupImages: [
      '/assets/djida/djida_boutique_grid.jpg',
      '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.40_d0f4a26b.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-11-27_at_17.04.09_2f67035f.jpeg',
    ],
    hookTag: 'ALERTE BEAUTÉ · SÉNÉGAL',
    hookHeadline: 'La boutique en ligne Djida Store, la rose du raffinement, est enfin disponible !',
    hookSubline: 'BOUTIQUE EN LIGNE : espace-hady.onrender.com/?vitrine=djida-store&page=boutique',
    hookClock: '1 000+ PRODUITS',
    tensionHeadline: 'Fini les produits douteux et les commandes compliquées…',
    tensionQuoteBad: 'Produits douteux → Soins testés & Prix doux',
    tensionVerdict: 'Place à des soins testés, des parfums envoûtants et des prix doux, livrés direct chez vous !',
    solutionKicker: 'EN UN SEUL CLIC SUR WHATSAPP & EN LIGNE',
    solutionHeadline: 'Teint, collagène, parfums, brumes, lèvres roses, savons et livraison express…',
    solutionSubline: '1. Teint & Collagène · 2. Parfums & Brumes Eyfel · 3. Lèvres Roses & Savons · 4. Livraison Express',
    metricsHeadline: 'La boutique en chiffres clés',
    metrics: [
      { value: '1 000+', label: 'Produits en stock immédiatement disponibles' },
      { value: '30+', label: 'Catégories beauté, parfums & accessoires' },
      { value: '250 F – 7 000 F', label: 'Prix accessibles dès 250 FCFA jusqu’à 7 000 FCFA' },
    ],
    pillarsHeadline: 'Craquez pour nos Best-Sellers Boutique',
    pillars: [
      {
        title: 'Gamme Luxury Cocoa & Collagène',
        subtitle: '7 000 FCFA · Soins teint, savons & sérums éclat',
      },
      {
        title: 'Parfums Mousuf & Brumes Eyfel',
        subtitle: '3 500 – 5 000 FCFA · Senteurs orientales & fraîches',
      },
      {
        title: 'Kits Lèvres Roses & Blanchiment',
        subtitle: '250 – 3 500 FCFA · Vaseina, Savon miel-curcuma & strips',
      },
    ],
    teamHeadline: 'Qualité, accueil et rapidité : à Dakar, Rufisque et partout au Sénégal, ça suit !',
    team: [
      {
        name: '100 % Satisfaction Client',
        role: 'DAKAR · RUFISQUE · SÉNÉGAL',
        quote: 'Coffrets cadeaux, parfums & soins authentiques expédiés vite.',
        photoUrl: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_17.04.09_2f67035f.jpeg',
      },
      {
        name: 'Boutique en Ligne + WhatsApp',
        role: 'COMMANDE EN 1 CLIC',
        quote: 'Commandez vos coups de cœur directement sur le site ou WhatsApp.',
        photoUrl: '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.01_161fd812.jpeg',
      },
    ],
    ctaHeadline: 'N’attendez plus ! Commandez vos coups de cœur beauté sur WhatsApp ou sur la boutique en ligne.',
    ctaButtonText: 'WhatsApp Direct',
    contactEmail: 'gueyeaida189@gmail.com',
    contactPhone: '+221 77 811 96 99',
    contactWebsite: 'https://espace-hady.onrender.com/?vitrine=djida-store&page=boutique',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: {
      ...DEFAULT_AUDIO_MIX,
      sfxEnabled: true,
      sfxPack: 'youtube-pack',
      sfxVolume: 0.95,
      voicePersona: 'troiscoups-zephyr',
      voiceTone: 'energique',
    },
  },
  {
    id: 'preset-djida-store',
    projectName: 'Djida Store · La Rose du Raffinement',
    styleId: 'djida-store',
    aspectRatio: '16:9',
    audioMood: 'afro-groove',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'DJIDA STORE',
    sector: 'Boutique en ligne · Produits Cosmétiques, Parfums & Accessoires',
    slogan: 'La Rose du Raffinement.',
    logoUrl: '/assets/aistudio/WhatsApp_Image_2026-10-23_at_18.34.26_359d5e57.jpeg',
    bgColor: '#0b070e',
    accentColor: '#e11d74',
    secondaryColor: '#f472b6',
    surfaceColor: '#ffffff',
    mockupImages: [
      '/assets/djida/djida_boutique_grid.jpg',
      '/assets/djida/djida_hero_home.jpg',
      '/assets/djida/djida_tiktok_social.jpg',
    ],
    hookTag: 'LA ROSE DU RAFFINEMENT · COSMÉTIQUES',
    hookHeadline: 'Sublimer votre beauté n’a jamais été aussi simple.',
    hookSubline: 'QUALITÉ PREMIUM • COMMANDE WHATSAPP • DJIDA STORE • DAKAR',
    hookClock: '20 ARTICLES',
    tensionHeadline: 'Fini les produits douteux et les commandes compliquées.',
    tensionQuoteBad: 'Doutes → Raffinement 100% Authentique',
    tensionVerdict: 'Des soins testés, des parfums envoûtants et des prix doux livrés chez vous.',
    solutionKicker: 'LA ROSE DU RAFFINEMENT · QUALITÉ PREMIUM',
    solutionHeadline: 'Djida Store réunit beauté, soins et parfums en un clic sur WhatsApp.',
    solutionSubline: '1. Soins Teint & Collagène · 2. Parfums & Brumes · 3. Lèvres Roses & Savons · 4. Livraison Express',
    metricsHeadline: 'Tout un univers beauté prêt à commander',
    metrics: [
      { value: '20+', label: 'Produits en stock : soins, parfums, lèvres & savons' },
      { value: '5', label: 'Catégories : Teint, Lait de corps, Lèvres, Parfum, Savon' },
      { value: '250 F', label: 'Prix accessibles dès 250 FCFA jusqu’à 7 000 FCFA' },
    ],
    pillarsHeadline: 'Nos Best-Sellers · Disponibles Maintenant',
    pillars: [
      {
        title: 'Gamme Luxury Cocoa & Collagène',
        subtitle: '3 500 – 7 000 FCFA · Soins teint, savons & sérums éclat',
      },
      {
        title: 'Parfums, Brumes & Diffuseurs Eyfel',
        subtitle: '500 – 5 000 FCFA · Brume Bronte, Déodorant arabe, Coffrets',
      },
      {
        title: 'Kit Lèvres Roses & Blanchiment Dentaire',
        subtitle: '250 – 3 500 FCFA · Lips Vaseline, Savon Mbeurbeuf & strips',
      },
    ],
    teamHeadline: 'Une expérience que je recommande sans hésiter. Qualité, accueil et livraison au rendez-vous.',
    team: [
      {
        name: '@queenaidadia · 10.8K J’aime',
        role: 'TIKTOK OFFICIEL DJIDA STORE',
        quote: 'Rejoignez nos 2 700+ abonnées beauté & nouveautés en vidéo.',
        photoUrl: '/assets/djida/djida_tiktok_social.jpg',
      },
      {
        name: 'Commande Directe WhatsApp',
        role: 'RÉPONSE RAPIDE · SÉNÉGAL',
        quote: 'Dakar, Rufisque & expédition rapide partout au Sénégal.',
        photoUrl: '/assets/djida/djida_boutique_grid.jpg',
      },
    ],
    ctaHeadline: 'Commandez vos coups de cœur beauté en un seul message WhatsApp.',
    ctaButtonText: 'Commander sur WhatsApp',
    contactEmail: 'gueyeaida189@gmail.com',
    contactPhone: '+221 77 811 96 99',
    contactWebsite: 'espace-hady.onrender.com/vitrine-djida-store',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: {
      ...DEFAULT_AUDIO_MIX,
      voicePersona: 'troiscoups-zephyr',
      voiceTone: 'energique',
    },
  },
  {
    id: 'preset-association-renaitre',
    projectName: 'Association RENAÎTRE · Këru Soutura',
    styleId: 'renaitre-association',
    aspectRatio: '16:9',
    audioMood: 'prestige-piano',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'ASSOCIATION RENAÎTRE',
    sector: 'Protection, Soutien & Accompagnement des Personnes Victimes de Violences',
    slogan: 'Këru Soutura est votre refuge sûr pour souffler, parler sans peur et vous relever.',
    logoUrl: '/assets/aistudio/PHOTO-2026-11-18-19-24-18.jpg_e96722e7.jpeg',
    bgColor: '#0b2d5c',
    accentColor: '#157a67',
    secondaryColor: '#d99b2b',
    surfaceColor: '#f8fafc',
    mockupImages: [null, null, null],
    hookTag: 'PROTÉGER • SOUTENIR • ACCOMPAGNER',
    hookHeadline: 'Këru Soutura : le lieu sûr pour se relever et retrouver sa dignité.',
    hookSubline: 'Protection · Écoute sans jugement · Bienveillance · Solidarité · Orientation',
    hookClock: '24/7',
    tensionHeadline: 'Trop de personnes souffrent et subissent la violence dans le silence et la peur.',
    tensionQuoteBad: 'Isolement & Silence → Écoute & Protection',
    tensionVerdict: 'La peur doit cesser. Vous méritez un espace sûr, humain et solidaire.',
    solutionKicker: 'BIENVEILLANCE • HUMANITÉ • CONFIDENTIALITÉ',
    solutionHeadline: 'L’Association RENAÎTRE crée un refuge sûr où chaque personne est écoutée et accompagnée.',
    solutionSubline: '1. Accueil avec humanité · 2. Écoute sans jugement · 3. Respect de vos décisions · 4. Orientation qualifiée',
    metricsHeadline: 'Six valeurs sacrées au cœur de chaque accompagnement',
    metrics: [
      { value: '100%', label: 'Confidentialité & respect absolu de votre parole' },
      { value: '0', label: 'Jugement : un accueil digne, humain et solidaire' },
      { value: '360°', label: 'Orientation médicale, psychologique, sociale et judiciaire' },
    ],
    pillarsHeadline: 'Nos Domaines d’Intervention · Protéger, Soutenir, Accompagner',
    pillars: [
      {
        title: 'Écoute, Soutien Moral & Accompagnement',
        subtitle: 'Un espace sûr et bienveillant pour libérer la parole en toute confiance',
      },
      {
        title: 'Sensibilisation, Prévention & Mobilisation',
        subtitle: 'Informer la communauté contre toutes les formes de violences',
      },
      {
        title: 'Orientation vers les Structures Compétentes',
        subtitle: 'Relais adaptés vers les services médicaux, psychologiques, sociaux et judiciaires',
      },
    ],
    teamHeadline: 'Une mobilisation collective et solidaire pour défendre chaque vie et chaque dignité.',
    team: [
      {
        name: 'Pôles Écoute, Sensibilisation & Projets',
        role: 'PRÉVENTION & SOUTIEN QUOTIDIEN',
        quote: 'Accueil humain, libération de la parole et accompagnement attentif.',
        photoUrl: null,
      },
      {
        name: 'Partenariats & Relations Extérieures',
        role: 'RÉSEAU PROTECTEUR & RELAIS',
        quote: 'Orientation coordonnée avec les acteurs engagés pour la protection.',
        photoUrl: null,
      },
    ],
    ctaHeadline: 'À vous qui souffrez, à vous qui vivez l’enfer : vous êtes les bienvenu(e)s ici.',
    ctaButtonText: 'Poussez notre porte • Parlez-nous',
    contactEmail: 'Këru Soutura · Espace Sûr',
    contactPhone: '75 776 73 41  •  78 404 41 77',
    contactWebsite: 'KËRU SOUTURA – LE LIEU SÛR POUR SE RELEVER',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: {
      ...DEFAULT_AUDIO_MIX,
      voicePersona: 'troiscoups-zephyr',
      voiceTone: 'doux',
    },
  },
  {
    id: 'preset-cabinet-hc-master',
    projectName: 'Cabinet HC · Film Offres Multi-Templates',
    styleId: 'cabinet-hc',
    aspectRatio: '16:9',
    audioMood: 'prestige-piano',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'CABINET HC',
    sector: 'Cabinet Hybride · Data Science & Communication d’Influence',
    slogan: 'Du Diagnostic à l’Influence.',
    logoUrl: '/brand/cabinet-hc-monogram.png',
    bgColor: '#0b0f17',
    accentColor: '#c5a059',
    secondaryColor: '#e2c044',
    surfaceColor: '#f6f4ef',
    mockupImages: [null, null, null],
    hookTag: 'CABINET HYBRIDE · DATA & INFLUENCE',
    hookHeadline: 'Vous êtes une entreprise ? Une PME ou vous avez une idée de business ?',
    hookSubline: '+ Startups · PME · Grandes Entreprises · Institutions · Entreprises en difficulté',
    hookClock: '14:04',
    tensionHeadline: 'Sans données réelles, votre communication tire à l’aveugle.',
    tensionQuoteBad: 'Com générique → Com chirurgicale',
    tensionVerdict: 'Nous ne traitons pas les symptômes, nous isolons les causes.',
    solutionKicker: 'CABINET HYBRIDE · DATA & INFLUENCE',
    solutionHeadline: 'Nous allions data science simple et communication d’influence pour une stratégie chirurgicale.',
    solutionSubline: '1. Écoute des enjeux · 2. Data science simple · 3. Diagnostic terrain · 4. Plan d’action chirurgical',
    metricsHeadline: 'Pourquoi notre modèle hybride fait la différence',
    metrics: [
      { value: '4h', label: 'Rapidité : diagnostic clair en quelques heures' },
      { value: '360°', label: 'Précision : data science simple + com d’influence' },
      { value: '100%', label: 'Confidentialité : vos données restent protégées' },
    ],
    pillarsHeadline: 'Nos Offres Complètes · Pour chaque type d’entreprise',
    pillars: [
      {
        title: 'Idées de Business, Projets & Startups',
        subtitle: 'Étude marché & concurrence, positionnement et lancement maîtrisé',
      },
      {
        title: 'PME, Grandes Entreprises & Institutions',
        subtitle: 'Croissance, performance, image de marque & communication d’influence',
      },
      {
        title: 'Entreprises en Difficulté',
        subtitle: 'Diagnostic concret, restructuration, relation client & gestion de crise',
      },
    ],
    teamHeadline: 'Au-delà du conseil : un pilotage sous Contrat de Performance.',
    team: [
      {
        name: 'Contrats 1, 2 ou 3 Mois (Renouvelables)',
        role: 'PILOTAGE & EXÉCUTION CONTINUE',
        quote: 'Veille, contenu, relation client & gestion de crise au quotidien.',
        photoUrl: null,
      },
      {
        name: 'Ancrage Local & Réalité Terrain',
        role: 'DISPONIBILITÉ IMMÉDIATE · SÉNÉGAL',
        quote: 'Exécution avant la théorie · Confiance, réseau & flux Wave / OM.',
        photoUrl: null,
      },
    ],
    ctaHeadline: 'Planifions votre stratégie de communication chirurgicale dès aujourd’hui.',
    ctaButtonText: 'Planifier votre diagnostic',
    contactEmail: 'cabinetch4@gmail.com',
    contactPhone: '78 102 32 65 / 78 543 11 51',
    contactWebsite: 'Dakar · Sénégal',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: {
      ...DEFAULT_AUDIO_MIX,
      musicSource: 'preset',
      musicVolume: 0.8,
      sfxEnabled: true,
      sfxVolume: 0.72,
      sfxPack: 'troiscoups',
      useAutoSfx: true,
      voiceVolume: 1.2,
      duckMusicOnVoice: true,
      voicePersona: 'garcon-charon',
      voiceTone: 'grave',
      voiceStylePrompt:
        'Voix masculine grave et posée, débit lent, ton cabinet de conseil premium ; pauses marquées, aucune emphase publicitaire.',
      // Script voix off Cabinet HC (7 scènes) : prêt pour la synchronisation de l’enregistrement.
      voiceScripts: {
        'builtin:hook':
          'Vous êtes une entreprise, une PME ? Ou vous avez une idée de business ?',
        'builtin:tension':
          'Sans données réelles, votre communication tire à l’aveugle. Ici, nous isolons les causes, pas les symptômes.',
        'builtin:solution':
          'Un cabinet hybride : data science simple et communication d’influence. Quatre étapes : écoute, data, diagnostic, plan d’action.',
        'builtin:metrics':
          'Un diagnostic clair en quatre heures. Une vision à trois cent soixante degrés. Une confidentialité absolue.',
        'builtin:pillars':
          'Idées de business, PME, grandes entreprises, institutions, entreprises en difficulté : une offre complète pour chaque situation.',
        'builtin:team':
          'Un pilotage sous contrat de performance, d’un à trois mois. Une exécution ancrée sur le terrain.',
        'builtin:cta':
          'Cabinet HC. Du diagnostic à l’influence. Planifions votre diagnostic. Appelez-nous au 78 102 32 65.',
      },
    },
  },
  {
    id: 'preset-cabinet-hc-light',
    projectName: 'Cabinet HC · Éditorial Ivoire (45 s)',
    styleId: 'cabinet-hc-light',
    aspectRatio: '16:9',
    audioMood: 'prestige-piano',
    fontPairing: 'luxury-serif',
    durationSec: 45,
    companyName: 'Cabinet HC',
    sector: 'Conseil & Data · Diagnostic, stratégie et pilotage',
    slogan: 'La décision, prouvée par les données.',
    logoUrl: '/brand/cabinet-hc-monogram.png',
    bgColor: '#f7f5ef',
    accentColor: '#c5a059',
    secondaryColor: '#e2c044',
    surfaceColor: '#0b0f17',
    mockupImages: [null, null, null],
    hookTag: 'CABINET HC · CONSEIL & DATA',
    hookHeadline: 'Les données sont partout.',
    hookSubline: '',
    hookClock: '00:45',
    tensionHeadline: 'La décision, elle, se cherche.',
    tensionQuoteBad: 'Données éparses → Décision lisible',
    tensionVerdict: 'Sans lecture claire, chaque choix devient un pari.',
    solutionKicker: 'CABINET HC · CONSEIL & DATA',
    solutionHeadline: 'La décision, prouvée par les données.',
    solutionSubline: '',
    metricsHeadline: '',
    metrics: [
      { value: '01', label: 'Diagnostiquer — Vos chiffres & signaux' },
      { value: '02', label: 'Prioriser — Votre marché & enjeux' },
      { value: '03', label: 'Décider — Arbitrage & maîtrise des risques' },
    ],
    pillarsHeadline: 'Six offres, une même exigence.',
    pillars: [
      {
        title: 'Diagnostic Flash',
        subtitle: 'pour y voir clair',
      },
      {
        title: 'Lancement 360',
        subtitle: 'pour sécuriser une entrée',
      },
      {
        title: 'Performance',
        subtitle: 'pour piloter chaque mois',
      },
    ],
    teamHeadline: 'Une méthode. Des outils propriétaires.',
    team: [
      {
        name: 'HC Analytics Engine',
        role: 'analyse et décision',
        quote: '',
        photoUrl: null,
      },
      {
        name: 'HC Radar',
        role: 'veille et réputation',
        quote: '',
        photoUrl: null,
      },
    ],
    ctaHeadline: 'Parlons de votre prochaine décision.',
    ctaButtonText: 'Parlons de votre prochaine décision.',
    contactEmail: 'cabinetch4@gmail.com',
    contactPhone: '78 102 32 65 / 78 543 11 51',
    contactWebsite: '',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    filmLight: {
      headerTag: 'CABINET HC · Conseil & Data',
      endTag: 'GROUPE HC',
      city: 'DAKAR, SÉNÉGAL',
      closingLine: 'Des décisions claires. Un plan exécutable.',
      endTagline: "Du diagnostic à l'influence.",
      steps: [
        { title: 'Diagnostiquer.', caption: 'Vos chiffres & signaux' },
        { title: 'Prioriser.', caption: 'Votre marché & enjeux' },
        { title: 'Décider.', caption: 'Arbitrage & maîtrise des risques' },
        { title: 'Piloter.', caption: 'Plan exécutable par vos équipes' },
      ],
      offers: [
        { title: 'Diagnostic Flash', subtitle: 'pour y voir clair' },
        { title: 'Lancement 360', subtitle: 'pour sécuriser une entrée' },
        { title: 'Performance', subtitle: 'pour piloter chaque mois' },
        { title: 'Cellule de crise', subtitle: 'pour réagir vite' },
        { title: 'Observatoire / étude', subtitle: 'pour lire votre marché' },
        { title: 'Conseil de board', subtitle: 'pour prendre du recul' },
      ],
      tools: [
        { name: 'HC Analytics Engine', caption: 'analyse et décision' },
        { name: 'HC Radar', caption: 'veille et réputation' },
      ],
    },
    audioMix: {
      ...DEFAULT_AUDIO_MIX,
      // Musique de fond : « Party Robot » (mixkit-party-robot-1254.mp3) fournie
      // par le client, bouclée sur 45 s. MP3 source déjà masterisé fort
      // (I −13,6 LUFS, TP +0,3 dBTP) : musicVolume 0.28 calibré par mesures des
      // stems pour viser ≈ −15 LUFS, voix ≈ 12 dB au-dessus de la musique
      // duckée pendant la parole et musique nettement audible dans les respirations.
      musicSource: 'custom',
      musicVolume: 0.28,
      customMusicUrl: '/audio/cabinet-hc-light/mixkit-party-robot-1254.mp3',
      customMusicName: 'Party Robot (mixkit-party-robot-1254.mp3)',
      sfxEnabled: true,
      sfxVolume: 0.72,
      sfxPack: 'troiscoups',
      useAutoSfx: false,
      // Pack « Cabinet HC · Éditorial » (23 WAV 48 kHz, /assets/sfx/hc-editorial/) :
      // 28 cues calés sur les 7 actes et les transitions du film, dosés sous la voix.
      // Les sons forts (whoosh, riser, affirmation) tombent surtout dans les
      // respirations sans voix ; les clics restent discrets pendant la narration.
      customSfxEvents: [
        // Acte 1 — Ouverture (0 → 5,6 s)
        // Volumes calibrés par mesure du stem SFX seul vs le mix voix + musique :
        // les cues sous la voix restent ~3 à 8 dB sous les pics de parole, les
        // transitions dans les respirations peuvent remonter brièvement.
        { id: 'hcfx-01-flux-ouverture', timeSec: 0.05, type: 'reveal', volume: 0.11, label: 'Flux lumineux', audioUrl: '/assets/sfx/hc-editorial/fx-01-flux-lumineux.wav' },
        { id: 'hcfx-02-clic-titre', timeSec: 1.5, type: 'click', volume: 0.16, label: 'Clic sélection', audioUrl: '/assets/sfx/hc-editorial/fx-10-clic-selection.wav' },
        { id: 'hcfx-03-whoosh-titre2', timeSec: 3.55, type: 'whoosh', volume: 0.28, label: 'Whoosh souffle', audioUrl: '/assets/sfx/hc-editorial/fx-12-whoosh-souffle.wav' },
        // Acte 2 — Tension (5,6 → 9,8 s), transition dissolve à 5,6 s
        { id: 'hcfx-04-flashback-tension', timeSec: 5.2, type: 'impact', volume: 0.21, label: 'Transition flashback', audioUrl: '/assets/sfx/hc-editorial/fx-21-transition-flashback.wav' },
        { id: 'hcfx-05-indice-curseur', timeSec: 6.8, type: 'alert', volume: 0.19, label: 'Indice interface', audioUrl: '/assets/sfx/hc-editorial/fx-06-indice-interface.wav' },
        { id: 'hcfx-06-rejet-verdict', timeSec: 8.15, type: 'alert', volume: 0.3, label: 'Notification rejet', audioUrl: '/assets/sfx/hc-editorial/fx-05-notification-rejet.wav' },
        // Acte 3 — Solution (9,8 → 13,8 s), transition dissolve à 9,8 s
        { id: 'hcfx-07-affirmation-monogramme', timeSec: 9.8, type: 'reveal', volume: 0.3, label: 'Affirmation cyber', audioUrl: '/assets/sfx/hc-editorial/fx-04-affirmation-cyber.wav' },
        { id: 'hcfx-08-riser-promesse', timeSec: 10.35, type: 'riser', volume: 0.21, label: 'Riser swoosh', audioUrl: '/assets/sfx/hc-editorial/fx-13-riser-swoosh.wav' },
        { id: 'hcfx-09-declic-promesse', timeSec: 11.62, type: 'click', volume: 0.28, label: 'Déclic appareil', audioUrl: '/assets/sfx/hc-editorial/fx-16-declic-appareil.wav' },
        // Acte 4 — Méthode (13,8 → 20,4 s), 4 étapes à 14,33 / 15,32 / 16,31 / 17,30 s, clôture à 18,55 s
        { id: 'hcfx-10-balayage-methode', timeSec: 13.72, type: 'whoosh', volume: 0.25, label: 'Balayage rapide', audioUrl: '/assets/sfx/hc-editorial/fx-02-balayage-rapide.wav' },
        { id: 'hcfx-11-clavier-methode', timeSec: 14.05, type: 'type', volume: 0.42, label: 'Clavier (extrait)', audioUrl: '/assets/sfx/hc-editorial/fx-08-clavier-portable.wav', offsetSec: 0.5, durationSec: 3.1 },
        { id: 'hcfx-12-clic-etape-1', timeSec: 14.33, type: 'click', volume: 0.24, label: 'Clic souris sec', audioUrl: '/assets/sfx/hc-editorial/fx-18-clic-souris-sec.wav' },
        { id: 'hcfx-13-clic-etape-2', timeSec: 15.32, type: 'click', volume: 0.2, label: 'Clic souris', audioUrl: '/assets/sfx/hc-editorial/fx-17-clic-souris.wav' },
        { id: 'hcfx-14-clic-etape-3', timeSec: 16.31, type: 'click', volume: 0.2, label: 'Clic sci-fi', audioUrl: '/assets/sfx/hc-editorial/fx-07-clic-sci-fi.wav' },
        { id: 'hcfx-15-double-clic-etape-4', timeSec: 17.3, type: 'click', volume: 0.3, label: 'Double clic', audioUrl: '/assets/sfx/hc-editorial/fx-09-double-clic.wav' },
        { id: 'hcfx-16-whoosh-cloture', timeSec: 18.55, type: 'whoosh', volume: 0.24, label: 'Whoosh simple', audioUrl: '/assets/sfx/hc-editorial/fx-15-whoosh-simple.wav' },
        // Acte 5 — Offres (20,4 → 33,0 s), 6 offres toutes les 2,1 s (20,4 / 22,5 / 24,6 / 26,7 / 28,8 / 30,9 s)
        { id: 'hcfx-17-swoosh-offres', timeSec: 20.36, type: 'whoosh', volume: 0.34, label: 'Swoosh vif', audioUrl: '/assets/sfx/hc-editorial/fx-14-swoosh-vif.wav' },
        { id: 'hcfx-18-clic-offre-2', timeSec: 22.55, type: 'click', volume: 0.22, label: 'Clic sélection', audioUrl: '/assets/sfx/hc-editorial/fx-10-clic-selection.wav' },
        { id: 'hcfx-19-clic-offre-4', timeSec: 26.75, type: 'click', volume: 0.4, label: 'Clic souris', audioUrl: '/assets/sfx/hc-editorial/fx-17-clic-souris.wav' },
        { id: 'hcfx-20-clic-offre-6', timeSec: 30.95, type: 'click', volume: 0.4, label: 'Clic souris sec', audioUrl: '/assets/sfx/hc-editorial/fx-18-clic-souris-sec.wav' },
        // Acte 6 — Outils (33,0 → 37,8 s), transition dissolve à 33,0 s
        { id: 'hcfx-21-transition-outils', timeSec: 32.95, type: 'whoosh', volume: 0.28, label: 'Transition 2', audioUrl: '/assets/sfx/hc-editorial/fx-20-transition-2.wav' },
        { id: 'hcfx-22-whoosh-outils', timeSec: 33.15, type: 'whoosh', volume: 0.24, label: 'Whoosh cinématique', audioUrl: '/assets/sfx/hc-editorial/fx-23-whoosh-cinematique.wav' },
        { id: 'hcfx-23-riser-outils', timeSec: 34.65, type: 'riser', volume: 0.4, label: 'Riser ascendant', audioUrl: '/assets/sfx/hc-editorial/fx-19-riser-ascendant.wav' },
        { id: 'hcfx-24-bip-outils', timeSec: 35.8, type: 'chime', volume: 0.2, label: 'Bip high-tech', audioUrl: '/assets/sfx/hc-editorial/fx-03-bip-high-tech.wav' },
        // Acte 7 — Carte de visite (37,8 → 41,4 s) & clôture encre nuit (41,4 → 45 s)
        { id: 'hcfx-25-souffle-carte', timeSec: 37.75, type: 'whoosh', volume: 0.22, label: 'Souffle long', audioUrl: '/assets/sfx/hc-editorial/fx-22-souffle-long.wav', durationSec: 2.2 },
        { id: 'hcfx-26-obturateur-carte', timeSec: 37.98, type: 'click', volume: 0.46, label: 'Obturateur photo', audioUrl: '/assets/sfx/hc-editorial/fx-11-obturateur-photo.wav' },
        { id: 'hcfx-27-whoosh-nuit', timeSec: 41.08, type: 'whoosh', volume: 0.25, label: 'Whoosh cinématique', audioUrl: '/assets/sfx/hc-editorial/fx-23-whoosh-cinematique.wav' },
        { id: 'hcfx-28-affirmation-cloture', timeSec: 41.48, type: 'reveal', volume: 0.3, label: 'Affirmation cyber', audioUrl: '/assets/sfx/hc-editorial/fx-04-affirmation-cyber.wav' },
      ],
      voiceVolume: 0.3,
      duckMusicOnVoice: true,
      // Voix off enregistrée (prise HD Mathieu) alignée sur la timeline 45 s du film :
      // six clips dédiés (actes 4–5 regroupés pour un ducking continu de la musique).
      // WAV 48 kHz mono, niveaux égalisés (RMS actif ≈ −16 dBFS), crête ≤ −1 dBFS,
      // fins de parole avant 44,2 s (début du fondu de sortie maître).
      voiceName: 'Mathieu · voix off enregistrée (calée sur le film)',
      voiceClips: [
        {
          id: 'vo-mathieu-01-accroche',
          name: 'Voix off · 01 Accroche',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-01-accroche.wav',
          startSec: 0.388,
          durationSec: 3.862,
          volume: 1,
        },
        {
          id: 'vo-mathieu-02-tension',
          name: 'Voix off · 02 Tension',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-02-tension.wav',
          startSec: 5.868,
          durationSec: 2.657,
          volume: 1,
        },
        {
          id: 'vo-mathieu-03-solution',
          name: 'Voix off · 03 Solution',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-03-solution.wav',
          startSec: 9.848,
          durationSec: 3.297,
          volume: 1,
        },
        {
          id: 'vo-mathieu-04-methode-offres',
          name: 'Voix off · 04 Méthode & offres',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-04-methode-offres.wav',
          startSec: 13.5386,
          durationSec: 19.2348,
          volume: 1,
        },
        {
          id: 'vo-mathieu-05-outils',
          name: 'Voix off · 05 Outils',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-05-outils.wav',
          startSec: 33.238,
          durationSec: 4.177,
          volume: 1,
        },
        {
          id: 'vo-mathieu-06-carte-signature',
          name: 'Voix off · 06 Carte & signature',
          audioUrl: '/audio/cabinet-hc-light/vo-mathieu-06-carte-signature.wav',
          startSec: 38.838,
          durationSec: 5.177,
          volume: 1,
        },
      ],
      voicePersona: 'garcon-charon',
      voiceTone: 'grave',
      voiceStylePrompt:
        'Voix masculine grave et posée, débit lent, ton cabinet de conseil premium ; pauses marquées, aucune emphase publicitaire.',
      // Script de la prise Mathieu (6 clips, 7 actes). La transcription réelle
      // omet « Sénégal » et le r final de « Dakar » est très atténué (la
      // transcription automatique écrit « DACA ») ; on retient « Dakar »,
      // cohérent avec la carte « DAKAR, SÉNÉGAL » et le script d'origine.
      voiceScripts: {
        'builtin:hook':
          'Les données sont partout. La décision, elle, se cherche.',
        'builtin:tension':
          'Sans lecture claire, chaque choix devient un pari.',
        'builtin:solution':
          'Cabinet HC. La décision, prouvée par les données.',
        'builtin:metrics':
          'En quatre temps : diagnostiquer, prioriser, décider, piloter. Des décisions claires, un plan exécutable.',
        'builtin:pillars':
          'Diagnostic flash, pour y voir clair. Lancement 360, pour sécuriser une entrée. Performance, pour piloter chaque mois. Cellule de crise, pour réagir vite. Observatoire, pour lire votre marché. Conseil de board, pour prendre du recul.',
        'builtin:team':
          'Deux outils propriétaires. HC Analytics Engine. HC Radar.',
        'builtin:cta':
          'Parlons de votre prochaine décision. Cabinet HC, Dakar, du diagnostic à l’influence.',
      },
    },
  },
  {
    id: 'preset-agence-chart',
    projectName: 'Agence Chart · Vidéo Modèle 100%',
    styleId: 'agence-showcase',
    aspectRatio: '16:9',
    audioMood: 'corporate-pulse',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'AGENCE CHART',
    sector: 'Création Graphique, Impression & Communication Visuelle',
    slogan: 'On conçoit et on imprime...',
    logoUrl: null,
    bgColor: '#0b57ff',
    accentColor: '#dc1420',
    secondaryColor: '#9333ea',
    surfaceColor: '#f8fafc',
    mockupImages: [null, null, null],
    hookTag: 'AGENCE CHART',
    hookHeadline: 'Trouver le bon Imprimeur',
    hookSubline: 'ou le bon Graphiste pour votre projet',
    hookClock: 'www.agencechart.com',
    tensionHeadline: 'Ne doit jamais être un casse tête.',
    tensionQuoteBad: 'Délais flous, impressions approximatives et rendu amateur.',
    tensionVerdict: 'Confiez votre image à une agence spécialisée.',
    solutionKicker: 'Création · Impression · Communication Visuelle',
    solutionHeadline: 'Avec un rendu Professionnel.',
    solutionSubline: 'Pour donner vie à tous vos projets',
    metricsHeadline: 'Découvrez nos différentes prestations & tarifs en ligne',
    metrics: [
      { value: '250+', label: 'Modèles dispo' },
      { value: '80+', label: 'Clients suivis' },
      { value: '50+', label: 'Projets livrés' },
    ],
    pillarsHeadline: 'Besoin d’inspirations ? Découvrez nos réalisations',
    pillars: [
      { title: 'Création Graphique', subtitle: 'Identité & supports' },
      { title: 'L’Impression', subtitle: 'Grand format & packaging' },
      { title: 'La Communication Visuelle', subtitle: 'Stratégie & réseaux' },
    ],
    teamHeadline: 'Vous souhaitez développer vos compétences ?',
    team: [
      {
        name: 'Pôle Studio & Design',
        role: 'Direction Artistique',
        quote: 'On conçoit, on imprime et on forme vos équipes.',
        photoUrl: karimPortrait,
      },
      {
        name: 'Pôle Print & Production',
        role: 'Qualité & Finitions',
        quote: 'Remplissez le formulaire et nous nous occupons de la suite.',
        photoUrl: thomasPortrait,
      },
    ],
    ctaHeadline: 'Prêt à lancer votre projet ?',
    ctaButtonText: 'Demander un devis gratuit',
    contactEmail: 'contact@agencechart.com',
    contactPhone: 'www.agencechart.com',
    contactWebsite: 'www.agencechart.com',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-b2b-saas',
    projectName: 'Nova Strategy · Cinétique B2B',
    styleId: 'kinetic-saas',
    aspectRatio: '16:9',
    audioMood: 'corporate-pulse',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'NOVA STRATEGY',
    sector: 'Conseil B2B & Transformation Digitale',
    slogan: 'De la Donnée à la Décision',
    logoUrl: null,
    bgColor: '#08101a',
    accentColor: '#facc15',
    secondaryColor: '#d4a72c',
    surfaceColor: '#f8fafc',
    mockupImages: [null, null, null],
    hookTag: 'POV :',
    hookHeadline: 'vous décidez à l’instinct pendant que vos données dorment.',
    hookSubline: 'ERP · Facturation · Flux Analytics en temps réel',
    hookClock: '14:04',
    tensionHeadline: 'Des décisions prises sur des suppositions…',
    tensionQuoteBad: 'On pense qu’il suffit de baisser les prix ce trimestre.',
    tensionVerdict: 'La vraie fuite de marge était ailleurs.',
    solutionKicker: 'DECISION ENGINE',
    solutionHeadline: 'Transformez vos flux opérationnels en leviers de croissance immédiate.',
    solutionSubline: 'Algorithmes prédictifs & accompagnement direction',
    metricsHeadline: 'Des résultats mesurables dès la première semaine',
    metrics: [
      { value: '4h', label: 'Diagnostic complet' },
      { value: '360°', label: 'Vision performance' },
      { value: '100%', label: 'Sécurité des données' },
    ],
    pillarsHeadline: 'Trois leviers d’impact',
    pillars: [
      { title: 'Rapidité', subtitle: 'Quelques heures vs des semaines' },
      { title: 'Efficacité', subtitle: 'Data + conseil humain' },
      { title: 'Feuille de Route', subtitle: 'Suivi trimestriel continu' },
    ],
    teamHeadline: 'Direction Conseil',
    team: [
      {
        name: 'Karim Ndiaye',
        role: 'Directeur Stratégie',
        quote: 'Isoler les causes profondes pour accélérer la rentabilité.',
        photoUrl: karimPortrait,
      },
      {
        name: 'Léa Sarr',
        role: 'Lead Data Science',
        quote: 'Transformer la donnée brute en décisions actionnables.',
        photoUrl: leaPortrait,
      },
    ],
    ctaHeadline: 'Passez à l’action dès cette semaine.',
    ctaButtonText: 'Planifier un appel',
    contactEmail: 'contact@novastrategy.sn',
    contactPhone: '+221 77 000 00 00',
    contactWebsite: 'novastrategy.sn',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-troiscoups',
    projectName: 'Troiscoups · Motion Design 100%',
    styleId: 'troiscoups-ui',
    aspectRatio: '16:9',
    audioMood: 'troiscoups-lounge',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'TROISCOUPS',
    sector: 'Studio Motion Design & Identité Visuelle',
    slogan: 'Faites-les rester.',
    logoUrl: null,
    bgColor: '#1645d8',
    accentColor: '#60a5fa',
    secondaryColor: '#07090e',
    surfaceColor: '#edf1f7',
    mockupImages: [null, null, null],
    hookTag: 'Caméra',
    hookHeadline: 'Vous venez de vous arrêter sur une vidéo où rien n’a été filmé.',
    hookSubline: 'Juste du texte, des formes, une interface et du mouvement.',
    hookClock: 'Décor',
    tensionHeadline: 'Le motion design, c’est du texte, des formes et du mouvement.',
    tensionQuoteBad: 'Image fixe → Mouvement',
    tensionVerdict: 'Il se passe quelque chose à chaque seconde.',
    solutionKicker: '4 réglages séparent l’amateur du pro.',
    solutionHeadline: 'Mais bouger ne suffit pas.',
    solutionSubline: '1. Vitesse · 2. Flou · 3. Raccords · 4. Son',
    metricsHeadline: 'Comment ça se fabrique ?',
    metrics: [
      { value: '60 i/s', label: 'Fluidité native' },
      { value: '100%', label: 'Rétention attention' },
      { value: '4K', label: 'Prête à poster' },
    ],
    pillarsHeadline: 'À quoi ça sert ?',
    pillars: [
      { title: 'Lancement', subtitle: 'Annoncer une offre ou appli' },
      { title: 'Service', subtitle: 'Rendre le complexe évident' },
      { title: 'Commerce', subtitle: 'Capter l’attention en 3s' },
    ],
    teamHeadline: 'Si ça s’explique, ça s’anime.',
    team: [
      {
        name: 'Script & Rythme',
        role: 'Une idée par phrase',
        quote: 'Un élément survit et devient le plan suivant.',
        photoUrl: karimPortrait,
      },
      {
        name: 'Sound Design',
        role: 'Calé à l’image près',
        quote: 'Le son tombe pile sur l’image, ni avant ni après.',
        photoUrl: leaPortrait,
      },
    ],
    ctaHeadline: 'Vous avez regardé jusqu’au bout.',
    ctaButtonText: 'Message privé · @troiscoups.fr',
    contactEmail: 'bonjour@troiscoups.fr',
    contactPhone: '@troiscoups.fr',
    contactWebsite: 'troiscoups.fr',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-immobilier',
    projectName: 'Teranga Résidences · Luxe',
    styleId: 'editorial-prestige',
    aspectRatio: '16:9',
    audioMood: 'prestige-piano',
    fontPairing: 'luxury-serif',
    durationSec: 45,
    companyName: 'TERANGA RÉSIDENCES',
    sector: 'Promotion Immobilière Haut Standing',
    slogan: 'L’art d’habiter l’Atlantique',
    logoUrl: null,
    bgColor: '#171210',
    accentColor: '#fb923c',
    secondaryColor: '#fde68a',
    hookTag: 'COLLECTION 2026',
    hookHeadline: 'Des espaces conçus pour traverser le temps face à l’océan.',
    hookSubline: 'Les Almadies · Dakar · Architecture bioclimatique',
    hookClock: '18:30',
    tensionHeadline: 'L’immobilier standard sacrifie la lumière et l’intimité.',
    tensionQuoteBad: 'Vis-à-vis permanent et finitions génériques sans âme.',
    tensionVerdict: 'Votre patrimoine mérite une signature architecturale rare.',
    solutionKicker: 'SIGNATURE ARCHITECTURALE',
    solutionHeadline: '18 résidences privées alliant pierre naturelle, bois noble et vue mer.',
    solutionSubline: 'Terrasses panoramiques & domotique intégrée',
    metricsHeadline: 'Un investissement patrimonial sécurisé',
    metrics: [
      { value: '18', label: 'Villas & Penthouses' },
      { value: '12%', label: 'Rendement locatif visé' },
      { value: '24/7', label: 'Conciergerie privée' },
    ],
    pillarsHeadline: 'Trois garanties exclusives',
    pillars: [
      { title: 'Titre Foncier', subtitle: 'Acte notarié immédiat' },
      { title: 'Matériaux Nobles', subtitle: 'Marbre & teck certifiés' },
      { title: 'Livraison Garantie', subtitle: 'Échéancier maîtrisé' },
    ],
    teamHeadline: 'Maîtrise d’ouvrage & Direction',
    team: [
      {
        name: 'Inès Diallo',
        role: 'Architecte Principale',
        quote: 'Chaque ouverture cadre la lumière dorée de Dakar.',
        photoUrl: inesPortrait,
      },
      {
        name: 'Karim Ndiaye',
        role: 'Directeur des Investissements',
        quote: 'Un accompagnement sur mesure pour résidents et diaspora.',
        photoUrl: karimPortrait,
      },
    ],
    ctaHeadline: 'Réservez votre visite privée sur site.',
    ctaButtonText: 'Recevoir la brochure VIP',
    contactEmail: 'prive@teranga-residences.sn',
    contactPhone: '+221 77 450 18 90',
    contactWebsite: 'teranga-residences.sn',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-fintech',
    projectName: 'KoraPay · Fintech Data',
    styleId: 'data-story',
    aspectRatio: '16:9',
    audioMood: 'minimal-ambient',
    fontPairing: 'tech-mono',
    durationSec: 45,
    companyName: 'KORAPAY',
    sector: 'Infrastructure de Paiement B2B',
    slogan: 'Encaissez partout en Afrique de l’Ouest en 1 API',
    logoUrl: null,
    bgColor: '#060e24',
    accentColor: '#38bdf8',
    secondaryColor: '#818cf8',
    hookTag: 'FINTECH INFRA',
    hookHeadline: '47% des paiements en ligne échouent par friction mobile.',
    hookSubline: 'Cartes · Wave · Orange Money · Virements UEMOA',
    hookClock: '09:15',
    tensionHeadline: 'Intégrer chaque opérateur prend des mois d’ingénierie.',
    tensionQuoteBad: 'Réconciliations manuelles et taux de conversion en chute.',
    tensionVerdict: 'Chaque clic perdu coûte des millions de FCFA.',
    solutionKicker: 'UNIFIED CHECKOUT API',
    solutionHeadline: 'Une seule intégration pour accepter tous les moyens de paiement locaux.',
    solutionSubline: 'Reversements instantanés J+0 & tableau de bord temps réel',
    metricsHeadline: 'Des performances vérifiées à l’échelle',
    metrics: [
      { value: '99.9%', label: 'Disponibilité API' },
      { value: '+38%', label: 'Conversion checkout' },
      { value: '1.2s', label: 'Validation paiement' },
    ],
    pillarsHeadline: 'Conçu pour les équipes exigeantes',
    pillars: [
      { title: 'Multi-Canaux', subtitle: 'Wave, OM, Free, Visa' },
      { title: 'Anti-Fraude', subtitle: 'Scoring temps réel' },
      { title: 'Conformité', subtitle: 'Normes BCEAO & PCI-DSS' },
    ],
    teamHeadline: 'Direction Technique & Produit',
    team: [
      {
        name: 'Karim Mensah',
        role: 'CEO & Co-fondateur',
        quote: 'Simplifier le commerce digital sur tout le continent.',
        photoUrl: karimPortrait,
      },
      {
        name: 'Léa Sarr',
        role: 'VP Engineering',
        quote: 'Une architecture résiliente pensée pour la mobilité.',
        photoUrl: leaPortrait,
      },
    ],
    ctaHeadline: 'Passez en production en moins de 48 heures.',
    ctaButtonText: 'Créer un compte Sandbox',
    contactEmail: 'hello@korapay.africa',
    contactPhone: '+221 33 820 44 10',
    contactWebsite: 'korapay.africa',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-event',
    projectName: 'Dakar Tech Summit · Événement',
    styleId: 'brutalist-impact',
    aspectRatio: '9:16',
    audioMood: 'urban-impact',
    fontPairing: 'brutalist-display',
    durationSec: 30,
    companyName: 'DAKAR TECH SUMMIT',
    sector: 'Sommet International Innovation & Culture',
    slogan: '2 Jours. 40 Speakers. L’Afrique qui crée.',
    logoUrl: null,
    bgColor: '#0d0708',
    accentColor: '#fb7185',
    secondaryColor: '#f43f5e',
    hookTag: 'ÉDITION 2026',
    hookHeadline: 'L’avenir du digital se joue ici et maintenant.',
    hookSubline: '12 & 13 Décembre · CICAD Diamniadio',
    hookClock: '20:00',
    tensionHeadline: 'Ne regardez plus les tendances passer de loin.',
    tensionQuoteBad: 'Réseaux fermés et conférences théoriques sans suite.',
    tensionVerdict: 'Connectez directement avec les décideurs et investisseurs.',
    solutionKicker: 'LE RENDEZ-VOUS',
    solutionHeadline: 'Keynotes, pitchs live, masterclasses IA & networking d’affaires.',
    solutionSubline: '3 500 participants · 18 pays représentés',
    metricsHeadline: 'Le plus grand rassemblement de la région',
    metrics: [
      { value: '3500+', label: 'Participants attendus' },
      { value: '40', label: 'Speakers internationaux' },
      { value: '80', label: 'Startups exposantes' },
    ],
    pillarsHeadline: 'Au programme',
    pillars: [
      { title: 'Main Stage', subtitle: 'Visions & débats' },
      { title: 'Deal Room', subtitle: 'Rencontres VC' },
      { title: 'Night Live', subtitle: 'Showcase créatif' },
    ],
    teamHeadline: 'À l’affiche cette année',
    team: [
      {
        name: 'Thomas Mbaye',
        role: 'Curateur Général',
        quote: 'Provoquer des alliances concrètes entre talents et capitaux.',
        photoUrl: thomasPortrait,
      },
      {
        name: 'Inès Bâ',
        role: 'Directrice Artistique',
        quote: 'Une expérience scénique immersive inédite.',
        photoUrl: inesPortrait,
      },
    ],
    ctaHeadline: 'Les places Early Bird partent vite.',
    ctaButtonText: 'Réserver mon pass',
    contactEmail: 'pass@dakartechsummit.com',
    contactPhone: '+221 78 900 12 34',
    contactWebsite: 'dakartechsummit.com',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: false,
      team: false,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
  {
    id: 'preset-clinique',
    projectName: 'Clinique Almadies · Santé',
    styleId: 'portrait-spotlight',
    aspectRatio: '16:9',
    audioMood: 'prestige-piano',
    fontPairing: 'modern-sans',
    durationSec: 45,
    companyName: 'CLINIQUE ALMADIES',
    sector: 'Pôle Médical & Soins Dentaires',
    slogan: 'L’excellence médicale à visage humain',
    logoUrl: null,
    bgColor: '#0b1914',
    accentColor: '#6ee7b7',
    secondaryColor: '#fef3c7',
    hookTag: 'SANTÉ & SOINS',
    hookHeadline: 'Votre santé mérite écoute, précision et sérénité.',
    hookSubline: 'Imagerie 3D · Urgences · Suivi personnalisé',
    hookClock: '08:30',
    tensionHeadline: 'L’attente interminable et le manque d’explications angoissent.',
    tensionQuoteBad: 'Rendez-vous expédiés en 5 minutes sans suivi clair.',
    tensionVerdict: 'Nous remettons la confiance et la transparence au cœur du soin.',
    solutionKicker: 'APPROCHE HUMAINE',
    solutionHeadline: 'Des protocoles médicaux de pointe dans un cadre apaisant.',
    solutionSubline: 'Prise de rendez-vous en 60 secondes sur WhatsApp',
    metricsHeadline: 'La confiance de milliers de patients',
    metrics: [
      { value: '98%', label: 'Patients satisfaits' },
      { value: '15 min', label: 'Délai d’attente moyen' },
      { value: '12', label: 'Spécialistes dédiés' },
    ],
    pillarsHeadline: 'Nos engagements patients',
    pillars: [
      { title: 'Plateau 3D', subtitle: 'Imagerie haute précision' },
      { title: 'Devis Clairs', subtitle: 'Zéro frais cachés' },
      { title: 'Suivi Continu', subtitle: 'Rappel post-soin' },
    ],
    teamHeadline: 'Notre équipe médicale',
    team: [
      {
        name: 'Dr. Léa Fall',
        role: 'Chirurgienne-Dentiste',
        quote: 'Chaque sourire est unique et mérite un plan de soin doux.',
        photoUrl: leaPortrait,
      },
      {
        name: 'Dr. Thomas Diop',
        role: 'Médecin Directeur',
        quote: 'Allier rigueur hospitalière et chaleur humaine.',
        photoUrl: thomasPortrait,
      },
    ],
    ctaHeadline: 'Prenez rendez-vous dès aujourd’hui.',
    ctaButtonText: 'Réserver une consultation',
    contactEmail: 'accueil@clinique-almadies.sn',
    contactPhone: '+221 33 860 55 00',
    contactWebsite: 'clinique-almadies.sn',
    visibleScenes: {
      hook: true,
      tension: true,
      solution: true,
      metrics: true,
      pillars: true,
      team: true,
      cta: true,
    },
    audioMix: { ...DEFAULT_AUDIO_MIX },
  },
];

export function getDefaultPresetForStyle(styleId: VideoStyleId): StudioProject {
  const matched = CLIENT_PRESETS.find((p) => p.styleId === styleId) ?? CLIENT_PRESETS[0];
  return structuredClone({
    ...matched,
    styleId,
    audioMix: { ...DEFAULT_AUDIO_MIX, ...matched.audioMix },
    mockupImages: matched.mockupImages
      ? ([...(matched.mockupImages as [string | null, string | null, string | null])] as [
          string | null,
          string | null,
          string | null,
        ])
      : [null, null, null],
  });
}

export function getNormalizedSequence(project: StudioProject): string[] {
  const extraIds = (project.extraScenes ?? []).map((e) => e.uid);
  const base =
    project.sceneSequence && project.sceneSequence.length > 0
      ? project.sceneSequence
      : DEFAULT_BUILTIN_SEQUENCE;
  const set = new Set<string>(base);
  for (const id of DEFAULT_BUILTIN_SEQUENCE) set.add(id);
  for (const id of extraIds) set.add(id);
  // Keep valid entries only
  const validExtras = new Set(extraIds);
  const validBuiltins = new Set(DEFAULT_BUILTIN_SEQUENCE);
  return Array.from(set).filter((id) => validBuiltins.has(id) || validExtras.has(id));
}

/**
 * Poids intrinsèques du film « Cabinet HC · Éditorial Ivoire » (durée 45 s) :
 * hook 5,6 s · tension 4,2 s · solution 4,0 s · méthode 6,6 s · offres 12,6 s ·
 * outils 4,8 s · carte de visite 7,2 s. La somme vaut exactement 45 s.
 */
export const CABINET_HC_LIGHT_SCENE_WEIGHTS: Record<BuiltinSceneKey, number> = {
  hook: 5.6 / 45,
  tension: 4.2 / 45,
  solution: 4.0 / 45,
  metrics: 6.6 / 45,
  pillars: 12.6 / 45,
  team: 4.8 / 45,
  cta: 7.2 / 45,
};

function getCabinetHcLightSceneMeta(
  project: StudioProject,
  key: BuiltinSceneKey
): { title: string; weight: number; caption: string } {
  const film = resolveEditorialFilm(project);
  const weight = CABINET_HC_LIGHT_SCENE_WEIGHTS[key];
  switch (key) {
    case 'hook':
      return {
        title: 'Ouverture · Les données sont partout',
        weight,
        caption: `${project.hookHeadline} ${project.tensionHeadline}`.trim(),
      };
    case 'tension':
      return {
        title: 'Tension · La décision se cherche',
        weight,
        caption: `${project.tensionHeadline} ${project.tensionVerdict}`.trim(),
      };
    case 'solution':
      return {
        title: 'Révélation · La promesse',
        weight,
        caption: `${project.solutionKicker} — ${project.slogan}`.trim(),
      };
    case 'metrics':
      return {
        title: 'Méthode · 4 temps',
        weight,
        caption: film.steps
          .map((s) => `${s.title.trim().replace(/[.…]+$/, '')} : ${s.caption.trim().replace(/[.…]+$/, '')}.`)
          .join(' '),
      };
    case 'pillars':
      return {
        title: 'Offres · Index des 6 offres',
        weight,
        caption: film.offers.map((o) => o.title).join(', '),
      };
    case 'team':
      return {
        title: 'Outils propriétaires',
        weight,
        caption: `${project.teamHeadline} ${film.tools
          .map((t) => `${t.name}, ${t.caption}`)
          .join(' ; ')}`.trim(),
      };
    case 'cta':
      return {
        title: 'Carte de visite & clôture',
        weight,
        caption: `${project.slogan} ${project.ctaButtonText}`.trim(),
      };
  }
}

function getBuiltinSceneMeta(
  project: StudioProject,
  key: BuiltinSceneKey
): { title: string; weight: number; caption: string } {
  if (project.styleId === 'cabinet-hc-light') {
    return getCabinetHcLightSceneMeta(project, key);
  }
  const isBoutique = project.styleId === 'djida-boutique';
  switch (key) {
    case 'hook':
      return {
        title: isBoutique ? 'Accroche · Boutique en ligne' : 'Accroche & Contexte',
        weight: isBoutique ? 0.86 : 1.0,
        caption: `${project.hookTag} ${project.hookHeadline}`,
      };
    case 'tension':
      return {
        title: isBoutique ? 'Le Déclic · Soins Testés' : 'Problème & Tension',
        weight: isBoutique ? 1.02 : 1.0,
        caption: `${project.tensionHeadline} ${project.tensionVerdict}`,
      };
    case 'solution':
      return {
        title: isBoutique ? 'Simplicité · Univers Beauté' : 'Révélation & Solution',
        weight: isBoutique ? 1.02 : 1.1,
        caption: `${project.companyName} — ${project.solutionHeadline}`,
      };
    case 'metrics':
      return {
        title: isBoutique ? 'Chiffres Clés (1000+)' : 'Chiffres Clés',
        weight: isBoutique ? 0.86 : 0.95,
        caption: `${project.metricsHeadline} : ${project.metrics.map((m) => `${m.value} ${m.label}`).join(' · ')}`,
      };
    case 'pillars':
      return {
        title: isBoutique ? 'Best-Sellers Boutique' : 'Offre & Piliers',
        weight: isBoutique ? 1.02 : 0.95,
        caption: `${project.pillarsHeadline} : ${project.pillars.map((p) => p.title).join(', ')}.`,
      };
    case 'team':
      if (isBoutique) {
        return {
          title: 'Preuve Sociale · 100%',
          weight: 1.02,
          caption: `${project.teamHeadline} — ${project.team[0].name}`,
        };
      }
      if (project.styleId === 'djida-store') {
        return {
          title: 'Avis 5★ & TikTok',
          weight: 0.95,
          caption: `${project.teamHeadline} — ${project.team[0].name}`,
        };
      }
      if (project.styleId === 'renaitre-association') {
        return {
          title: 'Action Collective & Pôles',
          weight: 0.9,
          caption: `${project.teamHeadline} — ${project.team[0].name} · ${project.team[1].name}`,
        };
      }
      if (project.styleId === 'cabinet-hc') {
        return {
          title: 'Contrats & Atouts HC',
          weight: 0.95,
          caption: `${project.teamHeadline} — ${project.team[0].name} · ${project.team[1].name}`,
        };
      }
      return {
        title: 'Équipe & Visages',
        weight: 0.95,
        caption: `${project.team[0].name} & ${project.team[1].name} — ${project.teamHeadline}`,
      };
    case 'cta':
      return {
        title:
          project.styleId === 'renaitre-association'
            ? 'Appel Final · Vous êtes les bienvenu(e)s'
            : isBoutique
              ? 'Appel à l’Action · Boutique en Ligne'
              : 'Appel à l’Action',
        weight: project.styleId === 'renaitre-association' ? 1.55 : isBoutique ? 1.25 : 1.05,
        caption: `${project.ctaHeadline} ${project.contactPhone || project.contactEmail}`,
      };
  }
}

export function createCustomScene(countHint = 1): ExtraSceneItem {
  return {
    uid: `extra:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sourceKind: 'custom',
    title: `Nouvelle scène ${countHint}`,
    kicker: 'MESSAGE CLÉ',
    headline: 'Votre nouveau message fort qui capte l’attention.',
    subline: 'Double-cliquez sur le texte directement sur la vidéo pour le modifier',
    ctaText: '',
    layout: 'centered',
    weight: 1.0,
    visible: true,
  };
}

export function cloneSceneAsExtra(project: StudioProject, uid: string): ExtraSceneItem {
  const newUid = `extra:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (uid.startsWith('builtin:')) {
    const key = uid.replace('builtin:', '') as BuiltinSceneKey;
    const meta = getBuiltinSceneMeta(project, key);
    return {
      uid: newUid,
      sourceKind: key,
      title: `${meta.title} (Copie)`,
      kicker:
        key === 'hook'
          ? project.hookTag
          : key === 'solution'
          ? project.solutionKicker
          : meta.title.toUpperCase(),
      headline:
        key === 'hook'
          ? project.hookHeadline
          : key === 'tension'
          ? project.tensionHeadline
          : key === 'solution'
          ? project.solutionHeadline
          : key === 'metrics'
          ? project.metricsHeadline
          : key === 'pillars'
          ? project.pillarsHeadline
          : key === 'team'
          ? project.teamHeadline
          : project.ctaHeadline,
      subline:
        key === 'hook'
          ? project.hookSubline
          : key === 'tension'
          ? project.tensionVerdict
          : key === 'solution'
          ? project.solutionSubline
          : project.slogan,
      ctaText: key === 'cta' ? project.ctaButtonText : '',
      layout: 'centered',
      weight: meta.weight,
      visible: true,
      patch: {
        hookTag: project.hookTag,
        hookClock: project.hookClock,
        hookHeadline: project.hookHeadline,
        hookSubline: project.hookSubline,
        tensionHeadline: project.tensionHeadline,
        tensionQuoteBad: project.tensionQuoteBad,
        tensionVerdict: project.tensionVerdict,
        solutionKicker: project.solutionKicker,
        solutionHeadline: project.solutionHeadline,
        solutionSubline: project.solutionSubline,
        metricsHeadline: project.metricsHeadline,
        metrics: [
          { ...project.metrics[0] },
          { ...project.metrics[1] },
          { ...project.metrics[2] },
        ],
        pillarsHeadline: project.pillarsHeadline,
        pillars: [
          { ...project.pillars[0] },
          { ...project.pillars[1] },
          { ...project.pillars[2] },
        ],
        teamHeadline: project.teamHeadline,
        team: [{ ...project.team[0] }, { ...project.team[1] }],
        ctaHeadline: project.ctaHeadline,
        ctaButtonText: project.ctaButtonText,
      },
    };
  }

  const found = (project.extraScenes ?? []).find((e) => e.uid === uid);
  if (found) {
    return {
      ...found,
      uid: newUid,
      title: `${found.title} (Copie)`,
      patch: found.patch ? structuredClone(found.patch) : undefined,
    };
  }

  return createCustomScene((project.extraScenes?.length ?? 0) + 1);
}

export function computeTimeline(project: StudioProject): {
  slots: ComputedSceneSlot[];
  totalDuration: number;
} {
  const seq = getNormalizedSequence(project);
  const extraMap = new Map((project.extraScenes ?? []).map((e) => [e.uid, e]));

  interface PendingSlot {
    uid: string;
    key: BuiltinSceneKey | 'extra';
    extraScene?: ExtraSceneItem;
    title: string;
    weight: number;
    caption: string;
  }

  const active: PendingSlot[] = [];

  for (const uid of seq) {
    if (uid.startsWith('builtin:')) {
      const key = uid.replace('builtin:', '') as BuiltinSceneKey;
      if (!project.visibleScenes[key]) continue;
      const meta = getBuiltinSceneMeta(project, key);
      const customW = project.builtinWeights?.[key];
      // Les poids personnalisés sont bornés (0,25) pour qu’une scène ne disparaisse pas ;
      // les poids intrinsèques du style (ex. Éditorial Ivoire < 0,25) restent intacts.
      active.push({
        uid,
        key,
        title: meta.title,
        weight: customW !== undefined ? Math.max(0.25, customW) : meta.weight,
        caption: meta.caption,
      });
    } else {
      const extra = extraMap.get(uid);
      if (!extra || !extra.visible) continue;
      const merged = extra.patch ? { ...project, ...extra.patch } : project;
      const caption =
        extra.sourceKind === 'custom'
          ? `${extra.kicker} ${extra.headline}`
          : getBuiltinSceneMeta(merged, extra.sourceKind).caption;
      active.push({
        uid: extra.uid,
        key: 'extra',
        extraScene: extra,
        title: extra.title,
        weight: Math.max(0.3, extra.weight || 1),
        caption,
      });
    }
  }

  const fallbackMeta = getBuiltinSceneMeta(project, 'hook');
  const list =
    active.length > 0
      ? active
      : [
          {
            uid: 'builtin:hook',
            key: 'hook' as const,
            title: fallbackMeta.title,
            weight: 1.0,
            caption: fallbackMeta.caption,
          },
        ];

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

/**
 * Smart instant parser: turns raw pasted client text/brief into populated scene copy
 * without needing any external API call.
 */
export function applyBriefTextToProject(
  base: StudioProject,
  rawBrief: string
): StudioProject {
  const lines = rawBrief
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return base;

  const fullText = lines.join(' ');
  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = fullText.match(/(\+?\d[\d\s.-]{7,16}\d)/);
  const urlMatch = fullText.match(/(https?:\/\/[^\s]+|[a-zA-Z0-9-]+\.(com|fr|sn|io|africa|studio|org))/i);
  const statMatches = fullText.match(/(\+?\d+(?:[.,]\d+)?\s?(?:%|h|j|ans|k|M|x|×|€|\$|FCFA)?)/gi) ?? [];

  const companyName = lines[0].slice(0, 32).toUpperCase();
  const sector = lines[1] ? lines[1].slice(0, 64) : base.sector;
  const slogan = lines[2] ? lines[2].slice(0, 72) : base.slogan;
  const problemLine =
    lines.find((l) => /probl[eè]me|défi|perte|lent|difficile|manque|trop/i.test(l)) ??
    lines[3] ??
    base.hookHeadline;
  const solutionLine =
    lines.find((l) => /solution|grâce|permet|offre|méthode|notre|nous/i.test(l)) ??
    lines[4] ??
    lines[2] ??
    base.solutionHeadline;

  const cleanStats = Array.from(new Set(statMatches.map((s) => s.trim())))
    .filter((s) => s.length >= 2 && s.length <= 10)
    .slice(0, 3);

  return {
    ...base,
    id: `custom-${Date.now()}`,
    projectName: `${lines[0].slice(0, 24)} · Motion`,
    companyName,
    sector,
    slogan,
    hookHeadline: problemLine.slice(0, 95),
    solutionHeadline: solutionLine.slice(0, 95),
    metrics: [
      { value: cleanStats[0] ?? base.metrics[0].value, label: base.metrics[0].label },
      { value: cleanStats[1] ?? base.metrics[1].value, label: base.metrics[1].label },
      { value: cleanStats[2] ?? base.metrics[2].value, label: base.metrics[2].label },
    ],
    contactEmail: emailMatch ? emailMatch[0] : base.contactEmail,
    contactPhone: phoneMatch ? phoneMatch[0].trim() : base.contactPhone,
    contactWebsite: urlMatch ? urlMatch[0].replace(/^https?:\/\//, '') : base.contactWebsite,
  };
}
