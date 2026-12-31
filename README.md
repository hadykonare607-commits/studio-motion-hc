# Studio Motion HC — HD Creative House

Générateur de vidéos motion design « clé en main » : 12 moteurs visuels, édition directe sur le canvas, timeline, voix off (Gemini TTS, micro ou import), musique et SFX synthétisés, moteur Motion 3D (WebGL, caméra, keyframes, footage), exports MP4 1080p / 4K, WAV et ZIP.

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

## Film Cabinet HC (preset maître `preset-cabinet-hc-master`)

- **Identité visuelle** : encre nuit `#0b0f17`, or `#c5a059`, or vif `#e2c044`, ivoire `#f6f4ef` (accent lisible sur ivoire : bronze `#7a5a18`). La vidéo Cabinet HC n'utilise plus le rose (le rose `#f090bc` reste uniquement le thème de l'interface du studio, non concerné).
- **Logos officiels** : `public/brand/cabinet-hc-monogram.png` (monogramme or, `logoUrl` du preset) et `public/brand/cabinet-hc-logo-blanc.png` (lockup blanc & or avec signature, affiché en clôture CTA). Les deux fichiers sont chargés dans l'aperçu (`StudioCanvasPreview.tsx`) et dans l'export (`studioExporter.ts`) via `CABINET_HC_BRAND_ASSET_URLS`.
- **Scène tension (6,4–12,9 s)** : le constat occupe la colonne gauche (0,075–0,475 de la largeur) et la carte verre « Vos données terrain » la colonne droite (centre 0,745, largeur 0,39, hauteur 0,64), dessinée avant le texte : plus aucun recouvrement des écritures. En 9:16, les deux blocs s'empilent.
- **Transcription** : les sous-titres sont désactivés par défaut dans le studio (`showSubtitles = false` dans `src/App.tsx`) ; l'aperçu et les exports ne contiennent donc plus les cartouches de transcription. Le bouton « Sous-titres » du dock reste disponible pour les réactiver manuellement (choix non persisté d'une session à l'autre).
- **Bande sonore** : le pack `troiscoups` est entièrement synthétisé par `scheduleTroiscoupsSfx` (sinusoïdes/triangles, bruit rose filtré sous 2,4 kHz), sans aucun sample MP3 ; les samples de `public/assets/sfx` (calibrés par `SFX_SAMPLE_CALIBRATION`) ne servent plus qu'au pack `youtube-pack` et aux effets MP3 placés explicitement (`audioUrl`). La partition automatique (`collectSceneSfxCues`) ne programme plus aucun whoosh ni impact au début des scènes — la bascule de page est portée par la seule musique — et ne garde que 2 à 5 accents doux à l'intérieur de chaque scène (reveal, pop, click, chime, type, riser, impact feutrés). Musique `prestige-piano` adoucie (pad, arpège et basses en retrait, charleston coupé) ; master avec fondu d'entrée/sortie, compresseur doux, limiteur et étage de loudness réglé à `1.55` (mesuré sur le master du 28/12/2026 soir : -16,5 LUFS, crête -3,1 dBFS dans le MP4, true peak -3,1 dBFS, 0 écrêtage ; énergie > 3 kHz ramenée de 3,7–4,4 % à ~0 % sur tout le film).
- **Script voix off** : les 7 répliques (Accroche, Tension, Solution, Chiffres clés, Offres, Contrats, Appel à l'action) sont pré-remplies dans `audioMix.voiceScripts` (persona `garcon-charon`, ton `grave`, `duckMusicOnVoice: true`, `voiceVolume: 1.2`). Pour synchroniser un enregistrement fourni : l'importer comme voix off (ou clip par scène) dans l'onglet Audio / Voix & Micro, calé sur les bornes de scènes 0–6,4 s · 6,4–12,9 s · 12,9–19,9 s · 19,9–26,0 s · 26,0–32,1 s · 32,1–38,3 s · 38,3–45,0 s.

## Film Cabinet HC · Éditorial Ivoire (preset `preset-cabinet-hc-light`)

- **Style / espace** : 12e moteur visuel (`cabinet-hc-light`, espace « Cabinet HC · Éditorial Ivoire », badge `FILM 45 S · 7 ACTES`), film 45 s 16:9 inspiré du film de présentation Cabinet HC (`Cabinet-HC-Film-42s-light-16x9.webm`) : papier ivoire `#f7f5ef`, encre `#0d1015`, or `#c5a059` / or vif `#e2c044`, clôture nuit `#0b0f17`. Le style `cabinet-hc` (Encre Nuit & Or) et les autres styles restent inchangés.
- **7 actes en 45 s** (poids `CABINET_HC_LIGHT_SCENE_WEIGHTS` dans `src/data/presets.ts`) : 1. accroche 0–5,6 s (« Les données sont partout. ») ; 2. tension 5,6–9,8 s (italique en tête + axe gradué + verdict en 2 lignes équilibrées) ; 3. solution 9,8–13,8 s (monogramme encre & or, label or, promesse soulignée d'un filet d'or) ; 4. méthode 13,8–20,4 s (4 temps sur une ligne d'or + phrase de clôture) ; 5. offres 20,4–33,0 s (6 offres × 2,1 s : fiche à gauche + index à droite) ; 6. outils 33,0–37,8 s (barres HC Analytics Engine, radar HC Radar) ; 7. carte de visite 37,8–45,0 s (carte ivoire puis bascule nuit à ≈ 41,4 s).
- **Réalisation** (`src/motion/cabinetHcEditorial.ts`, routage dans `src/motion/renderStudioFrame.ts`) : rendu Canvas 2D 100 % procédural dans un espace 1920×1080 ajusté en « contain » (16:9 plein cadre ; 1:1 et 9:16 centrés sur fond papier/nuit, sans déformation) ; transitions cinématiques (dissolve, volet d'or, remontée, `paper-dip` ivoire entre les actes 6 et 7) ; grain de film et vignettage légers ; filet de progression or en bas ; sous-titres désactivés par défaut (`showSubtitles = false`) et masqués au CTA.
- **Logos** : monogramme or `/brand/cabinet-hc-monogram.png` (logo du preset) + variantes recolorées `/brand/cabinet-hc-monogram-encre.png` (encre & or, acte 3) et `/brand/cabinet-hc-monogram-ivoire.png` (ivoire & or, clôture nuit), chargées dans l'aperçu et l'export via `CABINET_HC_EDITORIAL_ASSET_URLS`.
- **Édition** : onglet Scènes → panneaux dédiés (bloc `filmLight` : `headerTag`, `city`, `closingLine`, `endTagline`, `endTag`, 4 étapes, 6 offres, 2 outils) ; champs projet réutilisés (`hookHeadline`, `tensionHeadline`, `tensionVerdict`, `solutionKicker`, `slogan`, `companyName`, `ctaButtonText`, `metricsHeadline`, `solutionSubline`, `teamHeadline`, contacts) ; zones cliquables directes sur le canvas (hotspots `isCabinetHcLight` dans `renderOverlaysAndEffects.ts`).
- **Bande sonore et voix off enregistrée (Mathieu + « Party Robot »)** : voix off de Mathieu (source `Prise_HD_Mathieu_mp3-320.mp3`) calée sur la timeline 45 s, 6 clips WAV 48 kHz mono PCM16 dans `public/audio/cabinet-hc-light/` : `vo-mathieu-01-accroche.wav` (départ 0,388 s, durée 3,862 s), `vo-mathieu-02-tension.wav` (5,868 s, 2,657 s), `vo-mathieu-03-solution.wav` (9,848 s, 3,297 s), `vo-mathieu-04-methode-offres.wav` (13,5386 s, 19,2348 s), `vo-mathieu-05-outils.wav` (33,238 s, 4,177 s), `vo-mathieu-06-carte-signature.wav` (38,838 s, 5,177 s), déclarés dans `audioMix.voiceClips` (`voiceName` : « Mathieu · voix off enregistrée (calée sur le film) »). Les actes 4–5 partagent un même clip (`vo-mathieu-04-methode-offres`) pour un ducking continu ; les clips sont espacés d'au moins 0,39 s (1,618 / 1,323 / 0,394 / 0,465 / 1,423 s). Pré-traitement : pré/post-roll 12/25 ms, EQ passe-haut 65 Hz + présence 2,8 kHz (+1,3 dB), tempo 1,05 (D), 1,10 (E), 1,13 (O, pauses internes 0,13 s), RMS actif cible −16 dBFS, limiteur −1 dBFS, fades 6 ms ; 0 écrêtage, dernière parole à 43,995 s (avant le fade-out maître 44,2 → 45 s). Musique de fond : « Party Robot » (`public/audio/cabinet-hc-light/mixkit-party-robot-1254.mp3`, 163,47 s, bouclée sur 45 s) en source personnalisée (`musicSource: 'custom'`, `customMusicUrl`, `customMusicName`, `musicVolume: 0.28`). Réglages : `voiceVolume: 0.3`, `sfxVolume: 0.72`, `duckMusicOnVoice: true` ; pack SFX 23 sons / 28 cues inchangé. Stems mesurés (chaîne maître, 44,1 kHz) : voix seule RMS parole −16,56 dBFS (I −15,40 LUFS, TP −2,30 dBFS) ; musique non duckée I −16,10 LUFS, RMS −18,20 dBFS ; musique duckée sous la parole RMS −28,81 dBFS ; la voix dépasse la musique duckée de +12,26 dB RMS pendant la parole (+8,0 à +20,2 dB selon les 41 segments) et la musique remonte jusqu'à −17,4 / −18,1 dBFS dans les respirations (8,5–9,9 s et 37,3–38,9 s). Mix complet (stems `Audio .wav`) : I −15,1 LUFS, LRA 2,7 LU, true peak −1,1 dBFS, crête −1,35 dBFS, RMS −17,90 dBFS, 0 écrêtage. Script des 7 actes (`audioMix.voiceScripts`) réécrit d'après la prise réelle : « Les données sont partout. La décision, elle, se cherche. » / « Sans lecture claire, chaque choix devient un pari. » / « Cabinet HC. La décision, prouvée par les données. » / « En quatre temps : diagnostiquer, prioriser, décider, piloter. Des décisions claires, un plan exécutable. » / les 6 offres (« Diagnostic flash, pour y voir clair. Lancement 360, pour sécuriser une entrée. Performance, pour piloter chaque mois. Cellule de crise, pour réagir vite. Observatoire, pour lire votre marché. Conseil de board, pour prendre du recul. ») / « Deux outils propriétaires. HC Analytics Engine. HC Radar. » / « Parlons de votre prochaine décision. Cabinet HC, Dakar, du diagnostic à l'influence. » — la transcription automatique de la prise écrit « DACA » (le /ʁ/ final de « Dakar » est très atténué et « Sénégal » n'est pas prononcé) ; le script retient « Dakar », cohérent avec la carte « DAKAR, SÉNÉGAL ». La voix Nora (7 clips `vo-01-…` à `vo-07-…`) reste archivée sur disque mais n'est plus référencée par le preset ; le code du template reste exportable via « Code modèle » (`templateCodeExtractor.ts`).
- **Master livré (31/12/2026) — voix Mathieu + musique « Party Robot »** : `exports/Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-16x9.mp4` (15 820 047 o, SHA-256 `8E23C5BE…A56A`) et son mix audio `exports/Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-Mix.wav` (7 938 044 o, SHA-256 `4D1E4FD0…1817`, 44,1 kHz stéréo PCM16, 45,000 s) : H.264 Main L5.0 1920×1080 yuv420p (tv-range, bt709) 60 fps, 2 700 images, 45,000 s ; AAC LC 48 kHz stéréo 192 kb/s, I −15,1 LUFS, LRA 2,8 LU, true peak −1,2 dBFS, crête échantillon −1,20 dBFS, RMS −17,88 dBFS, 0 écrêtage. Les masters antérieurs (VO+FX Nora, VO Nora, VO, éditorial, sombre) sont intacts (SHA-256 vérifiés).
- **Effets sonores — Pack Cabinet HC · Éditorial (23 sons)** : 25 fichiers fournis (13 WAV + 12 MP3) → 23 effets uniques après écart des 2 doublons exacts Mixkit (`…sweep-transition-166 (1).wav`, `…sci-fi-click-900 (1).wav`) et conservation des 2 whooshs Dragon distincts (`382717`, `382724`). WAV 48 kHz stéréo PCM16 dans `public/assets/sfx/hc-editorial/` (`fx-01-flux-lumineux.wav` … `fx-23-whoosh-cinematique.wav`, 9 013 308 o) : silences de bord (< −60 dBFS) retirés, fades 3/12 ms, crête normalisée −3 dBFS. Bibliothèque `HC_EDITORIAL_SFX_LIBRARY` (`src/audio/soundEngine.ts`) ; dans le studio, onglet Audio → section « Pack Cabinet HC · 23 Effets Éditorial » (clic = préécoute) et barre timeline → rangée « Pack Cabinet HC · 23 FX » (clic = ajout à la tête de lecture). Le pack YouTube existant (25 MP3) est inchangé.
- **Calage des 28 cues dans le film Éditorial** : `preset-cabinet-hc-light` passe en `useAutoSfx: false` et pose 28 événements `customSfxEvents` (`hcfx-01-…` → `hcfx-28-…`) sur les 7 actes : flux lumineux à l'ouverture, clic sélection sur le titre 1, whoosh souffle au morphing, flashback sur la transition Tension, indice interface sur le curseur, notification rejet au verdict, affirmation cyber sur le monogramme, riser swoosh sur la promesse, déclic sur la règle d'or, balayage + clavier (extrait 3,1 s, offset 0,5 s) + 4 clics d'étapes + whoosh de clôture sur la méthode, swoosh vif + clics sur les offres 2/4/6, transition 2 + whoosh cinématique + riser ascendant + bip high-tech sur les outils, souffle long (extrait 2,2 s) + obturateur photo sur la carte, whoosh cinématique + affirmation cyber sur la bascule nuit. Nouveaux champs optionnels `offsetSec`/`durationSec` sur `TimelineSfxEvent` (extraits avec fondu de sortie 120 ms) ; `previewSfx` inchangé. Les 23 sons sont utilisés au moins une fois (`fx-04`, `fx-10`, `fx-17`, `fx-18`, `fx-23` réutilisés). Volumes calibrés par 3 passes de mesure sur les stems du moteur (mix complet, sans SFX, SFX seuls) : sous la voix continue, les cues longs restent sous le RMS 100 ms de la voix + musique (clavier −2,8 dB, flux −5,9 dB, flashback −5,9 dB, riser ascendant −0,9 dB, clic sélection d'offre 2 −7,3 dB, clic souris sec d'offre 6 −9,2 dB) ; les petits clics/accents brefs atteignent localement la parité (+0,3 à +3,7 dB sur leur fenêtre de 100 ms), le clic souris d'offre 4 (hcfx-19) est à parité (−0,1 dB) et le double clic à −18,7 dB ; les accents de transition tombent dans les respirations (affirmation cyber / riser swoosh +9,9 dB à 10,6 s, swoosh vif +12,5 dB à 20,4 s, whoosh + affirmation de clôture +2,7 dB à 41,9 s) ; `hcfx-15` (double clic) est réglé à 0,30 car ses deux clics serrés produisaient une crête inter-échantillons après encodage AAC. Mesures finales du rendu « Audio .wav » (44,1 kHz, 7 938 044 o) : I −15,6 LUFS, LRA 1,8 LU, true peak −1,3 dBFS, crête échantillon −1,33 dBFS, RMS −18,23 dBFS, 0 écrêtage ; sans FX : I −15,9 LUFS, LRA 1,7 LU, crête −1,62 dBFS, RMS −18,53 dBFS ; stem SFX seul : crête −4,31 dBFS (obturateur, 38,11 s), RMS −29,68 dBFS, 0 écrêtage, silence après 42,5 s (pic résiduel −39,8 dBFS) ; alignement voix/musique inchangé avec et sans FX (xcorr lag 0). Master 16:9 1080p VO+FX : `Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4` (15 810 482 o, SHA-256 `5112D93C…B82D`), H.264 Main L5.0 1920×1080 yuv420p 60 fps (2 700 images, 45,000 s, 2,61 Mb/s), AAC LC 48 kHz stéréo 192 kb/s ; audio décodé : I −15,5 LUFS, LRA 2,0 LU, true peak −0,8 dBFS, crête échantillon −0,99 dBFS, RMS −18,20 dB, 0 écrêtage ; images identiques au master VO (PSNR 46,6–50,6 dB sur 12 images). Le master VO seule de référence reste intact.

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
