import type { StudioProject } from '@/src/types/studio';

/**
 * Persistance durable des pistes audio locales (voix générée, micro, imports, SFX).
 *
 * Les `blob:` URLs ne survivent pas au rechargement de la page. Les Blobs sont donc
 * stockés dans IndexedDB et remplacés dans `localStorage` par des références
 * `idb://<clé>`. Au démarrage, les références sont résolues en nouvelles `blob:` URLs
 * (mises en cache pour la session) ; à l'enregistrement, les `blob:` URLs connues
 * sont reconverties vers leur référence d'origine pour ne pas dupliquer les médias.
 */

const DB_NAME = 'studio-motion-hc-media';
const DB_VERSION = 1;
const STORE_NAME = 'blobs';
export const IDB_REF_PREFIX = 'idb://';

/** Référence persistée -> blob URL vivante (cache de session). */
const refToObjectUrl = new Map<string, string>();
/** Blob URL vivante -> référence persistée (évite les doublons à chaque autosave). */
const blobUrlToRef = new Map<string, string>();

export function isIdbRef(url: string | null | undefined): url is string {
  return typeof url === 'string' && url.startsWith(IDB_REF_PREFIX);
}

function isBlobUrl(url: string | null | undefined): url is string {
  return typeof url === 'string' && url.startsWith('blob:');
}

export function hasIdbRefsInProject(project: StudioProject): boolean {
  const mix = project.audioMix;
  const audioHasRefs =
    Boolean(mix) &&
    (isIdbRef(mix.customMusicUrl) ||
      isIdbRef(mix.voiceUrl) ||
      Boolean(mix.voiceClips?.some((clip) => isIdbRef(clip.audioUrl))) ||
      Boolean(mix.customSfxEvents?.some((event) => isIdbRef(event.audioUrl))));
  if (audioHasRefs) return true;
  return Boolean(
    project.motionScene?.layers?.some(
      (layer) =>
        (layer.kind === 'image' || layer.kind === 'video') && isIdbRef(layer.mediaUrl)
    )
  );
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB indisponible dans ce navigateur.'));
  }
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error ?? new Error('Ouverture IndexedDB impossible.'));
      request.onblocked = () => reject(new Error('IndexedDB bloquée par un autre onglet.'));
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

function idbRequest<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openMediaDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const request = operation(tx.objectStore(STORE_NAME));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Erreur IndexedDB.'));
        tx.onabort = () => reject(tx.error ?? new Error('Transaction IndexedDB annulée.'));
      })
  );
}

async function putBlob(key: string, blob: Blob): Promise<void> {
  await idbRequest('readwrite', (store) => store.put(blob, key));
}

async function getStoredBlob(key: string): Promise<Blob | null> {
  const value = await idbRequest<unknown>('readonly', (store) => store.get(key));
  return value instanceof Blob ? value : null;
}

function newBlobKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `m-${Date.now().toString(36)}-${rand}`;
}

/** Stocke le Blob d'une `blob:` URL dans IndexedDB et renvoie sa référence `idb://`. */
async function storeBlobUrl(blobUrl: string): Promise<string> {
  const known = blobUrlToRef.get(blobUrl);
  if (known) return known;
  const response = await fetch(blobUrl);
  if (!response.ok) throw new Error(`Lecture du média impossible (HTTP ${response.status}).`);
  const blob = await response.blob();
  const key = newBlobKey();
  await putBlob(key, blob);
  const ref = IDB_REF_PREFIX + key;
  blobUrlToRef.set(blobUrl, ref);
  return ref;
}

/** Résout une référence `idb://` en blob URL vivante (ou null si le média a disparu). */
async function resolveIdbRef(ref: string): Promise<string | null> {
  const cached = refToObjectUrl.get(ref);
  if (cached) return cached;
  const blob = await getStoredBlob(ref.slice(IDB_REF_PREFIX.length));
  if (!blob) return null;
  const objectUrl = URL.createObjectURL(blob);
  refToObjectUrl.set(ref, objectUrl);
  blobUrlToRef.set(objectUrl, ref);
  return objectUrl;
}

/**
 * Nettoyage synchrone des `blob:` mortes (données d'anciennes versions ou URLs non
 * résolues). Autorisé au démarrage car une `blob:` issue d'une session précédente
 * ne peut plus être lue.
 */
export function sanitizeProjectDeadBlobs(project: StudioProject): {
  project: StudioProject;
  stripped: boolean;
} {
  const mix = project.audioMix;
  let stripped = false;
  let sanitized: StudioProject = project;

  if (mix) {
    const nextMix: StudioProject['audioMix'] = { ...mix };

    if (isBlobUrl(nextMix.customMusicUrl)) {
      nextMix.customMusicUrl = null;
      nextMix.customMusicName = null;
      stripped = true;
    }
    if (nextMix.musicSource === 'custom' && !nextMix.customMusicUrl) {
      nextMix.musicSource = 'preset';
    }
    if (isBlobUrl(nextMix.voiceUrl)) {
      nextMix.voiceUrl = null;
      stripped = true;
    }
    if (nextMix.voiceClips?.some((clip) => isBlobUrl(clip.audioUrl))) {
      nextMix.voiceClips = nextMix.voiceClips.filter((clip) => !isBlobUrl(clip.audioUrl));
      stripped = true;
    }
    if (nextMix.customSfxEvents?.some((event) => isBlobUrl(event.audioUrl))) {
      nextMix.customSfxEvents = nextMix.customSfxEvents.filter((event) => !isBlobUrl(event.audioUrl));
      stripped = true;
    }

    if (stripped) sanitized = { ...sanitized, audioMix: nextMix };
  }

  // Médias locaux du moteur Motion 3D (images / vidéos importées)
  const motionLayers = project.motionScene?.layers;
  if (motionLayers && motionLayers.some((layer) => isBlobUrl(layer.mediaUrl))) {
    sanitized = {
      ...sanitized,
      motionScene: {
        ...project.motionScene!,
        layers: motionLayers.map((layer) =>
          isBlobUrl(layer.mediaUrl) ? { ...layer, mediaUrl: null } : layer
        ),
      },
    };
    stripped = true;
  }

  return stripped ? { project: sanitized, stripped: true } : { project, stripped: false };
}

/**
 * Prépare un projet pour `localStorage` : chaque `blob:` URL (pistes audio et médias
 * du moteur Motion 3D) est stockée dans IndexedDB et remplacée par une référence
 * `idb://` stable. Les URLs déjà stockées (référence connue ou `idb://`) sont
 * conservées telles quelles.
 */
export async function prepareProjectAudioForStorage(project: StudioProject): Promise<{
  project: StudioProject;
  stored: number;
  stripped: number;
}> {
  const mix = project.audioMix;
  let nextMix: StudioProject['audioMix'] = mix;
  let mixChanged = false;
  let stored = 0;
  let stripped = 0;

  const persist = async (url: string | null | undefined): Promise<string | null | undefined> => {
    if (!isBlobUrl(url)) return url;
    const known = blobUrlToRef.get(url);
    if (known) return known;
    try {
      const ref = await storeBlobUrl(url);
      stored += 1;
      return ref;
    } catch (err) {
      console.warn('[Studio Motion HC] Média non stocké durablement.', err);
      stripped += 1;
      return null;
    }
  };

  if (mix) {
    // Musique importée
    if (typeof nextMix.customMusicUrl === 'string') {
      const next = await persist(nextMix.customMusicUrl);
      if (next !== nextMix.customMusicUrl) {
        nextMix.customMusicUrl = typeof next === 'string' ? next : null;
        if (!nextMix.customMusicUrl) nextMix.customMusicName = null;
        mixChanged = true;
      }
    }
    if (nextMix.musicSource === 'custom' && !nextMix.customMusicUrl) {
      nextMix.musicSource = 'preset';
      mixChanged = true;
    }

    // Voix off : piste principale + clips (IA, micro, imports)
    if (typeof nextMix.voiceUrl === 'string') {
      const next = await persist(nextMix.voiceUrl);
      if (next !== nextMix.voiceUrl) {
        nextMix.voiceUrl = typeof next === 'string' ? next : null;
        mixChanged = true;
      }
    }
    if (nextMix.voiceClips && nextMix.voiceClips.length > 0) {
      const clips: NonNullable<StudioProject['audioMix']['voiceClips']> = [];
      let clipsChanged = false;
      for (const clip of nextMix.voiceClips) {
        const next = await persist(clip.audioUrl);
        if (typeof next === 'string') {
          if (next === clip.audioUrl) {
            clips.push(clip);
          } else {
            clips.push({ ...clip, audioUrl: next });
            clipsChanged = true;
          }
        } else {
          clipsChanged = true; // clip perdu : on le retire pour ne pas laisser une URL morte
        }
      }
      if (clipsChanged) {
        nextMix.voiceClips = clips;
        mixChanged = true;
      }
    }

    // SFX personnalisés avec audio importé
    if (nextMix.customSfxEvents && nextMix.customSfxEvents.length > 0) {
      const events: NonNullable<StudioProject['audioMix']['customSfxEvents']> = [];
      let eventsChanged = false;
      for (const event of nextMix.customSfxEvents) {
        if (!event.audioUrl) {
          events.push(event);
          continue;
        }
        const next = await persist(event.audioUrl);
        if (typeof next === 'string') {
          if (next === event.audioUrl) {
            events.push(event);
          } else {
            events.push({ ...event, audioUrl: next });
            eventsChanged = true;
          }
        } else {
          eventsChanged = true;
        }
      }
      if (eventsChanged) {
        nextMix.customSfxEvents = events;
        mixChanged = true;
      }
    }
  }

  // Médias du moteur Motion 3D (images / vidéos importées)
  const scene = project.motionScene;
  let nextScene: StudioProject['motionScene'] = scene;
  if (scene && scene.layers.length > 0) {
    let layersChanged = false;
    const layers: NonNullable<StudioProject['motionScene']>['layers'] = [];
    for (const layer of scene.layers) {
      if ((layer.kind === 'image' || layer.kind === 'video') && typeof layer.mediaUrl === 'string') {
        const next = await persist(layer.mediaUrl);
        if (next !== layer.mediaUrl) {
          layers.push({ ...layer, mediaUrl: typeof next === 'string' ? next : null });
          layersChanged = true;
          continue;
        }
      }
      layers.push(layer);
    }
    if (layersChanged) {
      nextScene = { ...scene, layers };
    }
  }

  const projectChanged = mixChanged || nextScene !== scene;
  return {
    project: projectChanged
      ? {
          ...project,
          ...(mixChanged ? { audioMix: nextMix } : {}),
          ...(nextScene !== scene ? { motionScene: nextScene } : {}),
        }
      : project,
    stored,
    stripped,
  };
}

/**
 * Restaure les médias d'un projet (pistes audio + images/vidéos Motion 3D) : chaque
 * référence `idb://` est relue depuis IndexedDB et remplacée par une nouvelle blob URL.
 * Les médias introuvables sont retirés (ou vidés pour les plans 3D) et comptés dans `missing`.
 */
export async function hydrateProjectAudio(project: StudioProject): Promise<{
  project: StudioProject;
  restored: number;
  missing: number;
}> {
  const mix = project.audioMix;
  let nextMix: StudioProject['audioMix'] = mix;
  let mixChanged = false;
  let restored = 0;
  const missingRefs = new Set<string>();

  const resolve = async (url: string | null | undefined): Promise<string | null | undefined> => {
    if (!isIdbRef(url)) return url;
    try {
      const objectUrl = await resolveIdbRef(url);
      if (objectUrl) {
        restored += 1;
        return objectUrl;
      }
    } catch (err) {
      console.warn('[Studio Motion HC] Lecture d’un média IndexedDB impossible.', err);
    }
    missingRefs.add(url);
    return null;
  };

  if (mix) {
    // Musique importée
    if (typeof nextMix.customMusicUrl === 'string') {
      const next = await resolve(nextMix.customMusicUrl);
      if (next !== nextMix.customMusicUrl) {
        nextMix.customMusicUrl = typeof next === 'string' ? next : null;
        if (!nextMix.customMusicUrl) nextMix.customMusicName = null;
        mixChanged = true;
      }
    }
    if (nextMix.musicSource === 'custom' && !nextMix.customMusicUrl) {
      nextMix.musicSource = 'preset';
      mixChanged = true;
    }

    // Voix off
    if (typeof nextMix.voiceUrl === 'string') {
      const next = await resolve(nextMix.voiceUrl);
      if (next !== nextMix.voiceUrl) {
        nextMix.voiceUrl = typeof next === 'string' ? next : null;
        mixChanged = true;
      }
    }
    if (nextMix.voiceClips && nextMix.voiceClips.length > 0) {
      const clips: NonNullable<StudioProject['audioMix']['voiceClips']> = [];
      let clipsChanged = false;
      for (const clip of nextMix.voiceClips) {
        const next = await resolve(clip.audioUrl);
        if (typeof next === 'string') {
          if (next === clip.audioUrl) {
            clips.push(clip);
          } else {
            clips.push({ ...clip, audioUrl: next });
            clipsChanged = true;
          }
        } else {
          clipsChanged = true;
        }
      }
      if (clipsChanged) {
        nextMix.voiceClips = clips;
        mixChanged = true;
      }
    }

    // SFX personnalisés
    if (nextMix.customSfxEvents && nextMix.customSfxEvents.length > 0) {
      const events: NonNullable<StudioProject['audioMix']['customSfxEvents']> = [];
      let eventsChanged = false;
      for (const event of nextMix.customSfxEvents) {
        if (!event.audioUrl) {
          events.push(event);
          continue;
        }
        const next = await resolve(event.audioUrl);
        if (typeof next === 'string') {
          if (next === event.audioUrl) {
            events.push(event);
          } else {
            events.push({ ...event, audioUrl: next });
            eventsChanged = true;
          }
        } else {
          eventsChanged = true;
        }
      }
      if (eventsChanged) {
        nextMix.customSfxEvents = events;
        mixChanged = true;
      }
    }
  }

  // Médias du moteur Motion 3D
  const scene = project.motionScene;
  let nextScene: StudioProject['motionScene'] = scene;
  if (scene && scene.layers.length > 0) {
    let layersChanged = false;
    const layers: NonNullable<StudioProject['motionScene']>['layers'] = [];
    for (const layer of scene.layers) {
      if ((layer.kind === 'image' || layer.kind === 'video') && isIdbRef(layer.mediaUrl)) {
        const next = await resolve(layer.mediaUrl);
        if (next !== layer.mediaUrl) {
          layers.push({ ...layer, mediaUrl: typeof next === 'string' ? next : null });
          layersChanged = true;
          continue;
        }
      }
      layers.push(layer);
    }
    if (layersChanged) {
      nextScene = { ...scene, layers };
    }
  }

  const projectChanged = mixChanged || nextScene !== scene;
  return {
    project: projectChanged
      ? {
          ...project,
          ...(mixChanged ? { audioMix: nextMix } : {}),
          ...(nextScene !== scene ? { motionScene: nextScene } : {}),
        }
      : project,
    restored,
    missing: missingRefs.size,
  };
}
