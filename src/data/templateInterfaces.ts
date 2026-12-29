import { BuiltinSceneKey, VideoStyleId } from '@/src/types/studio';

export interface TemplatePaletteSwatch {
  name: string;
  bgColor: string;
  accentColor: string;
  secondaryColor: string;
  surfaceColor: string;
}

export interface TemplateSceneFieldMeta {
  title: string;
  hint: string;
  fields: Record<string, { label: string; placeholder: string }>;
}

export interface TemplateInterfaceSpec {
  styleId: VideoStyleId;
  workspaceTitle: string;
  workspaceBadge: string;
  subtitle: string;
  isFullVideoClone: boolean;
  identityLabels: {
    companyName: string;
    slogan: string;
  };
  colorLabels: {
    bg: string;
    accent: string;
    secondary: string;
    surface: string;
  };
  palettes: TemplatePaletteSwatch[];
  mediaSlots: {
    sectionTitle: string;
    logoLabel: string;
    photo1Label: string;
    photo1Hint: string;
    photo2Label: string;
    photo2Hint: string;
    mockupTitle: string;
    mockupLabels: [string, string, string];
  };
  scenes: Record<BuiltinSceneKey, TemplateSceneFieldMeta>;
}

const DEFAULT_SCENES_META: Record<BuiltinSceneKey, TemplateSceneFieldMeta> = {
  hook: {
    title: 'Accroche & Contexte',
    hint: 'Captez l’attention dès les 3 premières secondes.',
    fields: {
      hookTag: { label: 'Badge accroche', placeholder: 'POV :' },
      hookClock: { label: 'Horloge / Indicateur', placeholder: '14:04' },
      hookHeadline: { label: 'Titre principal', placeholder: 'Votre accroche choc…' },
      hookSubline: { label: 'Sous-titre', placeholder: 'Contexte ou détail clé' },
    },
  },
  tension: {
    title: 'Problème & Tension',
    hint: 'Mettez en lumière la douleur ou la limite actuelle.',
    fields: {
      tensionHeadline: { label: 'Titre problème', placeholder: 'Ce qui ralentit vos résultats…' },
      tensionQuoteBad: { label: 'Situation bloquante', placeholder: 'Méthode lente ou imprécise' },
      tensionVerdict: { label: 'Constat choc', placeholder: 'Il faut changer d’approche.' },
    },
  },
  solution: {
    title: 'Révélation & Solution',
    hint: 'Présentez votre marque et votre promesse centrale.',
    fields: {
      solutionKicker: { label: 'Surtitre solution', placeholder: 'NOTRE MÉTHODE' },
      solutionHeadline: { label: 'Message solution', placeholder: 'La réponse claire et rapide…' },
      solutionSubline: { label: 'Sous-titre solution', placeholder: 'Bénéfice immédiat' },
    },
  },
  metrics: {
    title: 'Chiffres Clés (3 KPI)',
    hint: 'Prouvez votre impact avec 3 données chiffrées.',
    fields: {
      contactWebsite: { label: 'Lien / Barre info', placeholder: 'www.exemple.com' },
      metricsHeadline: { label: 'Titre des chiffres', placeholder: 'Des résultats mesurables' },
    },
  },
  pillars: {
    title: 'Offre & Piliers',
    hint: 'Détaillez vos 3 piliers ou prestations.',
    fields: {
      pillarsHeadline: { label: 'Titre des piliers', placeholder: 'Nos 3 atouts majeurs' },
    },
  },
  team: {
    title: 'Équipe & Visages',
    hint: 'Humanisez la vidéo avec vos portraits ou pôles.',
    fields: {
      teamHeadline: { label: 'Titre équipe / preuve', placeholder: 'L’équipe dédiée' },
    },
  },
  cta: {
    title: 'Contact & Appel à l’action',
    hint: 'Clôturez avec un bouton clair et vos coordonnées.',
    fields: {
      slogan: { label: 'Slogan de clôture', placeholder: 'Votre promesse finale' },
      ctaButtonText: { label: 'Bouton CTA', placeholder: 'Prendre rendez-vous' },
      contactPhone: { label: 'Téléphone / Handle', placeholder: '+221 77 000 00 00' },
      contactEmail: { label: 'Email', placeholder: 'contact@entreprise.com' },
      contactWebsite: { label: 'Site web / Ville', placeholder: 'entreprise.com' },
    },
  },
};

export const TEMPLATE_INTERFACE_SPECS: Record<VideoStyleId, TemplateInterfaceSpec> = {
  'djida-boutique': {
    styleId: 'djida-boutique',
    workspaceTitle: 'Djida Store · Boutique',
    workspaceBadge: 'BOUTIQUE + PRODUITS',
    subtitle:
      'Vidéo vitrine présentant vos 11 vrais produits (Luxury Cocoa, Parfums Mousuf & Eyfel, Kit Lèvres, Blanchiment, Savon Miel-Curcuma, Coffret Rifakhat), le logo officiel PNG, le Pack 25 SFX et l’appel final vers la boutique en ligne + WhatsApp.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom de la Boutique',
      slogan: 'Signature finale (« le raffinement à portée de main ! »)',
    },
    colorLabels: {
      bg: 'Obsidienne Prune (Fond Site)',
      accent: 'Fuchsia Néon (Boutons & Prix)',
      secondary: 'Rose Doux (Accents & Badges)',
      surface: 'Blanc Éclatant (Scènes Produits)',
    },
    palettes: [
      {
        name: 'Djida Store · Officiel (Obsidienne & Fuchsia)',
        bgColor: '#0b070e',
        accentColor: '#e11d74',
        secondaryColor: '#f472b6',
        surfaceColor: '#ffffff',
      },
      {
        name: 'Rose Velours & Or Chic',
        bgColor: '#160915',
        accentColor: '#ec4899',
        secondaryColor: '#fbbf24',
        surfaceColor: '#fff5f9',
      },
      {
        name: 'Noir Absolu & Framboise',
        bgColor: '#070709',
        accentColor: '#f43f5e',
        secondaryColor: '#fda4af',
        surfaceColor: '#ffffff',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Logo Officiel PNG & Visuels Boutique · Djida Store',
      logoLabel: 'Logo Officiel PNG Djida Store',
      photo1Label: 'Photo Coffret / Preuve 1',
      photo1Hint: 'Mise en avant dans la scène Satisfaction 100%',
      photo2Label: 'Photo Parfum / Preuve 2',
      photo2Hint: 'Carte droite Satisfaction Sénégal',
      mockupTitle: 'Captures Boutique & Produits Phares :',
      mockupLabels: ['Grille Boutique', 'Luxury Cocoa', 'Coffret Cadeau'],
    },
    scenes: {
      hook: {
        title: 'Accroche · Alerte Beauté Sénégal',
        hint: 'Logo officiel PNG DS suivi de 4 produits réels et du lien boutique en ligne.',
        fields: {
          hookTag: { label: 'Badge alerte rose', placeholder: 'ALERTE BEAUTÉ · SÉNÉGAL' },
          hookClock: { label: 'Indicateur stock', placeholder: '1 000+ PRODUITS' },
          hookHeadline: { label: 'Accroche principale', placeholder: 'La boutique en ligne Djida Store, la rose du raffinement, est enfin disponible !' },
          hookSubline: { label: 'Bandeau URL boutique en ligne', placeholder: 'BOUTIQUE EN LIGNE : espace-hady.onrender.com/?vitrine=djida-store&page=boutique' },
        },
      },
      tension: {
        title: 'Le Déclic · Soins Testés & Prix Doux',
        hint: 'Triptyque de vrais produits (Savon Belle Dame, Parfums Orientaux, Vaseline 250 F).',
        fields: {
          tensionHeadline: { label: 'Accroche déclic', placeholder: 'Fini les produits douteux et les commandes compliquées…' },
          tensionQuoteBad: { label: 'Pilule contraste', placeholder: 'Produits douteux → Soins testés & Prix doux' },
          tensionVerdict: { label: 'Promesse plein écran', placeholder: 'Place à des soins testés, des parfums envoûtants et des prix doux, livrés direct chez vous !' },
        },
      },
      solution: {
        title: 'Simplicité · Univers Beauté 1 Clic',
        hint: 'Aperçu grille boutique + 4 catégories animées avec miniatures produits.',
        fields: {
          solutionKicker: { label: 'Badge WhatsApp + En ligne', placeholder: 'EN UN SEUL CLIC SUR WHATSAPP & EN LIGNE' },
          solutionHeadline: { label: 'Liste des catégories', placeholder: 'Teint, collagène, parfums, brumes, lèvres roses, savons et livraison express…' },
          solutionSubline: { label: '4 Univers (séparés par · )', placeholder: '1. Teint & Collagène · 2. Parfums & Brumes Eyfel · 3. Lèvres Roses & Savons · 4. Livraison Express' },
        },
      },
      metrics: {
        title: 'Chiffres Clés · 1 000+ Produits',
        hint: '1 000+ produits, 30+ catégories, 250 F – 7 000 F + Smartphone boutique en ligne.',
        fields: {
          contactWebsite: { label: 'Lien boutique en ligne', placeholder: 'https://espace-hady.onrender.com/?vitrine=djida-store&page=boutique' },
          metricsHeadline: { label: 'Titre chiffres clés', placeholder: 'La boutique en chiffres clés' },
        },
      },
      pillars: {
        title: 'Best-Sellers · 4 Fiches Produits Photo',
        hint: 'Luxury Cocoa (7 000 F), Eyfel, Kit Lèvres Roses & Blanchiment Dentaire.',
        fields: {
          pillarsHeadline: { label: 'Titre Best-Sellers', placeholder: 'Craquez pour nos Best-Sellers Boutique' },
        },
      },
      team: {
        title: 'Preuve Sociale · 100 % Satisfaction',
        hint: 'Jauge 100 %, Dakar / Rufisque / Sénégal et cartes Coffret Rifakhat + Mousuf.',
        fields: {
          teamHeadline: { label: 'Preuve sociale', placeholder: 'Qualité, accueil et rapidité : à Dakar, Rufisque et partout au Sénégal, ça suit !' },
        },
      },
      cta: {
        title: 'Finale · Boutique en Ligne & WhatsApp',
        hint: 'Double carte : lien direct boutique en ligne + bouton WhatsApp +221 77 811 96 99.',
        fields: {
          slogan: { label: 'Signature finale', placeholder: 'Djida Store, le raffinement à portée de main !' },
          ctaButtonText: { label: 'Libellé bouton WhatsApp', placeholder: 'WhatsApp Direct' },
          contactPhone: { label: 'WhatsApp boutique', placeholder: '+221 77 811 96 99' },
          contactEmail: { label: 'Email boutique', placeholder: 'gueyeaida189@gmail.com' },
          contactWebsite: { label: 'URL Boutique en ligne', placeholder: 'https://espace-hady.onrender.com/?vitrine=djida-store&page=boutique' },
        },
      },
    },
  },
  'djida-store': {
    styleId: 'djida-store',
    workspaceTitle: 'Djida Store',
    workspaceBadge: 'E-COMMERCE',
    subtitle:
      'Vidéo promotionnelle dynamique aux couleurs Obsidienne & Fuchsia de Djida Store (« La Rose du Raffinement »), intégrant les captures du site, produits FCFA, avis 5★ et bouton WhatsApp.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom de la Boutique',
      slogan: 'Signature finale (« La Rose du Raffinement. »)',
    },
    colorLabels: {
      bg: 'Obsidienne Prune (Fond Site)',
      accent: 'Fuchsia Néon (Boutons & Badges)',
      secondary: 'Rose Doux (Accents & Lueurs)',
      surface: 'Blanc Éclatant (Scènes Produits)',
    },
    palettes: [
      {
        name: 'Djida Store · Officiel (Obsidienne & Fuchsia)',
        bgColor: '#0b070e',
        accentColor: '#e11d74',
        secondaryColor: '#f472b6',
        surfaceColor: '#ffffff',
      },
      {
        name: 'Rose Velours & Or Chic',
        bgColor: '#160915',
        accentColor: '#ec4899',
        secondaryColor: '#fbbf24',
        surfaceColor: '#fff5f9',
      },
      {
        name: 'Noir Absolu & Framboise',
        bgColor: '#070709',
        accentColor: '#f43f5e',
        secondaryColor: '#fda4af',
        surfaceColor: '#ffffff',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Logo DS & Captures Réelles · Djida Store',
      logoLabel: 'Logo Officiel Djida Store',
      photo1Label: 'Capture TikTok / Social',
      photo1Hint: 'Utilisée dans la scène Communauté TikTok (@queenaidadia)',
      photo2Label: 'Capture Catalogue Produits',
      photo2Hint: 'Visuel boutique complémentaire',
      mockupTitle: 'Écrans du Site & TikTok (Scènes 2, 3, 4 & 5) :',
      mockupLabels: ['Grille Boutique (Produits)', 'Page Accueil Hero', 'Profil TikTok'],
    },
    scenes: {
      hook: {
        title: 'Ouverture Logo DS + Ticker Boutique',
        hint: 'Logo blanc DS éclatant avec étoiles roses puis carte verre Obsidienne & ruban ticker.',
        fields: {
          hookTag: { label: 'Badge devise rose', placeholder: 'LA ROSE DU RAFFINEMENT · COSMÉTIQUES' },
          hookClock: { label: 'Compteur articles', placeholder: '20 ARTICLES' },
          hookHeadline: { label: 'Accroche principale', placeholder: 'Sublimer votre beauté n’a jamais été aussi simple.' },
          hookSubline: { label: 'Bandeau défilant ticker', placeholder: 'QUALITÉ PREMIUM • COMMANDE WHATSAPP • DJIDA STORE • DAKAR' },
        },
      },
      tension: {
        title: 'Split Écran Accueil + Promesse Authenticité',
        hint: 'Texte gauche, vraie page d’accueil à droite et verdict plein écran Fuchsia.',
        fields: {
          tensionHeadline: { label: 'Accroche gauche', placeholder: 'Fini les produits douteux et les commandes compliquées.' },
          tensionQuoteBad: { label: 'Pilule comparative', placeholder: 'Doutes → Raffinement 100% Authentique' },
          tensionVerdict: { label: 'Verdict plein écran', placeholder: 'Des soins testés, des parfums envoûtants et des prix doux livrés chez vous.' },
        },
      },
      solution: {
        title: 'Vitrine Catalogue + 4 Univers Beauté',
        hint: 'Aperçu de la grille boutique réelle suivi des 4 interrupteurs Fuchsia.',
        fields: {
          solutionKicker: { label: 'Surtitre néon', placeholder: 'LA ROSE DU RAFFINEMENT · QUALITÉ PREMIUM' },
          solutionHeadline: { label: 'Promesse boutique', placeholder: 'Djida Store réunit beauté, soins et parfums en un clic sur WhatsApp.' },
          solutionSubline: { label: '4 Univers (séparés par · )', placeholder: '1. Soins Teint & Collagène · 2. Parfums & Brumes · 3. Lèvres Roses & Savons · 4. Livraison Express' },
        },
      },
      metrics: {
        title: 'Chiffres Boutique + iPhone 3D',
        hint: '20+ articles, 5 catégories et prix dès 250 FCFA avec iPhone catalogue animé.',
        fields: {
          contactWebsite: { label: 'URL vitrine', placeholder: 'espace-hady.onrender.com/vitrine-djida-store' },
          metricsHeadline: { label: 'Titre catalogue', placeholder: 'Tout un univers beauté prêt à commander' },
        },
      },
      pillars: {
        title: 'Best-Sellers & Prix FCFA',
        hint: 'Gamme Luxury Cocoa, Parfums & Brumes, Kit Lèvres Roses & Blanchiment.',
        fields: {
          pillarsHeadline: { label: 'Titre Best-Sellers', placeholder: 'Nos Best-Sellers · Disponibles Maintenant' },
        },
      },
      team: {
        title: 'Avis Client 5★ & TikTok @queenaidadia',
        hint: 'Témoignage client du site, jauge 100% et cartes TikTok + WhatsApp.',
        fields: {
          teamHeadline: { label: 'Citation avis client 5★', placeholder: 'Une expérience que je recommande sans hésiter. Qualité, accueil et livraison au rendez-vous.' },
        },
      },
      cta: {
        title: 'Clôture WhatsApp Direct & Site Web',
        hint: 'Pilule WhatsApp + clôture « La Rose du Raffinement. » avec numéro & Dakar.',
        fields: {
          slogan: { label: 'Slogan final géant', placeholder: 'La Rose du Raffinement.' },
          ctaButtonText: { label: 'Bouton commande', placeholder: 'Commander sur WhatsApp' },
          contactPhone: { label: 'WhatsApp boutique', placeholder: '+221 77 811 96 99' },
          contactEmail: { label: 'Email boutique', placeholder: 'gueyeaida189@gmail.com' },
          contactWebsite: { label: 'Lien vitrine en ligne', placeholder: 'espace-hady.onrender.com/vitrine-djida-store' },
        },
      },
    },
  },
  'renaitre-association': {
    styleId: 'renaitre-association',
    workspaceTitle: 'Association RENAÎTRE',
    workspaceBadge: 'KËRU SOUTURA',
    subtitle:
      'Présentation officielle aux couleurs de l’Association RENAÎTRE (Bleu Marine, Vert Émeraude & Or) : mission, 6 valeurs, domaines d’action et appel final chaleureux à ceux qui souffrent.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom de l’Association',
      slogan: 'Message de réconfort final',
    },
    colorLabels: {
      bg: 'Bleu Marine RENAÎTRE (Refuge)',
      accent: 'Vert Émeraude (Espoir & Papillon)',
      secondary: 'Or Chaleureux (Dignité & Lumière)',
      surface: 'Blanc Pur (Clarté & Douceur)',
    },
    palettes: [
      {
        name: 'RENAÎTRE · Officiel (Marine, Émeraude & Or)',
        bgColor: '#0b2d5c',
        accentColor: '#157a67',
        secondaryColor: '#d99b2b',
        surfaceColor: '#f8fafc',
      },
      {
        name: 'Émeraude Espoir & Marine',
        bgColor: '#0f3d3e',
        accentColor: '#10b981',
        secondaryColor: '#f59e0b',
        surfaceColor: '#f8fafc',
      },
      {
        name: 'Nuit Sereine & Or Doux',
        bgColor: '#071b36',
        accentColor: '#1d8a76',
        secondaryColor: '#e0a32e',
        surfaceColor: '#ffffff',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Logo Officiel & Visuels · Association RENAÎTRE',
      logoLabel: 'Médaillon Officiel RENAÎTRE',
      photo1Label: 'Photo / Visuel Scène 2 (Sensibilisation)',
      photo1Hint: 'Illustration affichée à droite de la scène « Briser le Silence »',
      photo2Label: 'Visuel Secondaire',
      photo2Hint: 'Visuel complémentaire optionnel',
      mockupTitle: 'Écran Mobile & Visuels Additionnels :',
      mockupLabels: ['Écran Mobile Écoute', 'Visuel 2', 'Visuel 3'],
    },
    scenes: {
      hook: {
        title: 'Ouverture RENAÎTRE · Këru Soutura',
        hint: 'Médaillon circulaire officiel, devise Protéger • Soutenir • Accompagner et lieu sûr.',
        fields: {
          hookTag: { label: 'Devise triptyque', placeholder: 'PROTÉGER • SOUTENIR • ACCOMPAGNER' },
          hookClock: { label: 'Indicateur disponibilité', placeholder: '24/7' },
          hookHeadline: { label: 'Titre principal', placeholder: 'Këru Soutura : le lieu sûr pour se relever et retrouver sa dignité.' },
          hookSubline: { label: 'Sous-titre mots-clés', placeholder: 'Protection · Écoute sans jugement · Bienveillance · Solidarité · Orientation' },
        },
      },
      tension: {
        title: 'Briser le Silence & l’Isolement',
        hint: 'Nomme la souffrance vécue dans l’ombre et invite à entrer dans un espace protégé.',
        fields: {
          tensionHeadline: { label: 'Constat gauche', placeholder: 'Trop de personnes souffrent et subissent la violence dans le silence et la peur.' },
          tensionQuoteBad: { label: 'Pilule transformation', placeholder: 'Isolement & Silence → Écoute & Protection' },
          tensionVerdict: { label: 'Verdict rassurant', placeholder: 'La peur doit cesser. Vous méritez un espace sûr, humain et solidaire.' },
        },
      },
      solution: {
        title: 'Mission & 4 Engagements',
        hint: 'Accueil avec humanité, écoute sans jugement, respect des décisions, orientation qualifiée.',
        fields: {
          solutionKicker: { label: 'Surtitre valeurs', placeholder: 'BIENVEILLANCE • HUMANITÉ • CONFIDENTIALITÉ' },
          solutionHeadline: { label: 'Mission principale', placeholder: 'L’Association RENAÎTRE crée un refuge sûr où chaque personne est écoutée et accompagnée.' },
          solutionSubline: { label: '4 Engagements (séparés par · )', placeholder: '1. Accueil avec humanité · 2. Écoute sans jugement · 3. Respect de vos décisions · 4. Orientation qualifiée' },
        },
      },
      metrics: {
        title: '6 Valeurs & Garanties + Aperçu Mobile',
        hint: 'Dignité, Solidarité, Écoute, Confidentialité, Engagement, Respect.',
        fields: {
          contactWebsite: { label: 'Sous-titre lieu sûr', placeholder: 'KËRU SOUTURA – LE LIEU SÛR POUR SE RELEVER' },
          metricsHeadline: { label: 'Titre des valeurs', placeholder: 'Six valeurs sacrées au cœur de chaque accompagnement' },
        },
      },
      pillars: {
        title: 'Nos Domaines d’Intervention',
        hint: 'Écoute & accompagnement, Sensibilisation & prévention, Orientation vers les structures compétentes.',
        fields: {
          pillarsHeadline: { label: 'Titre des domaines', placeholder: 'Nos Domaines d’Intervention · Protéger, Soutenir, Accompagner' },
        },
      },
      team: {
        title: 'Action Collective & Pôles Solidaires',
        hint: 'Met en avant les pôles d’écoute, de sensibilisation et le réseau partenaire.',
        fields: {
          teamHeadline: { label: 'Phrase d’engagement collectif', placeholder: 'Une mobilisation collective et solidaire pour défendre chaque vie et chaque dignité.' },
        },
      },
      cta: {
        title: 'Appel Final · Vous Êtes Les Bienvenu(e)s',
        hint: 'Appel vibrant à toutes celles et ceux qui souffrent et vivent l’enfer, avec les numéros directs.',
        fields: {
          slogan: { label: 'Phrase de réconfort sous le titre', placeholder: 'Këru Soutura est votre refuge sûr pour souffler, parler sans peur et vous relever.' },
          ctaButtonText: { label: 'Bouton d’accueil', placeholder: 'Poussez notre porte • Parlez-nous' },
          contactPhone: { label: 'Numéros d’appel directs', placeholder: '75 776 73 41  •  78 404 41 77' },
          contactEmail: { label: 'Nom du lieu', placeholder: 'Këru Soutura · Espace Sûr' },
          contactWebsite: { label: 'Signature officielle', placeholder: 'KËRU SOUTURA – LE LIEU SÛR POUR SE RELEVER' },
        },
      },
    },
  },
  'cabinet-hc': {
    styleId: 'cabinet-hc',
    workspaceTitle: 'Cabinet HC · Film Offres',
    workspaceBadge: 'MULTI-TEMPLATES HC',
    subtitle:
      'Fusion complète de vos modèles Agence Chart & Troiscoups : présentation claire du cabinet hybride (data science simple + communication d’influence), stratégie chirurgicale et offres complètes (sans équipe).',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom du Cabinet / Marque',
      slogan: 'Signature finale (« Du Diagnostic à l’Influence. »)',
    },
    colorLabels: {
      bg: 'Encre Nuit (Fond Prestige)',
      accent: 'Or Cabinet HC (Cadres & Boutons)',
      secondary: 'Or Vif (Accent Cinétique)',
      surface: 'Ivoire Atelier (Contraste Éditorial)',
    },
    palettes: [
      {
        name: 'Cabinet HC · Encre Nuit & Or',
        bgColor: '#0b0f17',
        accentColor: '#c5a059',
        secondaryColor: '#e2c044',
        surfaceColor: '#f6f4ef',
      },
      {
        name: 'Cabinet HC · Or Monogramme & Ivoire',
        bgColor: '#0b0f17',
        accentColor: '#eab30f',
        secondaryColor: '#f2d16b',
        surfaceColor: '#f6f4ef',
      },
      {
        name: 'Encre Bleutée & Bronze',
        bgColor: '#080c14',
        accentColor: '#bc9a20',
        secondaryColor: '#e2c044',
        surfaceColor: '#f6f4ef',
      },
      {
        name: 'Or & Noir Profond',
        bgColor: '#030304',
        accentColor: '#eab30f',
        secondaryColor: '#fff0c2',
        surfaceColor: '#f6f4ef',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Logo Officiel & Écrans 3D · Cabinet HC',
      logoLabel: 'Logo Cabinet HC (Monogramme Or)',
      photo1Label: 'Visuel Scène 1 (Présentation)',
      photo1Hint: 'Remplace la carte de présentation Cabinet Hybride si souhaité',
      photo2Label: 'Visuel Scène 2 (Diagnostic Data)',
      photo2Hint: 'Illustration des données terrain ou capture tableau de bord',
      mockupTitle: 'Écrans 3D iPhone & Carte Finale (Scènes 4, 5 & 7) :',
      mockupLabels: ['iPhone · Stratégie', 'Carte QR / Contact', 'Visuel Bonus'],
    },
    scenes: {
      hook: {
        title: 'Accroche Ciblée & Cabinet Hybride (Glass + Bento)',
        hint: 'Démarre par « Vous êtes une entreprise ? Une idée de business ? » puis présente le modèle hybride Data & Influence.',
        fields: {
          hookTag: { label: 'Surtitre positionnement', placeholder: 'CABINET HYBRIDE · DATA & INFLUENCE' },
          hookClock: { label: 'Indicateur', placeholder: '14:04' },
          hookHeadline: { label: 'Question d’ouverture ciblée', placeholder: 'Vous êtes une entreprise ? Une PME ou vous avez une idée de business ?' },
          hookSubline: { label: 'Cibles nommées (Bento bas)', placeholder: '+ Startups · PME · Grandes Entreprises · Institutions · Entreprises en difficulté' },
        },
      },
      tension: {
        title: 'Philosophie « Isoler les causes »',
        hint: 'Split Agence ivoire (constat à gauche, carte audit à droite, étoile or), pilule comparative (Com générique → chirurgicale) et réticule radar.',
        fields: {
          tensionHeadline: { label: 'Constat gauche', placeholder: 'Sans données réelles, votre communication tire à l’aveugle.' },
          tensionQuoteBad: { label: 'Comparatif (Avant → Après)', placeholder: 'Com générique → Com chirurgicale' },
          tensionVerdict: { label: 'Verdict Radar Hybride', placeholder: 'Nous ne traitons pas les symptômes, nous isolons les causes.' },
        },
      },
      solution: {
        title: 'Modèle Hybride & Stratégie Chirurgicale (4 Étapes)',
        hint: 'Barre Cabinet Hybride, courbe de précision et 4 étapes en switches ON.',
        fields: {
          solutionKicker: { label: 'Barre Cabinet Hybride', placeholder: 'CABINET HYBRIDE · DATA & INFLUENCE' },
          solutionHeadline: { label: 'Promesse stratégie chirurgicale', placeholder: 'Nous allions data science simple et communication d’influence pour une stratégie chirurgicale.' },
          solutionSubline: { label: 'Les 4 étapes (séparées par · )', placeholder: '1. Écoute des enjeux · 2. Data science simple · 3. Diagnostic terrain · 4. Plan d’action chirurgical' },
        },
      },
      metrics: {
        title: '3 Atouts Clés + iPhone 3D Stratégie',
        hint: 'Rapidité (4h), Précision (360°), Confidentialité (100%) et écran mobile.',
        fields: {
          contactWebsite: { label: 'Localisation / Barre info', placeholder: 'Dakar · Sénégal' },
          metricsHeadline: { label: 'Titre valeurs ajoutées', placeholder: 'Pourquoi notre modèle hybride fait la différence' },
        },
      },
      pillars: {
        title: 'Nos Offres Complètes par Profil d’Entreprise',
        hint: 'Idées de business/Startups, PME/Grandes Entreprises/Institutions, Entreprises en difficulté.',
        fields: {
          pillarsHeadline: { label: 'Titre des offres complètes', placeholder: 'Nos Offres Complètes · Pour chaque type d’entreprise' },
        },
      },
      team: {
        title: 'Contrats de Performance & Ancrage Terrain',
        hint: 'Engagement 0% → 100%, Contrats 1–3 mois & Ancrage local (sans mention d’équipe).',
        fields: {
          teamHeadline: { label: 'Titre engagement résultats', placeholder: 'Au-delà du conseil : un pilotage sous Contrat de Performance.' },
        },
      },
      cta: {
        title: 'Carte de Visite Or & Prise de Rendez-vous',
        hint: 'Pilule contact directe + clôture encre nuit & or avec le lockup officiel blanc du Cabinet HC.',
        fields: {
          slogan: { label: 'Signature géante finale', placeholder: 'Du Diagnostic à l’Influence.' },
          ctaButtonText: { label: 'Bouton appel à l’action', placeholder: 'Planifier votre diagnostic' },
          contactPhone: { label: 'Téléphones', placeholder: '78 102 32 65 / 78 543 11 51' },
          contactEmail: { label: 'Email Cabinet HC', placeholder: 'cabinetch4@gmail.com' },
          contactWebsite: { label: 'Ville / Pays', placeholder: 'Dakar · Sénégal' },
        },
      },
    },
  },
  'cabinet-hc-light': {
    styleId: 'cabinet-hc-light',
    workspaceTitle: 'Cabinet HC · Éditorial Ivoire',
    workspaceBadge: 'FILM 45 S · 7 ACTES',
    subtitle:
      'Film éditorial papier ivoire inspiré de la présentation Cabinet HC : Playfair Display, filets d’or, méthode en 4 temps, index des 6 offres, outils propriétaires et carte de visite ivoire → encre nuit.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom du Cabinet (wordmark « Cabinet » + « HC » or)',
      slogan: 'Promesse centrale (« La décision, prouvée par les données. »)',
    },
    colorLabels: {
      bg: 'Papier Ivoire (Fond clair)',
      accent: 'Or Cabinet HC (Filets & libellés)',
      secondary: 'Or Vif (Accents cinétiques)',
      surface: 'Encre Nuit (Carte finale sombre)',
    },
    palettes: [
      {
        name: 'Cabinet HC · Éditorial Ivoire',
        bgColor: '#f7f5ef',
        accentColor: '#c5a059',
        secondaryColor: '#e2c044',
        surfaceColor: '#0b0f17',
      },
      {
        name: 'Ivoire Pur & Or Discret',
        bgColor: '#fbfaf6',
        accentColor: '#b08a2e',
        secondaryColor: '#d4af37',
        surfaceColor: '#10141c',
      },
      {
        name: 'Papier Chaud & Bronze',
        bgColor: '#f4efe4',
        accentColor: '#a17b27',
        secondaryColor: '#d9a441',
        surfaceColor: '#0d1015',
      },
      {
        name: 'Blanc Galerie & Or Royal',
        bgColor: '#f8f8f5',
        accentColor: '#c9a227',
        secondaryColor: '#e8c547',
        surfaceColor: '#0a0d12',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Monogrammes officiels & visuels · Éditorial Ivoire',
      logoLabel: 'Logo de secours (les monogrammes encre & ivoire sont intégrés)',
      photo1Label: 'Visuel libre 1',
      photo1Hint: 'Non utilisé par défaut dans le film éditorial',
      photo2Label: 'Visuel libre 2',
      photo2Hint: 'Non utilisé par défaut dans le film éditorial',
      mockupTitle: 'Écrans 3D (facultatifs, non utilisés par le film éditorial) :',
      mockupLabels: ['Écran 1', 'Écran 2', 'Écran 3'],
    },
    scenes: {
      hook: {
        title: 'Acte 1 · Les données sont partout',
        hint: 'Nuage de chiffres et sinusoïde qui s’alignent en filet d’or, puis les deux titres (le second en italique).',
        fields: {
          hookTag: { label: 'Badge (non affiché dans ce style)', placeholder: 'CABINET HC · CONSEIL & DATA' },
          hookClock: { label: 'Horloge (non affichée dans ce style)', placeholder: '00:45' },
          hookHeadline: { label: 'Titre 1 — romain', placeholder: 'Les données sont partout.' },
          hookSubline: { label: 'Titre 2 — italique', placeholder: 'La décision, elle, se cherche.' },
        },
      },
      tension: {
        title: 'Acte 2 · La décision se cherche',
        hint: 'L’italique monte en tête d’affiche, l’axe gradué cherche la bonne lecture puis se verrouille sur le verdict.',
        fields: {
          tensionHeadline: { label: 'Titre italique (partagé avec l’acte 1)', placeholder: 'La décision, elle, se cherche.' },
          tensionQuoteBad: { label: 'Comparatif (non affiché dans ce style)', placeholder: 'Données éparses → Décision lisible' },
          tensionVerdict: { label: 'Verdict (2 lignes max)', placeholder: 'Sans lecture claire, chaque choix devient un pari.' },
        },
      },
      solution: {
        title: 'Acte 3 · Monogramme & promesse',
        hint: 'Monogramme encre & or, label lettré « CABINET HC · CONSEIL & DATA », promesse Playfair soulignée d’un filet d’or animé.',
        fields: {
          solutionKicker: { label: 'Label or (mono)', placeholder: 'CABINET HC · CONSEIL & DATA' },
          solutionHeadline: { label: 'Promesse centrale', placeholder: 'La décision, prouvée par les données.' },
          solutionSubline: { label: 'Mention libre sous le filet (optionnel)', placeholder: 'Ex. Conseil & Data · Dakar' },
        },
      },
      metrics: {
        title: 'Acte 4 · Méthode en 4 temps',
        hint: 'Ligne d’or à quatre nœuds : Diagnostiquer, Prioriser, Décider, Piloter — glyphes de barres, puis phrase de clôture.',
        fields: {
          contactWebsite: { label: 'Site web (non affiché dans ce style)', placeholder: '' },
          metricsHeadline: { label: 'Surtitre optionnel au-dessus des barres', placeholder: 'Notre méthode' },
        },
      },
      pillars: {
        title: 'Acte 5 · Index des 6 offres',
        hint: 'Colonne éditoriale à gauche (OFFRE 0X / 06, titre, filet or, sous-titre italique) et index des offres à droite, une offre toutes les 2,1 s.',
        fields: {
          pillarsHeadline: { label: 'Titre (non affiché dans ce style)', placeholder: 'Six offres, une même exigence.' },
        },
      },
      team: {
        title: 'Acte 6 · Outils propriétaires',
        hint: '« Une méthode. Des outils propriétaires. » Deux filets d’or, barres animées (HC Analytics Engine) et radar (HC Radar).',
        fields: {
          teamHeadline: { label: 'Titre de l’acte', placeholder: 'Une méthode. Des outils propriétaires.' },
        },
      },
      cta: {
        title: 'Acte 7 · Carte de visite ivoire → nuit',
        hint: 'Cadre or tracé, monogramme, wordmark « Cabinet HC », promesse, invitation italique or, ville et contacts ; fondu au milieu vers la carte encre nuit « GROUPE HC ».',
        fields: {
          slogan: { label: 'Promesse sur la carte ivoire', placeholder: 'La décision, prouvée par les données.' },
          ctaButtonText: { label: 'Invitation (italique or)', placeholder: 'Parlons de votre prochaine décision.' },
          contactPhone: { label: 'Téléphones', placeholder: '78 102 32 65 / 78 543 11 51' },
          contactEmail: { label: 'Email', placeholder: 'cabinetch4@gmail.com' },
          contactWebsite: { label: 'Site web (optionnel)', placeholder: 'www.cabinet-hc.com' },
        },
      },
    },
  },
  'agence-showcase': {
    styleId: 'agence-showcase',
    workspaceTitle: 'Agence Chart · Vidéo 100%',
    workspaceBadge: 'MODÈLE VIDÉO #1',
    subtitle: 'Alternance blanc / bleu / rouge, barre de recherche URL et mockups 3D iPhone & MacBook.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom de l’agence / marque',
      slogan: 'Slogan d’ouverture (« On conçoit et on imprime… »)',
    },
    colorLabels: {
      bg: 'Bleu Agence (Fond dynamique)',
      accent: 'Rouge Carmin (Pixels & Badges)',
      secondary: 'Violet / Halo Accent',
      surface: 'Blanc Studio (Scènes claires)',
    },
    palettes: [
      {
        name: 'Agence Chart (Original)',
        bgColor: '#0b57ff',
        accentColor: '#dc1420',
        secondaryColor: '#9333ea',
        surfaceColor: '#f8fafc',
      },
      {
        name: 'Studio Émeraude & Corail',
        bgColor: '#059669',
        accentColor: '#f43f5e',
        secondaryColor: '#0284c7',
        surfaceColor: '#f8fafc',
      },
      {
        name: 'Marine Prestige & Or',
        bgColor: '#1e3a8a',
        accentColor: '#eab308',
        secondaryColor: '#38bdf8',
        surfaceColor: '#f8fafc',
      },
      {
        name: 'Noir Studio & Électrique',
        bgColor: '#111827',
        accentColor: '#3b82f6',
        secondaryColor: '#a855f7',
        surfaceColor: '#f1f5f9',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Visuels & Écrans 3D · Modèle Agence Chart',
      logoLabel: 'Logo de l’agence (Scène Solution & Clôture)',
      photo1Label: 'Photo Scène 1 (Création)',
      photo1Hint: 'Apparaît dans le cadre droit de la Scène 2 « Casse-tête »',
      photo2Label: 'Photo Scène 2 (Rendu pro)',
      photo2Hint: 'Apparaît dans la Scène 3 « Rendu Professionnel »',
      mockupTitle: 'Écrans 3D iPhone & MacBook (Scènes 4, 5 & 6) :',
      mockupLabels: ['iPhone 1 · Prestations', 'iPhone 2 · Réalisations', 'MacBook · Formations'],
    },
    scenes: {
      hook: {
        title: 'Ouverture Logo & Pixels (« Trouver le bon… »)',
        hint: 'Enchaîne logo, barre d’accroche double ligne et 3 pixels rouges.',
        fields: {
          hookTag: { label: 'Nom / Badge haut', placeholder: 'AGENCE CHART' },
          hookClock: { label: 'URL affichée', placeholder: 'www.agencechart.com' },
          hookHeadline: { label: 'Accroche ligne 1', placeholder: 'Trouver le bon Imprimeur' },
          hookSubline: { label: 'Accroche ligne 2', placeholder: 'ou le bon Graphiste pour votre projet' },
        },
      },
      tension: {
        title: 'Split Photo + Étoile Bleue (« Jamais un casse-tête »)',
        hint: 'Texte à gauche, Photo Scène 1 à droite et étoile bleue rotative.',
        fields: {
          tensionHeadline: { label: 'Titre principal gauche', placeholder: 'Ne doit jamais être un casse tête.' },
          tensionQuoteBad: { label: 'Texte carte problème', placeholder: 'Délais flous et rendu amateur' },
          tensionVerdict: { label: 'Phrase appui bas gauche', placeholder: 'Confiez votre image à une agence.' },
        },
      },
      solution: {
        title: 'Pôles + Photo Rendu Pro',
        hint: 'Logo + Photo Scène 2 à gauche, promesse professionnelle à droite.',
        fields: {
          solutionKicker: { label: 'Barre des 3 métiers', placeholder: 'Création · Impression · Communication Visuelle' },
          solutionHeadline: { label: 'Promesse principale', placeholder: 'Avec un rendu Professionnel.' },
          solutionSubline: { label: 'Complément promesse', placeholder: 'Pour donner vie à tous vos projets' },
        },
      },
      metrics: {
        title: 'Barre Recherche URL + iPhone 3D Prestations',
        hint: 'Affiche votre URL tapée + iPhone 3D à droite + 3 badges tarifs/stats.',
        fields: {
          contactWebsite: { label: 'URL dans la barre de recherche', placeholder: 'www.agencechart.com' },
          metricsHeadline: { label: 'Titre gauche', placeholder: 'Découvrez nos prestations & tarifs en ligne' },
        },
      },
      pillars: {
        title: 'iPhone 3D Réalisations + 3 Pôles',
        hint: 'iPhone 3D à gauche et les 3 cartes prestations à droite.',
        fields: {
          pillarsHeadline: { label: 'Titre réalisations', placeholder: 'Besoin d’inspirations ? Découvrez nos réalisations' },
        },
      },
      team: {
        title: 'MacBook + iPhone Compétences & Pôles',
        hint: 'Duo MacBook + iPhone en perspective 3D avec vos 2 pôles.',
        fields: {
          teamHeadline: { label: 'Titre compétences', placeholder: 'Vous souhaitez développer vos compétences ?' },
        },
      },
      cta: {
        title: 'Clôture Cobalt · Formulaire & Contact',
        hint: 'Logo final, slogan, bouton de devis et site web.',
        fields: {
          slogan: { label: 'Slogan de fin', placeholder: 'On conçoit et on imprime...' },
          ctaButtonText: { label: 'Texte du bouton CTA', placeholder: 'Demander un devis gratuit' },
          contactPhone: { label: 'Téléphone / Site affiché', placeholder: 'www.agencechart.com' },
          contactEmail: { label: 'Email contact', placeholder: 'contact@agencechart.com' },
          contactWebsite: { label: 'Site web', placeholder: 'www.agencechart.com' },
        },
      },
    },
  },

  'troiscoups-ui': {
    styleId: 'troiscoups-ui',
    workspaceTitle: 'Troiscoups · Motion UI 60 i/s',
    workspaceBadge: 'MODÈLE VIDÉO #2',
    subtitle: 'Vidéo complète : iPhone verre fumé, Laptop 60 i/s, radar NX-08, 4 switches, éditeur Bézier & barre 100%.',
    isFullVideoClone: true,
    identityLabels: {
      companyName: 'Nom du Studio / Compte (ex: TROISCOUPS)',
      slogan: 'Phrase choc finale (ex: « Faites-les rester. »)',
    },
    colorLabels: {
      bg: 'Bleu Cobalt Studio (Plans forts & Finale)',
      accent: 'Bleu Électrique (Courbes, Switches & Lueurs)',
      secondary: 'Obsidienne Glass (Cartes fumées & Nuit)',
      surface: 'Blanc Glacé (Plans épurés & Éditeur)',
    },
    palettes: [
      {
        name: 'Troiscoups Cobalt (Vidéo originale)',
        bgColor: '#1645d8',
        accentColor: '#60a5fa',
        secondaryColor: '#07090e',
        surfaceColor: '#edf1f7',
      },
      {
        name: 'Indigo Électrique & Slate',
        bgColor: '#4338ca',
        accentColor: '#38bdf8',
        secondaryColor: '#090d16',
        surfaceColor: '#f1f5f9',
      },
      {
        name: 'Émeraude Néon & Obsidienne',
        bgColor: '#047857',
        accentColor: '#34d399',
        secondaryColor: '#060c0a',
        surfaceColor: '#ecfdf5',
      },
      {
        name: 'Vermillon Studio & Glacé',
        bgColor: '#be123c',
        accentColor: '#fb7185',
        secondaryColor: '#0d0709',
        surfaceColor: '#fff1f2',
      },
    ],
    mediaSlots: {
      sectionTitle: 'Visuels & Écrans UI · Modèle Troiscoups',
      logoLabel: 'Logo / Monogramme Finale (Cercle Cobalt & DM)',
      photo1Label: 'Visuel Studio / Décor (00:05)',
      photo1Hint: 'Image flottante dans la scène « Rien n’a été filmé » (remplace l’aperçu décor)',
      photo2Label: 'Visuel Main / Carte 60 i/s (00:14)',
      photo2Hint: 'Image dans la carte « Image fixe vs Mouvement » et aperçu Laptop',
      mockupTitle: 'Écrans iPhone, QR & Showcase (01:40 – 01:56) :',
      mockupLabels: ['iPhone 01:40 (Prête à poster)', 'Carte DM / QR (01:52)', 'Carte Bonus Finale'],
    },
    scenes: {
      hook: {
        title: 'Ouverture iPhone Glass -> « Rien n’a été filmé » -> Bento',
        hint: 'iPhone verre fumé + chips barrés (Caméra / Décor / Acteur) + carte « Texte + Et du mouvement ».',
        fields: {
          hookTag: { label: 'Chip 1 barrée (ex: Caméra)', placeholder: 'Caméra' },
          hookClock: { label: 'Chip 2 barrée (ex: Décor)', placeholder: 'Décor' },
          hookHeadline: { label: 'Accroche Glass Card', placeholder: 'Vous venez de vous arrêter sur une vidéo où rien n’a été filmé.' },
          hookSubline: { label: 'Barre Bento (+ Et du mouvement)', placeholder: 'Juste du texte, des formes, une interface et du mouvement.' },
        },
      },
      tension: {
        title: 'Laptop 60 i/s -> Fond Cobalt -> Image fixe vs Mouvement -> NX-08',
        hint: 'Laptop « mots · 60 i/s », fondu Cobalt, carte main/visuel + réticule radar NX-08.',
        fields: {
          tensionHeadline: { label: 'Titre fond Cobalt', placeholder: 'Le motion design, c’est du texte, des formes et du mouvement.' },
          tensionQuoteBad: { label: 'Pill Comparatif (Image fixe -> Mouvement)', placeholder: 'Image fixe → Mouvement' },
          tensionVerdict: { label: 'Verdict Collage (0:29 -> La suite)', placeholder: 'Il se passe quelque chose à chaque seconde.' },
        },
      },
      solution: {
        title: '4 Réglages (Vitesse, Flou, Raccords, Son) + 4 Switches ON/OFF',
        hint: 'Courbe de vitesse, flou « Vite », raccords morphing, égaliseur Son et panneau 4 interrupteurs.',
        fields: {
          solutionKicker: { label: 'Sous-titre « 4 réglages »', placeholder: '4 réglages séparent l’amateur du pro.' },
          solutionHeadline: { label: 'Opener Blanc (« Mais bouger ne suffit pas. »)', placeholder: 'Mais bouger ne suffit pas.' },
          solutionSubline: { label: 'Les 4 interrupteurs (séparés par · )', placeholder: '1. Vitesse · 2. Flou · 3. Raccords · 4. Son' },
        },
      },
      metrics: {
        title: 'Diaporama -> Attention -> Script -> Voix off -> Éditeur Bézier',
        hint: 'Courbe Attention qui chute, cartes Script & Voix off waveform, puis vecteur Bézier « mot ».',
        fields: {
          contactWebsite: { label: 'Mot vectoriel Bézier / Site', placeholder: 'mot' },
          metricsHeadline: { label: 'Titre « Comment ça se fabrique ? »', placeholder: 'Comment ça se fabrique ?' },
        },
      },
      pillars: {
        title: 'Laptop 4K -> iPhone « Prête à poster » -> [ • REC ] -> Liste usages',
        hint: 'MacBook 4K, main tenant l’iPhone vertical, viseur REC barré, puis liste verticale à droite.',
        fields: {
          pillarsHeadline: { label: 'Titre usages (« À quoi ça sert ? »)', placeholder: 'À quoi ça sert ?' },
        },
      },
      team: {
        title: '« Si ça s’explique, ça s’anime. » -> Barre 0% à 100% lumineuse',
        hint: 'Titre plein écran Cobalt puis jauge 0% → 100% animée avec cartes Script & Sound Design.',
        fields: {
          teamHeadline: { label: 'Phrase clé Cobalt (01:44)', placeholder: 'Si ça s’explique, ça s’anime.' },
        },
      },
      cta: {
        title: 'Message Privé Instagram (@handle) + Finale Cobalt « Faites-les rester. »',
        hint: 'Barre DM interactive + carte droite puis écran final Cobalt pleine largeur.',
        fields: {
          slogan: { label: 'Phrase finale géante Cobalt', placeholder: 'Faites-les rester.' },
          ctaButtonText: { label: 'Texte bouton / pilule DM', placeholder: 'Message privé · @troiscoups.fr' },
          contactPhone: { label: 'Handle Instagram / @compte', placeholder: '@troiscoups.fr' },
          contactEmail: { label: 'Email studio', placeholder: 'bonjour@troiscoups.fr' },
          contactWebsite: { label: 'Site web / Lien', placeholder: 'troiscoups.fr' },
        },
      },
    },
  },

  'kinetic-saas': {
    styleId: 'kinetic-saas',
    workspaceTitle: 'Cinétique B2B · SaaS & Conseil',
    workspaceBadge: 'MOTEUR CINÉTIQUE',
    subtitle: 'Badge POV, horloges digitales, cartes verre dépoli, radar orbital et globe 3D.',
    isFullVideoClone: false,
    identityLabels: {
      companyName: 'Nom de l’entreprise',
      slogan: 'Promesse / Slogan',
    },
    colorLabels: {
      bg: 'Fond Nuit Cinétique',
      accent: 'Or / Accent Lumineux',
      secondary: 'Teinte Dégradé',
      surface: 'Surface Claire',
    },
    palettes: [
      { name: 'Obsidienne & Or', bgColor: '#08101a', accentColor: '#facc15', secondaryColor: '#d4a72c', surfaceColor: '#f8fafc' },
      { name: 'Cobalt & Cyan', bgColor: '#060e24', accentColor: '#38bdf8', secondaryColor: '#818cf8', surfaceColor: '#f8fafc' },
      { name: 'Émeraude & Citron', bgColor: '#061408', accentColor: '#bef264', secondaryColor: '#84cc16', surfaceColor: '#f8fafc' },
    ],
    mediaSlots: {
      sectionTitle: 'Logo & Portraits Équipe',
      logoLabel: 'Logo client (Badge carré)',
      photo1Label: 'Portrait Membre 1',
      photo1Hint: 'Carte dirigeant / expert gauche (Scène 6)',
      photo2Label: 'Portrait Membre 2',
      photo2Hint: 'Carte dirigeant / expert droite (Scène 6)',
      mockupTitle: 'Visuels additionnels (Calques) :',
      mockupLabels: ['Visuel 1', 'Visuel 2', 'Visuel 3'],
    },
    scenes: DEFAULT_SCENES_META,
  },

  'editorial-prestige': {
    styleId: 'editorial-prestige',
    workspaceTitle: 'Éditorial & Prestige · Luxe',
    workspaceBadge: 'MOTEUR ÉDITORIAL',
    subtitle: 'Volets architecturaux, typographie serif dorée et cadres lumineux feutrés.',
    isFullVideoClone: false,
    identityLabels: {
      companyName: 'Nom de la Maison / Résidence',
      slogan: 'Signature éditoriale',
    },
    colorLabels: {
      bg: 'Fond Architecture Sombre',
      accent: 'Cuivre / Or Chaud',
      secondary: 'Champagne Secondaire',
      surface: 'Ivoire Papier',
    },
    palettes: [
      { name: 'Ivoire & Terracotta', bgColor: '#171210', accentColor: '#fb923c', secondaryColor: '#fde68a', surfaceColor: '#faf7f2' },
      { name: 'Prune & Champagne', bgColor: '#140b1c', accentColor: '#f5d0fe', secondaryColor: '#eab308', surfaceColor: '#faf5ff' },
      { name: 'Sauge & Crème', bgColor: '#0b1914', accentColor: '#6ee7b7', secondaryColor: '#fef3c7', surfaceColor: '#f7fee7' },
    ],
    mediaSlots: {
      sectionTitle: 'Blason & Portraits Direction',
      logoLabel: 'Logo / Blason Prestige',
      photo1Label: 'Portrait 1 (Architecte / Dir.)',
      photo1Hint: 'Affiché dans la scène Maîtrise d’ouvrage',
      photo2Label: 'Portrait 2 (Associé)',
      photo2Hint: 'Affiché dans la scène Maîtrise d’ouvrage',
      mockupTitle: 'Visuels additionnels :',
      mockupLabels: ['Visuel 1', 'Visuel 2', 'Visuel 3'],
    },
    scenes: DEFAULT_SCENES_META,
  },

  'brutalist-impact': {
    styleId: 'brutalist-impact',
    workspaceTitle: 'Impact Brutaliste · Event',
    workspaceBadge: 'MOTEUR BRUTALISTE',
    subtitle: 'Mots géants plein écran, flashs contrastés et rubans typographiques ultra-rythmés.',
    isFullVideoClone: false,
    identityLabels: {
      companyName: 'Nom de l’Événement / Marque',
      slogan: 'Accroche punchline',
    },
    colorLabels: {
      bg: 'Noir Brutaliste',
      accent: 'Vermillon / Néon Choc',
      secondary: 'Flash Secondaire',
      surface: 'Blanc Brut',
    },
    palettes: [
      { name: 'Noir & Vermillon', bgColor: '#0d0708', accentColor: '#fb7185', secondaryColor: '#f43f5e', surfaceColor: '#ffffff' },
      { name: 'Acier & Menthe', bgColor: '#0b1218', accentColor: '#2dd4bf', secondaryColor: '#a7f3d0', surfaceColor: '#f8fafc' },
      { name: 'Obsidienne & Jaune', bgColor: '#09090b', accentColor: '#facc15', secondaryColor: '#ffffff', surfaceColor: '#fafafa' },
    ],
    mediaSlots: {
      sectionTitle: 'Logo & Intervenants',
      logoLabel: 'Badge / Logo Événement',
      photo1Label: 'Speaker / Invité 1',
      photo1Hint: 'Scène À l’affiche',
      photo2Label: 'Speaker / Invité 2',
      photo2Hint: 'Scène À l’affiche',
      mockupTitle: 'Visuels additionnels :',
      mockupLabels: ['Visuel 1', 'Visuel 2', 'Visuel 3'],
    },
    scenes: DEFAULT_SCENES_META,
  },

  'data-story': {
    styleId: 'data-story',
    workspaceTitle: 'Data Story & KPI · Fintech',
    workspaceBadge: 'MOTEUR DATA',
    subtitle: 'Grille analytique, odomètres numériques, barres et courbes de croissance.',
    isFullVideoClone: false,
    identityLabels: {
      companyName: 'Nom de la Plateforme / Fintech',
      slogan: 'Promesse technique',
    },
    colorLabels: {
      bg: 'Bleu Nuit Analytique',
      accent: 'Cyan Data',
      secondary: 'Indigo Grille',
      surface: 'Fond Clair',
    },
    palettes: [
      { name: 'Cobalt & Cyan', bgColor: '#060e24', accentColor: '#38bdf8', secondaryColor: '#818cf8', surfaceColor: '#f8fafc' },
      { name: 'Acier & Menthe', bgColor: '#0b1218', accentColor: '#2dd4bf', secondaryColor: '#a7f3d0', surfaceColor: '#f8fafc' },
      { name: 'Émeraude & Citron', bgColor: '#061408', accentColor: '#bef264', secondaryColor: '#84cc16', surfaceColor: '#f8fafc' },
    ],
    mediaSlots: {
      sectionTitle: 'Logo & Direction Produit',
      logoLabel: 'Logo Produit / API',
      photo1Label: 'Photo Fondateur / Tech 1',
      photo1Hint: 'Scène Direction Technique',
      photo2Label: 'Photo Fondateur / Tech 2',
      photo2Hint: 'Scène Direction Technique',
      mockupTitle: 'Visuels additionnels :',
      mockupLabels: ['Visuel 1', 'Visuel 2', 'Visuel 3'],
    },
    scenes: DEFAULT_SCENES_META,
  },

  'portrait-spotlight': {
    styleId: 'portrait-spotlight',
    workspaceTitle: 'Portrait & Confiance · Santé',
    workspaceBadge: 'MOTEUR PORTRAIT',
    subtitle: 'Écran scindé humain, portraits mis en lumière et citations animées.',
    isFullVideoClone: false,
    identityLabels: {
      companyName: 'Nom du Cabinet / Clinique',
      slogan: 'Engagement humain',
    },
    colorLabels: {
      bg: 'Fond Vert / Confiance',
      accent: 'Menthe / Lumière',
      secondary: 'Crème Douce',
      surface: 'Surface Claire',
    },
    palettes: [
      { name: 'Sauge & Crème', bgColor: '#0b1914', accentColor: '#6ee7b7', secondaryColor: '#fef3c7', surfaceColor: '#f8fafc' },
      { name: 'Acier & Menthe', bgColor: '#0b1218', accentColor: '#2dd4bf', secondaryColor: '#a7f3d0', surfaceColor: '#f8fafc' },
      { name: 'Ivoire & Terracotta', bgColor: '#171210', accentColor: '#fb923c', secondaryColor: '#fde68a', surfaceColor: '#faf7f2' },
    ],
    mediaSlots: {
      sectionTitle: 'Logo & Portraits Praticiens',
      logoLabel: 'Logo Cabinet / Clinique',
      photo1Label: 'Portrait Praticien 1',
      photo1Hint: 'Scène Équipe médicale',
      photo2Label: 'Portrait Praticien 2',
      photo2Hint: 'Scène Équipe médicale',
      mockupTitle: 'Visuels additionnels :',
      mockupLabels: ['Visuel 1', 'Visuel 2', 'Visuel 3'],
    },
    scenes: DEFAULT_SCENES_META,
  },
};

export function getTemplateInterfaceSpec(styleId: VideoStyleId): TemplateInterfaceSpec {
  return TEMPLATE_INTERFACE_SPECS[styleId] ?? TEMPLATE_INTERFACE_SPECS['kinetic-saas'];
}
