import {
  ComputedSceneSlot,
  StudioProject,
  VoiceClipItem,
  VoicePersonaId,
  VoicePlacementInfo,
  VoiceToneId,
} from '@/src/types/studio';
import { resolveEditorialFilm } from '@/src/motion/cabinetHcEditorial';

export const DEFAULT_VOICE_STYLE_PROMPT = '';

export const VOICE_PERSONA_OPTIONS: {
  id: VoicePersonaId;
  gender: 'Fille' | 'Garçon';
  shortLabel: string;
  label: string;
  badge: string;
}[] = [
  {
    id: 'troiscoups-kore',
    gender: 'Fille',
    shortLabel: 'Fille · Posée',
    label: 'Fille · Posée & Studio (Copie Troiscoups)',
    badge: 'Réf.',
  },
  {
    id: 'troiscoups-zephyr',
    gender: 'Fille',
    shortLabel: 'Fille · Douce',
    label: 'Fille · Douce, Claire & Lumineuse',
    badge: 'Douce',
  },
  {
    id: 'garcon-charon',
    gender: 'Garçon',
    shortLabel: 'Garçon · Grave',
    label: 'Garçon · Grave & Prestigieux',
    badge: 'Grave',
  },
  {
    id: 'garcon-puck',
    gender: 'Garçon',
    shortLabel: 'Garçon · Dynamique',
    label: 'Garçon · Jeune & Dynamique',
    badge: 'Vif',
  },
  {
    id: 'garcon-fenrir',
    gender: 'Garçon',
    shortLabel: 'Garçon · Corporate',
    label: 'Garçon · Assuré & Direction Générale',
    badge: 'Pro',
  },
];

export const VOICE_TONE_OPTIONS: {
  id: VoiceToneId;
  label: string;
  hint: string;
}[] = [
  { id: 'troiscoups', label: 'Troiscoups · Posé', hint: 'Rythme net vidéo réf.' },
  { id: 'doux', label: 'Doux & Chaleureux', hint: 'Feutré et apaisant' },
  { id: 'grave', label: 'Grave & Solennel', hint: 'Profond et prestigieux' },
  { id: 'energique', label: 'Dynamique & Pub', hint: 'Rythmé et percutant' },
  { id: 'chirurgical', label: 'Pro & Chirurgical', hint: 'Précis et incisif' },
];

export interface NarrationSegment {
  uid: string;
  index: string;
  title: string;
  start: number;
  end: number;
  text: string;
}

const voiceBlobCache = new Map<
  string,
  {
    voiceUrl: string;
    voiceName: string;
    durationSec: number;
    placements: VoicePlacementInfo[];
    voiceClips: VoiceClipItem[];
  }
>();

function cleanSentence(s: string): string {
  return s.replace(/\s+/g, ' ').replace(/[•·|]+/g, ', ').trim();
}

export function buildDefaultLineForSlot(project: StudioProject, slot: ComputedSceneSlot): string {
  const isShort = project.durationSec <= 30;

  if (slot.key === 'extra' && slot.extraScene) {
    const parts = [slot.extraScene.headline, isShort ? '' : slot.extraScene.subline]
      .map((s) => cleanSentence(s || ''))
      .filter(Boolean);
    return parts.join('. ');
  }

  if (project.styleId === 'djida-boutique') {
    if (isShort) {
      switch (slot.key) {
        case 'hook':
          return `Alerte beauté au Sénégal ! La boutique en ligne Djida Store, la rose du raffinement, est enfin disponible !`;
        case 'tension':
          return `Fini les produits douteux : place à des soins testés, des parfums envoûtants et des prix doux livrés chez vous !`;
        case 'solution':
          return `Teint, collagène, parfums, brumes, lèvres roses et livraison express en un seul clic sur WhatsApp !`;
        case 'metrics':
          return `Plus de mille produits en stock, plus de trente catégories, dès deux cent cinquante francs CFA !`;
        case 'pillars':
          return `Gamme Luxury Cocoa et Collagène, parfums et brumes Eyfel, kits lèvres roses et blanchiment dentaire !`;
        case 'team':
          return `Cent pour cent de satisfaction client à Dakar, Rufisque et partout au Sénégal !`;
        case 'cta':
          return `Commandez sur WhatsApp au plus 221 77 811 96 99 ou sur la boutique en ligne. Djida Store, le raffinement à portée de main !`;
        default:
          return '';
      }
    }

    switch (slot.key) {
      case 'hook':
        return `Alerte beauté au Sénégal ! La boutique en ligne Djida Store, la rose du raffinement, est enfin disponible !`;
      case 'tension':
        return `Fini les produits douteux et les commandes compliquées… Place à des soins testés, des parfums envoûtants et des prix doux, livrés direct chez vous !`;
      case 'solution':
        return `Teint, collagène, parfums, brumes, lèvres roses, savons et livraison express… tout votre univers beauté en un seul clic sur WhatsApp !`;
      case 'metrics':
        return `Plus de 1 000 produits en stock, plus de 30 catégories, et des prix accessibles dès 250 francs CFA jusqu’à 7 000 francs CFA !`;
      case 'pillars':
        return `Craquez pour nos best-sellers : la gamme Luxury Cocoa et Collagène, les parfums et brumes Eyfel, ou encore nos kits lèvres roses et blanchiment dentaire !`;
      case 'team':
        return `100 % de satisfaction client ! Qualité, accueil et rapidité : à Dakar, Rufisque et partout au Sénégal, ça suit !`;
      case 'cta':
        return `N’attendez plus ! Commandez vos coups de cœur beauté en un seul message WhatsApp au +221 77 811 96 99 ou sur la boutique en ligne. Djida Store, le raffinement à portée de main !`;
      default:
        return '';
    }
  }

  if (project.styleId === 'djida-store') {
    if (isShort) {
      switch (slot.key) {
        case 'hook':
          return `Djida Store, la rose du raffinement. Sublimer votre beauté n’a jamais été aussi simple.`;
        case 'tension':
          return `Fini les produits douteux : soins authentiques et parfums envoûtants livrés chez vous.`;
        case 'solution':
          return `Teint, lait de corps, lèvres, parfums et savons en un clic sur WhatsApp.`;
        case 'metrics':
          return `Plus de vingt articles en stock dès deux cent cinquante francs CFA.`;
        case 'pillars':
          return `Gamme Luxury Cocoa, collagène, parfums Eyfel et kit lèvres roses.`;
        case 'team':
          return `Qualité, accueil et livraison validés cinq étoiles sur TikTok.`;
        case 'cta':
          return `Commandez sur WhatsApp au plus 221 77 811 96 99. Djida Store, la rose du raffinement.`;
        default:
          return '';
      }
    }

    switch (slot.key) {
      case 'hook':
        return `Bienvenue chez Djida Store, la rose du raffinement. Sublimer votre beauté n’a jamais été aussi simple.`;
      case 'tension':
        return `Fini les produits douteux et les commandes compliquées. Découvrez des soins authentiques et des parfums envoûtants à prix doux.`;
      case 'solution':
        return `Djida Store réunit soins du teint, parfums, lèvres roses et savons naturels en un seul clic sur WhatsApp.`;
      case 'metrics':
        return `Plus de vingt articles disponibles en stock dans cinq univers beauté, accessibles dès deux cent cinquante francs CFA.`;
      case 'pillars':
        return `Retrouvez la gamme Luxury Cocoa, le sérum collagène, les brumes et coffrets parfums, ainsi que le kit lèvres roses et le blanchiment dentaire.`;
      case 'team':
        return `Une expérience client cinq étoiles, portée par une communauté fidèle sur TikTok chez Queen Aïda Dia.`;
      case 'cta':
        return `Djida Store, la rose du raffinement. Commandez dès maintenant sur WhatsApp au 77 811 96 99, livraison rapide à Dakar et partout au Sénégal.`;
      default:
        return '';
    }
  }

  if (project.styleId === 'renaitre-association') {
    if (isShort) {
      switch (slot.key) {
        case 'hook':
          return `Association Renaître, Këru Soutura : le lieu sûr pour protéger, soutenir et accompagner.`;
        case 'tension':
          return `${cleanSentence(project.tensionHeadline)} ${cleanSentence(project.tensionVerdict)}`;
        case 'solution':
          return `${cleanSentence(project.solutionHeadline)}`;
        case 'metrics':
          return `Dignité, solidarité, écoute et confidentialité absolue, sans aucun jugement.`;
        case 'pillars':
          return `Écoute, sensibilisation, orientation spécialisée et mobilisation communautaire.`;
        case 'team':
          return `Une équipe humaine et des pôles solidaires mobilisés à vos côtés.`;
        case 'cta':
          return `À vous qui souffrez, à vous qui vivez l’enfer en silence : vous êtes les bienvenus ici. Appelez-nous au 75 776 73 41 ou au 78 404 41 77.`;
        default:
          return '';
      }
    }

    switch (slot.key) {
      case 'hook':
        return `Association Renaître. Këru Soutura, le lieu sûr pour se relever. Notre mission : protéger, soutenir et accompagner les personnes victimes de violences.`;
      case 'tension':
        return `${cleanSentence(project.tensionHeadline)} ${cleanSentence(project.tensionVerdict)}`;
      case 'solution':
        return `${cleanSentence(project.solutionHeadline)} Accueil avec humanité, écoute sans jugement, respect de vos décisions et orientation qualifiée.`;
      case 'metrics':
        return `Six valeurs guident chacun de nos gestes : dignité, solidarité, écoute, confidentialité, engagement et respect.`;
      case 'pillars':
        return `Nos domaines d’intervention couvrent l’écoute et le soutien moral, la sensibilisation et la prévention, ainsi que l’orientation vers les structures médicales, psychologiques, sociales et judiciaires.`;
      case 'team':
        return `${cleanSentence(project.teamHeadline)}`;
      case 'cta':
        return `À vous qui souffrez, à vous qui vivez l’enfer au quotidien : n’ayez plus peur, vous n’êtes plus seuls. À Këru Soutura, vous êtes les bienvenus, en toute confidentialité. Appelez-nous au 75 776 73 41 ou au 78 404 41 77.`;
      default:
        return '';
    }
  }

  if (project.styleId === 'cabinet-hc-light') {
    const film = resolveEditorialFilm(project);
    if (isShort) {
      switch (slot.key) {
        case 'hook':
          return `${cleanSentence(project.hookHeadline)} ${cleanSentence(project.tensionHeadline)}`;
        case 'tension':
          return cleanSentence(project.tensionVerdict);
        case 'solution':
          return cleanSentence(project.slogan);
        case 'metrics':
          return `${film.steps.map((s) => cleanSentence(s.title)).join(' ')} Des décisions claires, un plan exécutable.`;
        case 'pillars':
          return `${film.offers.map((o) => o.title).join(', ')}.`;
        case 'team':
          return `${cleanSentence(project.teamHeadline)} ${film.tools.map((t) => t.name).join(' et ')}.`;
        case 'cta':
          return `${cleanSentence(project.ctaButtonText)} ${cleanSentence(film.endTagline)}`;
        default:
          return '';
      }
    }

    switch (slot.key) {
      case 'hook':
        return `${cleanSentence(project.hookHeadline)} ${cleanSentence(project.tensionHeadline)}`;
      case 'tension':
        return `${cleanSentence(project.tensionHeadline)} ${cleanSentence(project.tensionVerdict)}`;
      case 'solution':
        return `${project.companyName}. ${cleanSentence(project.slogan)}`;
      case 'metrics':
        return `${film.steps
          .map((s) => `${cleanSentence(s.title)} ${cleanSentence(s.caption)}`)
          .join(' ')} ${cleanSentence(film.closingLine)}`;
      case 'pillars':
        return `${film.offers
          .map((o) => `${o.title}, ${cleanSentence(o.subtitle)}`)
          .join(' ; ')}.`;
      case 'team':
        return `${cleanSentence(project.teamHeadline)} ${film.tools
          .map((t) => `${t.name}, ${cleanSentence(t.caption)}`)
          .join(' ; ')}.`;
      case 'cta':
        return `${cleanSentence(film.endTagline)} ${cleanSentence(project.ctaButtonText)}. ${film.city}.`;
      default:
        return '';
    }
  }

  if (project.styleId === 'cabinet-hc') {
    if (isShort) {
      switch (slot.key) {
        case 'hook':
          return `${cleanSentence(project.hookHeadline)} ${project.companyName} : data simple et communication d’influence.`;
        case 'tension':
          return `${cleanSentence(project.tensionVerdict)}`;
        case 'solution':
          return `${cleanSentence(project.solutionHeadline)} Écoute, data, diagnostic et plan d’action.`;
        case 'metrics':
          return `Diagnostic en quatre heures, vision 360 et cent pour cent confidentiel.`;
        case 'pillars':
          return `Startups, P.M.E., grandes entreprises et institutions : une offre sur mesure.`;
        case 'team':
          return `Un pilotage continu d’un à trois mois, ancré sur le terrain.`;
        case 'cta':
          return `${project.companyName}. ${cleanSentence(project.ctaButtonText)} dès aujourd’hui.`;
        default:
          return '';
      }
    }

    switch (slot.key) {
      case 'hook':
        return `${cleanSentence(project.hookHeadline)} ${project.companyName} est un cabinet hybride : data science simple et communication d’influence.`;
      case 'tension':
        return `${cleanSentence(project.tensionHeadline)} ${cleanSentence(project.tensionVerdict)}`;
      case 'solution':
        return `${cleanSentence(project.solutionHeadline)} En quatre étapes : écoute, data simple, diagnostic et plan d’action.`;
      case 'metrics':
        return `Notre approche hybride change tout : un diagnostic clair en quatre heures, une vision à 360 degrés et cent pour cent de confidentialité.`;
      case 'pillars':
        return `Nous accompagnons vos idées de business, startups, P.M.E., grandes entreprises, institutions et entreprises en difficulté, avec une offre sur mesure.`;
      case 'team':
        return `Au-delà du conseil : un pilotage continu sous contrat de performance d’un à trois mois, ancré sur la réalité du terrain.`;
      case 'cta':
        return `${project.companyName}. ${cleanSentence(project.slogan)} ${cleanSentence(project.ctaButtonText)} dès aujourd’hui.`;
      default:
        return '';
    }
  }

  switch (slot.key) {
    case 'hook':
      return isShort
        ? cleanSentence(project.hookHeadline)
        : `${cleanSentence(project.hookHeadline)} ${cleanSentence(project.hookSubline)}`;
    case 'tension':
      return isShort
        ? cleanSentence(project.tensionVerdict)
        : `${cleanSentence(project.tensionHeadline)} ${cleanSentence(project.tensionVerdict)}`;
    case 'solution':
      return isShort
        ? cleanSentence(project.solutionHeadline)
        : `${cleanSentence(project.solutionHeadline)} ${cleanSentence(project.solutionSubline)}`;
    case 'metrics':
      return `${cleanSentence(project.metricsHeadline)}. ${project.metrics
        .slice(0, isShort ? 2 : 3)
        .map((m) => `${m.value} ${m.label}`)
        .join('. ')}.`;
    case 'pillars':
      return `${cleanSentence(project.pillarsHeadline)}. ${project.pillars
        .map((p) => p.title)
        .join(', ')}.`;
    case 'team':
      return `${cleanSentence(project.teamHeadline)}`;
    case 'cta':
      return isShort
        ? `${project.companyName}. ${cleanSentence(project.ctaButtonText)}.`
        : `${project.companyName}. ${cleanSentence(project.slogan)} ${cleanSentence(project.ctaButtonText)}.`;
    default:
      return '';
  }
}

export function buildNarrationSegments(
  project: StudioProject,
  slots: ComputedSceneSlot[]
): NarrationSegment[] {
  const customScripts = project.audioMix?.voiceScripts ?? {};
  return slots.map((slot) => {
    const existing = customScripts[slot.uid];
    const text =
      typeof existing === 'string' && existing.trim().length > 0
        ? existing
        : buildDefaultLineForSlot(project, slot);
    return {
      uid: slot.uid,
      index: slot.index,
      title: slot.title,
      start: slot.start,
      end: slot.end,
      text,
    };
  });
}

function base64WavToObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binStr = atob(base64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export async function generateSynchronizedTroiscoupsVoice(options: {
  project: StudioProject;
  slots: ComputedSceneSlot[];
  totalDuration: number;
  forceRefresh?: boolean;
  onlySlotUid?: string;
}): Promise<{
  voiceUrl: string;
  voiceName: string;
  durationSec: number;
  placements: VoicePlacementInfo[];
  voiceClips: VoiceClipItem[];
}> {
  const { project, slots, totalDuration, forceRefresh = false, onlySlotUid } = options;
  const allSegments = buildNarrationSegments(project, slots);
  const segments = onlySlotUid
    ? allSegments.filter((s) => s.uid === onlySlotUid)
    : allSegments;
  const voicePersona: VoicePersonaId = project.audioMix?.voicePersona ?? 'troiscoups-kore';
  const voiceTone: VoiceToneId = project.audioMix?.voiceTone ?? 'troiscoups';
  const stylePrompt = (project.audioMix?.voiceStylePrompt ?? '').trim();

  const cacheKey = JSON.stringify({
    voicePersona,
    voiceTone,
    stylePrompt,
    totalDuration,
    onlySlotUid: onlySlotUid ?? 'all',
    segments: segments.map((s) => ({
      uid: s.uid,
      start: Math.round(s.start * 10),
      text: s.text.trim(),
    })),
  });

  if (!forceRefresh) {
    const hit = voiceBlobCache.get(cacheKey);
    if (hit) return hit;
  }

  const resp = await fetch('/api/voice/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      segments: segments.map((s) => ({
        uid: s.uid,
        start: s.start,
        end: s.end,
        text: s.text,
      })),
      totalDuration,
      voicePersona,
      voiceTone,
      stylePrompt,
    }),
  });

  const payload = (await resp.json().catch(() => ({}))) as {
    clips?: { uid: string; startSec: number; durationSec: number; audioBase64: string }[];
    mimeType?: string;
    durationSec?: number;
    error?: string;
  };

  if (!resp.ok || !payload.clips || payload.clips.length === 0) {
    throw new Error(
      payload.error || `Erreur serveur lors de la génération vocale (${resp.status}).`
    );
  }

  const personaMeta = VOICE_PERSONA_OPTIONS.find((p) => p.id === voicePersona);
  const toneMeta = VOICE_TONE_OPTIONS.find((t) => t.id === voiceTone);
  const mime = payload.mimeType || 'audio/wav';

  const voiceClips: VoiceClipItem[] = payload.clips.map((c, idx) => {
    const slotMatch = slots.find((s) => s.uid === c.uid);
    const audioUrl = base64WavToObjectUrl(c.audioBase64, mime);
    return {
      id: `vclip-${Date.now()}-${idx}`,
      name: slotMatch
        ? `${slotMatch.index}. ${slotMatch.title}`
        : `Voix ${personaMeta?.shortLabel ?? 'Kore'}`,
      audioUrl,
      startSec: c.startSec,
      durationSec: c.durationSec,
      volume: 1.15,
      muted: false,
      sceneUid: c.uid,
    };
  });

  const placements: VoicePlacementInfo[] = voiceClips.map((vc) => {
    const slotMatch = slots.find((s) => s.uid === vc.sceneUid);
    return {
      uid: vc.sceneUid ?? vc.id,
      startSec: vc.startSec,
      durationSec: vc.durationSec,
      windowSec: slotMatch ? Math.max(0.5, slotMatch.end - slotMatch.start) : vc.durationSec,
      tempoApplied: 1,
    };
  });

  const result = {
    voiceUrl: voiceClips[0].audioUrl,
    voiceName: `Voix ${personaMeta?.shortLabel ?? 'Kore'} · ${toneMeta?.label ?? 'Posée'}`,
    durationSec: payload.durationSec ?? totalDuration,
    placements,
    voiceClips,
  };

  voiceBlobCache.set(cacheKey, result);
  return result;
}
