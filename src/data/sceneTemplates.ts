import { BackgroundImageConfig, CanvasOverlayItem, ExtraSceneItem } from '@/src/types/studio';

export type SceneTemplateCategory =
  | 'Toutes'
  | 'Accroche'
  | 'Preuve & Chiffres'
  | 'Comparatif'
  | 'Offre & Tarif'
  | 'Avis & Confiance'
  | 'Conclusion';

export interface SceneTemplateEntry {
  id: string;
  category: Exclude<SceneTemplateCategory, 'Toutes'>;
  name: string;
  tagline: string;
  badgeText: string;
  scene: Omit<ExtraSceneItem, 'uid'>;
  starterOverlays?: Omit<CanvasOverlayItem, 'id' | 'scope'>[];
}

export interface PresetBackgroundItem {
  id: string;
  name: string;
  imageUrl: string;
}

export const DEFAULT_BACKGROUND_CONFIG: BackgroundImageConfig = {
  imageUrl: null,
  opacity: 0.78,
  blur: 0,
  scrimOpacity: 0.45,
  fit: 'cover',
  kenBurns: true,
};

function makeSvgBackdrop(svgBody: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">${svgBody}</svg>`
  )}`;
}

export const PRESET_BACKGROUNDS: PresetBackgroundItem[] = [
  {
    id: 'bg-gold-aurora',
    name: 'Or & Obsidienne',
    imageUrl: makeSvgBackdrop(
      `<defs><radialGradient id="g1" cx="25%" cy="30%" r="65%"><stop offset="0%" stop-color="#facc15" stop-opacity="0.52"/><stop offset="55%" stop-color="#78350f" stop-opacity="0.22"/><stop offset="100%" stop-color="#05070d" stop-opacity="1"/></radialGradient><radialGradient id="g2" cx="80%" cy="75%" r="55%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.4"/><stop offset="100%" stop-color="#05070d" stop-opacity="0"/></radialGradient></defs><rect width="1280" height="720" fill="#05070d"/><rect width="1280" height="720" fill="url(#g1)"/><rect width="1280" height="720" fill="url(#g2)"/><circle cx="960" cy="180" r="210" fill="none" stroke="#facc15" stroke-opacity="0.18" stroke-width="2"/><circle cx="960" cy="180" r="320" fill="none" stroke="#facc15" stroke-opacity="0.1" stroke-width="1.5"/>`
    ),
  },
  {
    id: 'bg-cyber-grid',
    name: 'Grille Tech Bleue',
    imageUrl: makeSvgBackdrop(
      `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#040b1f"/><stop offset="100%" stop-color="#0b1f4d"/></linearGradient><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke="#38bdf8" stroke-opacity="0.22" stroke-width="1"/></pattern></defs><rect width="1280" height="720" fill="url(#bg)"/><rect width="1280" height="720" fill="url(#grid)"/><ellipse cx="640" cy="360" rx="420" ry="220" fill="#38bdf8" fill-opacity="0.15"/>`
    ),
  },
  {
    id: 'bg-emerald-studio',
    name: 'Émeraude Glass',
    imageUrl: makeSvgBackdrop(
      `<defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#041512"/><stop offset="50%" stop-color="#063026"/><stop offset="100%" stop-color="#030c0b"/></linearGradient></defs><rect width="1280" height="720" fill="url(#eg)"/><path d="M0,560 C340,420 560,640 1280,320 L1280,720 L0,720 Z" fill="#10b981" fill-opacity="0.22"/><path d="M0,180 C420,280 780,40 1280,220 L1280,0 L0,0 Z" fill="#34d399" fill-opacity="0.14"/>`
    ),
  },
  {
    id: 'bg-crimson-wave',
    name: 'Cinéma Crimson',
    imageUrl: makeSvgBackdrop(
      `<defs><radialGradient id="cr" cx="72%" cy="40%" r="68%"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.48"/><stop offset="55%" stop-color="#450a0a" stop-opacity="0.45"/><stop offset="100%" stop-color="#090406" stop-opacity="1"/></radialGradient></defs><rect width="1280" height="720" fill="#090406"/><rect width="1280" height="720" fill="url(#cr)"/><path d="M-40,620 Q360,340 740,510 T1320,290" fill="none" stroke="#fb7185" stroke-opacity="0.32" stroke-width="3"/>`
    ),
  },
  {
    id: 'bg-violet-mesh',
    name: 'Néon Agence Violet',
    imageUrl: makeSvgBackdrop(
      `<defs><linearGradient id="vm" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#090617"/><stop offset="50%" stop-color="#2e1065"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient></defs><rect width="1280" height="720" fill="url(#vm)"/><circle cx="280" cy="180" r="240" fill="#c084fc" fill-opacity="0.2"/><circle cx="1020" cy="540" r="260" fill="#38bdf8" fill-opacity="0.18"/>`
    ),
  },
  {
    id: 'bg-minimal-lines',
    name: 'Lignes Prestige',
    imageUrl: makeSvgBackdrop(
      `<rect width="1280" height="720" fill="#0b0d13"/><g stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"><line x1="160" y1="0" x2="160" y2="720"/><line x1="480" y1="0" x2="480" y2="720"/><line x1="800" y1="0" x2="800" y2="720"/><line x1="1120" y1="0" x2="1120" y2="720"/><line x1="0" y1="180" x2="1280" y2="180"/><line x1="0" y1="540" x2="1280" y2="540"/></g>`
    ),
  },
];

export const SCENE_TEMPLATE_CATALOG: SceneTemplateEntry[] = [
  {
    id: 'tpl-hook-stat-choc',
    category: 'Accroche',
    name: 'Accroche Statistique Choc',
    tagline: 'Idéal pour capter l’attention dès la 1ère seconde avec un chiffre fort.',
    badgeText: 'Centré + CTA',
    scene: {
      sourceKind: 'custom',
      title: 'Accroche Statistique',
      kicker: 'ALERTE MARCHÉ · 2026',
      headline: '84% des prospects décident en moins de 5 secondes.',
      subline: 'Ne perdez plus votre audience avec une présentation banale.',
      ctaText: '',
      layout: 'centered',
      weight: 1.0,
      visible: true,
    },
    starterOverlays: [
      {
        kind: 'badge',
        x: 0.5,
        y: 0.14,
        width: 0.2,
        height: 0.07,
        rotation: 0,
        fillColor: '#facc15',
        strokeColor: '#ffffff',
        strokeWidth: 0,
        textColor: '#090d14',
        text: 'CHIFFRE CLÉ',
        fontSize: 18,
        opacity: 1,
        animation: 'pop',
      },
    ],
  },
  {
    id: 'tpl-avant-apres-split',
    category: 'Comparatif',
    name: 'Comparatif Avant / Après',
    tagline: 'Deux cartes côte à côte pour prouver instantanément votre valeur ajoutée.',
    badgeText: 'Split 2 Cartes',
    scene: {
      sourceKind: 'custom',
      title: 'Avant vs Après',
      kicker: 'Méthode lente, coûts imprévus et perte de clients',
      headline: 'Passez de la friction à la maîtrise totale',
      subline: 'Automatisation fluide, ROI mesurable dès le 1er mois',
      ctaText: '',
      layout: 'before-after',
      weight: 1.05,
      visible: true,
      items: [
        { title: 'AVANT', subtitle: '4h de tâches manuelles chaque jour' },
        { title: 'APRÈS', subtitle: 'Tout piloté en 15 min chrono' },
      ],
    },
  },
  {
    id: 'tpl-methode-3-etapes',
    category: 'Preuve & Chiffres',
    name: 'Méthode en 3 Étapes',
    tagline: 'Expliquez votre accompagnement en 3 blocs numérotés très lisibles.',
    badgeText: '3 Cartes Numérotées',
    scene: {
      sourceKind: 'custom',
      title: 'Méthode 3 Étapes',
      kicker: 'COMMENT ÇA MARCHE',
      headline: 'Votre déploiement en 3 étapes simples',
      subline: 'Zéro complexité technique pour vos équipes.',
      ctaText: '',
      layout: 'steps-3',
      weight: 1.1,
      visible: true,
      items: [
        { title: 'Diagnostic Express', subtitle: 'Audit complet en 24 heures' },
        { title: 'Installation Clé en Main', subtitle: 'Configuration sur mesure' },
        { title: 'Croissance Continue', subtitle: 'Suivi & optimisation mensuelle' },
      ],
    },
  },
  {
    id: 'tpl-temoignage-5-etoiles',
    category: 'Avis & Confiance',
    name: 'Témoignage Client 5 Étoiles',
    tagline: 'Preuve sociale élégante avec 5 étoiles dorées, citation et auteur.',
    badgeText: 'Preuve Sociale',
    scene: {
      sourceKind: 'custom',
      title: 'Avis Client 5★',
      kicker: 'AVIS VÉRIFIÉ',
      headline: 'En deux mois, notre chiffre d’affaires entrant a doublé sans augmenter nos coûts.',
      subline: 'Directrice Générale · Groupe Horizon',
      ctaText: '',
      layout: 'testimonial',
      weight: 1.05,
      visible: true,
      authorName: 'Aminata Ndiaye',
      authorRole: 'Directrice Générale · Groupe Horizon',
    },
  },
  {
    id: 'tpl-offre-tarif-vedette',
    category: 'Offre & Tarif',
    name: 'Offre & Tarif Vedette',
    tagline: 'Mettez en avant votre pack phare, son tarif et ses 3 garanties incluses.',
    badgeText: 'Pack + Prix',
    scene: {
      sourceKind: 'custom',
      title: 'Offre Spéciale',
      kicker: 'PACK CROISSANCE',
      headline: 'Votre solution complète prête en 7 jours',
      subline: 'Accompagnement VIP & résultats garantis',
      ctaText: 'Profiter de l’offre',
      layout: 'pricing-spotlight',
      weight: 1.1,
      visible: true,
      priceTag: 'DÈS 190€ / MOIS · -25%',
      items: [
        { title: 'Mise en ligne complète sous 7 jours', subtitle: '' },
        { title: 'Support prioritaire 7j/7 par WhatsApp', subtitle: '' },
        { title: 'Garantie satisfait ou remboursé 30 jours', subtitle: '' },
      ],
    },
  },
  {
    id: 'tpl-chiffre-geant-kpi',
    category: 'Preuve & Chiffres',
    name: 'Chiffre Géant Héroïque',
    tagline: 'Un score impressionnant en taille géante pour marquer les esprits.',
    badgeText: 'Focus KPI',
    scene: {
      sourceKind: 'custom',
      title: 'Record KPI',
      kicker: '+340%',
      headline: 'de croissance moyenne constatée chez nos partenaires',
      subline: 'Données auditées sur les 12 derniers mois',
      ctaText: '',
      layout: 'kpi-focus',
      weight: 0.95,
      visible: true,
    },
  },
  {
    id: 'tpl-carte-verre-logo',
    category: 'Accroche',
    name: 'Carte Verre + Logo Marque',
    tagline: 'Carte vitrée centrée sur le logo du client pour une révélation premium.',
    badgeText: 'Glass Card',
    scene: {
      sourceKind: 'custom',
      title: 'Révélation Marque',
      kicker: 'NOUVELLE EXPÉRIENCE',
      headline: 'L’excellence pensée pour vos clients les plus exigeants.',
      subline: 'Design sur mesure · Performance · Proximité',
      ctaText: '',
      layout: 'split-card',
      weight: 1.0,
      visible: true,
    },
  },
  {
    id: 'tpl-promo-flash-24h',
    category: 'Offre & Tarif',
    name: 'Promotion Flash Limitée',
    tagline: 'Créez l’urgence avec un badge animé et un appel à l’action direct.',
    badgeText: 'Urgence Promo',
    scene: {
      sourceKind: 'custom',
      title: 'Promo Flash',
      kicker: 'OFFRE LIMITÉE · JUSQU’À DIMANCHE',
      headline: '-30% sur votre premier déploiement clé en main.',
      subline: 'Places limitées aux 10 prochains clients inscrits.',
      ctaText: 'Réserver mon créneau',
      layout: 'centered',
      weight: 1.0,
      visible: true,
    },
  },
  {
    id: 'tpl-garantie-zero-risque',
    category: 'Avis & Confiance',
    name: 'Garantie Zéro Risque',
    tagline: 'Levez le dernier frein avant achat en comparant risque vs sécurité.',
    badgeText: 'Réassurance',
    scene: {
      sourceKind: 'custom',
      title: 'Garantie Totale',
      kicker: 'ZÉRO ENGAGEMENT',
      headline: 'Testez sans aucun risque financier',
      subline: 'Installation offerte et résiliation libre',
      ctaText: '',
      layout: 'before-after',
      weight: 1.0,
      visible: true,
      items: [
        { title: 'SANS GARANTIE', subtitle: 'Contrats rigides et frais cachés' },
        { title: 'AVEC NOUS', subtitle: 'Satisfait ou 100% remboursé sous 30j' },
      ],
    },
  },
  {
    id: 'tpl-lancement-produit',
    category: 'Accroche',
    name: 'Lancement Nouveau Produit',
    tagline: 'Annoncez une nouveauté ou une collection avec style éditorial.',
    badgeText: 'Nouveauté',
    scene: {
      sourceKind: 'custom',
      title: 'Lancement Produit',
      kicker: 'NOUVEAUTÉ EXCLUSIVE',
      headline: 'Découvrez la nouvelle génération conçue pour la performance.',
      subline: 'Disponible dès aujourd’hui sur commande directe.',
      ctaText: 'Découvrir maintenant',
      layout: 'centered',
      weight: 1.0,
      visible: true,
    },
  },
  {
    id: 'tpl-onboarding-client',
    category: 'Preuve & Chiffres',
    name: 'Parcours Client Express',
    tagline: 'Montrez la rapidité de votre service en 3 temps forts.',
    badgeText: '3 Étapes Rapides',
    scene: {
      sourceKind: 'custom',
      title: 'Parcours Express',
      kicker: 'RAPIDE & SIMPLE',
      headline: 'Comment démarrer dès aujourd’hui',
      subline: 'En moins de 48 heures chrono.',
      ctaText: '',
      layout: 'steps-3',
      weight: 1.05,
      visible: true,
      items: [
        { title: 'Réservez 15 min', subtitle: 'Appel découverte gratuit' },
        { title: 'Recevez votre plan', subtitle: 'Devis clair et chiffré' },
        { title: 'Lancez votre projet', subtitle: 'Mise en service immédiate' },
      ],
    },
  },
  {
    id: 'tpl-conclusion-vip',
    category: 'Conclusion',
    name: 'Conclusion & Prise de RDV',
    tagline: 'Dernier écran fort pour transformer vos spectateurs en clients.',
    badgeText: 'Clôture CTA',
    scene: {
      sourceKind: 'custom',
      title: 'Clôture VIP',
      kicker: 'PASSEZ À L’ACTION',
      headline: 'Prêt à faire passer votre entreprise au niveau supérieur ?',
      subline: 'Réponse garantie sous 2 heures ouvrées.',
      ctaText: 'Demander un devis gratuit',
      layout: 'pricing-spotlight',
      weight: 1.05,
      visible: true,
      priceTag: 'AUDIT OFFERT CETTE SEMAINE',
      items: [
        { title: 'Étude personnalisée de votre projet', subtitle: '' },
        { title: 'Démonstration en direct en 15 min', subtitle: '' },
        { title: 'Aucune obligation d’engagement', subtitle: '' },
      ],
    },
  },
];
