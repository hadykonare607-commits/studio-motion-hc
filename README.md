# Studio Motion HC — HD Creative House

Générateur de vidéos motion design « clé en main » : 11 moteurs visuels, édition directe sur le canvas, timeline, voix off (Gemini TTS, micro ou import), musique et SFX synthétisés, moteur Motion 3D (WebGL, caméra, keyframes, footage), exports MP4 1080p / 4K, WAV et ZIP.

Application React 19 + Vite 8 + TypeScript + Tailwind 4 + Three.js servie par un serveur Express (`server.ts`). L'audit détaillé et les limites connues sont dans [`ETAT-DES-LIEUX.md`](ETAT-DES-LIEUX.md).

## Démarrage local

Prérequis : Node.js 24 (ou 22.18+ pour l'exécution TypeScript native) et npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Node.js 24 est recommandé (Node 22.18+ fonctionne aussi). L'installation standard est réparée depuis le 24/12/2026 (`esbuild` aligné sur Vite 8, plus besoin de `--legacy-peer-deps`).

## Persistance locale

- **Projet en cours** : sauvegarde automatique dans `localStorage` (clé `studio_motion_hc_autosave_v1`, délai 500 ms) et restauration au rechargement de l'onglet ; erreurs de quota affichées dans l'interface. La scène du moteur 3D (`motionScene`) et ses keyframes sont incluses.
- **Projets sauvegardés** : jusqu'à 15 projets dans `localStorage` (clé `studio_motion_hc_saved_v1`).
- **Médias locaux** (pistes audio importées ou générées, clips voix, SFX importés, et images / vidéos importées dans le moteur 3D) : les blobs sont stockés dans IndexedDB (base `studio-motion-hc-media`, store `blobs`) et référencés par `idb://<clé>` dans `localStorage`, puis restaurés en `blob:` au démarrage et au chargement d'un projet. Si IndexedDB est indisponible ou plein, un avis prévient que ces médias ne seront pas conservés après rechargement.
- Limites connues : stockage propre au navigateur et à l'origine (pas de synchronisation entre appareils) ; les blobs orphelins (médias remplacés, projets supprimés) ne sont pas encore purgés automatiquement. Les images 3D sont limitées à 50 Mo et les vidéos à 300 Mo par fichier.

## Moteur Motion 3D (jalon 1)

Le bouton **« Moteur 3D »** de la barre d'outils du canvas ouvre un panneau de composition 3D en perspective, superposée au modèle 2D (fond transparent) ou en plein écran (couleur de fond). Il fonctionne sans clé API.

- **Calques** : texte 3D (contenu et couleur éditables), images et vidéos (footage) importées depuis le disque, avec fenêtre de présence début/fin, décalage source et lecture en boucle pour les vidéos. Ordre des calques, visibilité, duplication, suppression, remplacement du média.
- **Scène exemple** : un clic crée une composition animée de démonstration (« HD CREATIVE HOUSE / STUDIO MOTION 3D ») avec caméra et keyframes.
- **Caméra perspective** : position x/y/z, rotations x/y/z, champ de vision vertical (FOV) ; presets Orbite 360°, Zoom avant, Travelling et Réinitialiser.
- **Keyframes** : 8 propriétés par calque (x, y, z, rotations x/y/z, échelle, opacité) et 7 propriétés de caméra. Sans piste, on règle la valeur de base ; dès qu'une propriété est animée, la modifier crée ou met à jour une clé au temps courant (auto-key, précision 0,01 s). Le losange ◆ ajoute ou supprime une clé au temps courant. Chaque clé propose 6 easeings : doux (in-out), linéaire, ralentit, accélère, expo rapide, palier (figé) ; l'easing d'une clé existante est conservé lors d'une mise à jour de valeur.
- **Rendu** : Three.js dans un canvas WebGL dédié, composité à l'identique dans l'aperçu et dans l'export. Les 11 moteurs 2D existants restent inchangés quand aucune scène 3D n'est active.
- **Export 4K** : sélecteur **1080p / 4K** dans l'en-tête. Résolutions 4K UHD : 3840×2160 (16:9), 2160×3840 (9:16), 2160×2160 (1:1) ; débit cible 45 Mb/s (14 Mb/s en 1080p) ; encodage 60 fps image par image avec seek exact des vidéos 3D (WebCodecs H.264 High, candidats VP9 en secours, puis fallback MediaRecorder 1080p).
- **Persistance** : les médias image/vidéo de la scène 3D suivent le même mécanisme IndexedDB que l'audio (références `idb://` dans l'autosave, hydratation en `blob:` au rechargement).

Limites de ce jalon (reste du chantier « vrai moteur motion », 3-4 semaines) :

- easeings par courbes prédéfinies uniquement (pas d'éditeur de courbes de Bézier libres) et pas de détection des chevauchements de clés dans l'interface ;
- pas d'import de modèles 3D (GLB/FBX), pas d'extrusion de texte, ni lumières, ombres, matériaux PBR ou profondeur de champ ;
- les calques texte sont des plans texturés (pas de géométrie 3D par glyphe) ;
- pas encore de pistes de montage multi-calques indexées sur la timeline globale (les fenêtres début/fin se règlent dans l'inspecteur) ;
- le support de l'encodage 4K dépend du navigateur et du matériel (WebCodecs + H.264 High 5.1/5.2 ou VP9) ; à défaut, repli MediaRecorder en temps réel sur le canvas de sortie (le codec et la résolution réellement obtenus dépendent alors du navigateur). Un export 4K avec vidéo 3D est nettement plus lourd qu'un export 1080p sans 3D (plusieurs minutes pour 30-45 s) ;
- Three.js alourdit le bundle JS d'environ 0,7 Mo brut (chunk unique, pas encore de chargement paresseux du panneau 3D) ;
- les blobs orphelins IndexedDB ne sont toujours pas purgés automatiquement.

## Voix off Gemini (optionnelle)

Copier `.env.example` vers `.env` puis renseigner :

```bash
GEMINI_API_KEY="votre_cle"
```

Sans clé, l'application reste utilisable (édition, musique, SFX, micro, import, exports) ; seule la synthèse vocale IA renvoie un message d'erreur explicite. `GET /api/health` indique `voiceReady: true/false`.

## Build et production

```bash
npm run build
NODE_ENV=production npm start   # http://localhost:3000
```

Le serveur sert alors `dist/` et expose `/api/health` et `/api/voice/generate`.

## Déploiement Render

Le fichier [`render.yaml`](render.yaml) décrit le service web `studio-motion-hc` (plan gratuit, région Francfort, Node 24) :

- build : `npm install --include=dev && npm run build`
- start : `NODE_ENV=production npm start`
- santé : `/api/health`
- redéploiement automatique à chaque push sur `main`

Pour activer la voix IA en production, ajouter la variable `GEMINI_API_KEY` dans les variables d'environnement du service Render (sinon la voix Gemini reste désactivée, le reste fonctionne).

Limite du plan gratuit Render : le service s'endort après une période d'inactivité, le premier chargement peut prendre quelques dizaines de secondes.
