# État des lieux — HC Motion X

**Projet :** `cabinet-hc-—-présentation-motion-design` (« HC Motion X — Générateur de Vidéos Clients Instantané », ex-« Studio Motion HC »)
**Date de l'audit :** 13 décembre 2026
**Périmètre :** lancement de l'application, vérification fonctionnelle, lecture du code source, build de production, sécurité et qualité.
**Méthode :** exécution réelle (dev + prod), tests HTTP, `tsc`, build Vite, captures d'écran de l'UI, lecture intégrale des fichiers structurants et par échantillonnage des composants volumineux.

---

> **Mise à jour 01/01/2027 — Renommage du logiciel en « HC Motion X »**
>
> - **Nom affiché** : le logiciel s'appelle désormais **HC Motion X** (au lieu de « Studio Motion HC »). `index.html` : `<title>` « HC Motion X — Générateur de Vidéos Clients · HD Creative House », meta `application-name` « HC Motion X », `og:title` « HC Motion X — HD Creative House ». En-tête (`src/App.tsx`) : badge `HC Motion X` (rendu `HC MOTION X` par le `text-transform: uppercase` existant, 10 px, `tracking-[0.24em]`) et infobulle du logo « HD Creative House — HC Motion X ».
> - **Contenus et outils** : scène exemple du moteur 3D `HC MOTION X 3D` (`Motion3DPanel.tsx`) ; préfixes de logs `[HC Motion X]` (App.tsx ×8, motion3dEngine.ts ×4, studioExporter.ts ×1, mediaStore.ts ×2) et log serveur `HC Motion X server running on http://localhost:…` (`server.ts`) ; pages `comparaison.html` et `comparaison-cabinet-hc.html` (eyebrow et lien pied de page) ; docs `README.md` et `ETAT-DES-LIEUX.md` ; paquet npm `hc-motion-x` (`package.json`, `package-lock.json`, `EXPORTED_PACKAGE_JSON`) ; ZIP source `hc-motion-x-vscode.zip` (README exporté, `DEMARRER_WINDOWS.bat`, `package.json` « hc-motion-x »).
> - **Identifiants conservés volontairement** (aucune migration de données ni de rupture d'URL) : clés `localStorage` `studio_motion_hc_autosave_v1` / `studio_motion_hc_saved_v1`, base IndexedDB `studio-motion-hc-media`, identifiants de styles/presets, routes API, `render.yaml` (`name: studio-motion-hc`) et URL `https://studio-motion-hc.onrender.com`, dépôt GitHub `hadykonare607-commits/studio-motion-hc`, `metadata.json` (titre AI Studio d'origine) et archives/notes historiques. Le libellé `sector: 'Studio Motion Design & Identité Visuelle'` dans `presets.ts` est un secteur client, pas le nom du logiciel : inchangé.
> - **Vérifié le 01/01/2027** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK — bundle `assets/index-BUHHKPuq.js`, 2 958 498 o, SHA-256 `EE5EB7D6A7D83091C7BCE4C9C486138A6C888D03011D321C021EB3A7CA7702A0` ; CSS `assets/index-ChDl0C6x.css` inchangé (50 857 o, SHA-256 `E551FF8D…3A98`) ; `dist/index.html` 1 640 o, SHA-256 `F50E1D1B88D158EA8954F38DA479DAF0F1F553A72ED6D6600FCD589DC7CDA34E`. App réelle (Chrome headless, serveur local 3014, stockage vidé puis rechargé) : titre d'onglet, `application-name` et `og:title` conformes ; en-tête rendu « HC MOTION X » et infobulle « HD Creative House — HC Motion X » ; aucune occurrence « Studio Motion » dans le texte visible ; 0 erreur et 0 avertissement console ; preset « Cabinet HC · Éditorial Ivoire » sélectionné → autosave inchangé (`styleId: 'cabinet-hc-light'`, `musicSource: 'custom'`, `musicVolume: 0.28`, Party Robot, 6 clips `vo-mathieu-*`, 28 cues, `voiceVolume: 0.3`, `sfxVolume: 0.72`, clé `studio_motion_hc_autosave_v1`) ; onglet Audio « Musique de fond 28% », « Party Robot » ; export ZIP « Studio VS Code » → `exports/hc-motion-x-vscode.zip` (6 623 630 o, 133 entrées) avec `package.json` `name: hc-motion-x`, README/BAT/index.html renommés, `server.ts` présent, sans `node_modules` ; ZIP de test supprimé après contrôle.
> - **Déploiement Render vérifié après push de `130fcd2`** : `/api/health` `{"ok":true,"voiceReady":false}` ; `index.html` live (`Last-Modified` Fri, 01 Jan 2027 21:46:41 GMT) avec `<title>` « HC Motion X — Générateur de Vidéos Clients · HD Creative House » et `application-name` « HC Motion X » ; bundle live `assets/index-BUtiLO7I.js` (2 958 498 o, SHA-256 `EE5EB7D6A7D83091C7BCE4C9C486138A6C888D03011D321C021EB3A7CA7702A0`) identique octet pour octet au build local (nom de fichier d'asset différent côté Render) ; marqueurs `HC Motion X`, `[HC Motion X]`, `HC MOTION X 3D`, `"name": "hc-motion-x"`, `hc-motion-x-vscode.zip` présents ; anciens marqueurs `STUDIO MOTION 3D`, `[Studio Motion HC]`, `studio-motion-hc-vscode.zip` et ancien titre absents ; les seules occurrences « Studio Motion » restantes dans le bundle sont le libellé secteur client `Studio Motion Design & Identité Visuelle` (et sa copie dans les données du preset), pas le nom du logiciel. CSS live `assets/index-Ciuf4QfK.css` inchangé (50 856 o, SHA-256 `24326B55E7382A8017CC80A505A306EA965DBE40A24B3111B6303695B162EF7F` ; fichier non modifié par ce jalon, mêmes écarts d'arrondi OKLab entre build Render et build local).
> - **Limites** : le nom du service Render, son URL, le dépôt GitHub et les identifiants de stockage local restent ceux d'origine (le renommage est affiché, pas une migration d'infrastructure) ; `metadata.json` et les mentions historiques datées conservent l'ancien nom ; le badge d'en-tête reste affiché en capitales par le style existant (`HC MOTION X`).
>
> ---
>
> **Mise à jour 31/12/2026 (soir) — Film « Cabinet HC · Éditorial Ivoire » : voix off Mathieu + musique « Party Robot », masters 16:9 et 9:16 1080p VO + FX**
>
> - **Voix off Mathieu** : source `C:\Users\hady\Downloads\Prise_HD_Mathieu_mp3-320.mp3`, calée sur la timeline 45 s en 6 clips WAV 48 kHz mono PCM16 dans `public/audio/cabinet-hc-light/` : `vo-mathieu-01-accroche.wav` (départ 0,3880 s, durée 3,8620 s, 370 796 o), `vo-mathieu-02-tension.wav` (5,8680 s, 2,6570 s, 255 116 o), `vo-mathieu-03-solution.wav` (9,8480 s, 3,2970 s, 316 556 o), `vo-mathieu-04-methode-offres.wav` (13,5386 s, 19,2348 s, 1 846 584 o), `vo-mathieu-05-outils.wav` (33,2380 s, 4,1770 s, 401 036 o), `vo-mathieu-06-carte-signature.wav` (38,8380 s, 5,1770 s, 497 036 o). Les actes 4–5 partagent un même clip (ducking continu) ; espacements entre clips 1,618 / 1,323 / 0,394 / 0,465 / 1,423 s ; dernière parole à 43,995 s (< 44,2 s, début du fade-out maître). Construction (`build_vo.py`) : découpe de la prise, tempo 1,0 (actes 1–3, 6–7), 1,05 (D), 1,10 (E), 1,13 (O, pauses internes 0,13 s, resynchronisation O5/O6), pré/post-roll 12/25 ms, EQ `highpass=f=65:p=2,equalizer=f=2800:t=q:w=1.2:g=1.3`, RMS actif cible −16 dBFS (gains 0,04 / +1,71 / +1,85 / +3,46 / +2,06 / +3,56 dB), limiteur −1 dBFS, fades 6 ms ; chaque clip mesure un RMS actif de −16,00 à −16,02 dBFS pour une crête à −1,00 dBFS, 0 écrêtage ; timeline 45 s : RMS global −17,74 dBFS. Calage des phrases sur la timeline du film (début–fin en secondes) : D1 13,550–14,131 · D2 14,240–14,997 · D3 15,190–15,761 · D4 16,110–16,648 · D5 17,170–17,589 ; E1 18,250–19,205 · E2 19,380–20,416 ; O1a 20,520–21,436 · O1b 21,566–22,221 · O2a 22,370–23,640 · O2b 23,770–24,827 · O3a 24,990–25,663 · O3b 25,793–26,770 · O4a 26,940–27,692 · O4b 27,822–28,477 · O5a 28,800–29,468 · O5b 29,598–30,448 · O6a 30,900–31,652 · O6b 31,782–32,751 ; F 33,250–34,450 / 34,880–36,330 / 36,580–37,390 ; G 38,850–40,360 / 40,630–41,390 / 41,640–42,065 / 42,280–43,135 / 43,320–43,990. Transcription automatique (faster-whisper `medium`, timeline 48 kHz) complète et dans l'ordre (artefacts `-é`/`-ée` et « Célule » dus au STT). « DACA » vs « Dakar » : l'analyse acoustique du mot (deux blocs /da.ka/ 48,83–49,02 et 49,10–49,26 s dans la source, burst vélaire 49,06–49,09 s, pas de frication finale nette de /ʁ/ ; STT « DACA » p ≈ 0,90–0,94) ne permet pas de trancher ; le script `voiceScripts` retient « Cabinet HC, Dakar, du diagnostic à l'influence. » (cohérent avec la carte « DAKAR, SÉNÉGAL » et le script Nora) ; « Sénégal » n'est pas prononcé.
> - **Scripts `voiceScripts` réécrits** d'après la prise réelle : hook/tension inchangés ; solution « Cabinet HC. La décision, prouvée par les données. » ; metrics « En quatre temps : diagnostiquer, prioriser, décider, piloter. Des décisions claires, un plan exécutable. » ; pillars (6 offres) ; team « Deux outils propriétaires. HC Analytics Engine. HC Radar. » ; cta « Parlons de votre prochaine décision. Cabinet HC, Dakar, du diagnostic à l'influence. ». `voiceName` : « Mathieu · voix off enregistrée (calée sur le film) ». Les 7 WAV Nora (`vo-01-…` à `vo-07-…`) restent sur disque (archive, non référencés).
> - **Musique de fond « Party Robot »** : `C:\Users\hady\Downloads\mixkit-party-robot-1254.mp3` (MP3 44,1 kHz stéréo 256 kb/s, 163,47 s) copié dans `public/audio/cabinet-hc-light/mixkit-party-robot-1254.mp3` (5 232 893 o) ; `audioMix` en source personnalisée (`musicSource: 'custom'`, `customMusicUrl`, `customMusicName: 'Party Robot (mixkit-party-robot-1254.mp3)'`, bouclée sur 45 s) à la place du preset procédural `prestige-piano` (`audioMood` inchangé, inutilisé en custom). La source est déjà masterisée fort (I −13,6 LUFS, TP +0,3 dBTP, crête +0,32 dBFS, RMS −16,06 dBFS) → `musicVolume` calibré à **0,28** (au lieu de 0,4 en valeur initiale) par balayage 0,28 / 0,34 / 0,40 / 0,46 / 0,52 sur le mix complet rendu par le moteur.
> - **Calibration du volume musique (mesures)** : balayage `full_m028…m052` (mix complet avec SFX, WAV 44,1 kHz) → I −15,10 / −14,80 / −14,50 / −14,20 / −14,00 LUFS, LRA 2,7 / 2,9 / 2,9 / 3,0 / 3,1 LU, TP −1,10 / −1,10 / −1,20 / −1,10 / −1,10 dBFS, RMS total −17,90 / −17,58 / −17,23 / −16,89 / −16,64 dBFS ; 0 écrêtage dans tous les cas. Stems retenus à M = 0,28 (chaîne maître, 44,1 kHz ; 41 segments de parole, 25,36 s) : voix seule (musique et SFX off) I −15,40 LUFS, LRA 4,2 LU, TP −2,30 dBFS, RMS parole −16,56 dBFS ; musique non duckée seule (clips mutés) I −16,10 LUFS, LRA 5,1 LU, TP −2,10 dBFS, RMS −18,20 dBFS ; musique duckée seule (clips présents à volume 0) I −23,10 LUFS, LRA 8,3 LU, TP −2,90 dBFS, RMS parole −28,81 dBFS, RMS hors-parole −23,43 dBFS ; SFX seuls I −22,10 LUFS, LRA 11,4 LU, TP −3,70 dBFS, crête −4,29 dBFS (obturateur 38,11 s), RMS −29,67 dBFS. Écart voix − musique duckée pendant la parole : **+12,26 dB RMS** (+8,0 à +20,2 dB selon les segments ; minimum hors fragment final de 0,01 s). Respirations > 0,7 s : musique/mix jusqu'à −17,4 dBFS (8,5–9,9 s) et −18,1 dBFS (37,3–38,9 s) ; creux à −24,1 dBFS (4,2–5,9 s, passage calme de la boucle) et −23,4 dBFS en sortie (fade-out). Pour comparaison à M = 0,40 : musique non duckée I −13,10 LUFS, RMS −15,20 dBFS (plus forte que la voix chaîne I −15,40 LUFS) → écarté. Pack SFX (23 WAV, 28 cues, `sfxVolume: 0.72`) inchangé ; sur le stem SFX du nouveau mix, les crêtes des cues vont de −4,6 à −14,0 dBFS pour 25 cues, 3 restant volontairement discrets (01 flux −46,8 ; 04 flashback −29,4 ; 23 riser outils −38,0 dBFS).
> - **Mix final (bouton « Audio .wav », preset rechargé après réinitialisation de l'autosave)** : 7 938 044 o, 44,1 kHz stéréo PCM16, 45,000 s, SHA-256 `4D1E4FD0BCF577F696B10A453F8D86AAA4ACC246CF31F0763BE18DEF5C0E1817` ; I −15,1 LUFS, LRA 2,7 LU, TP −1,1 dBFS, crête échantillon −1,351 dBFS, RMS −17,90 dBFS, 0 écrêtage. Deux exports successifs des mêmes réglages (`full_m028.wav` vs `final_mix_check.wav`) corrèlent à 0,99993 (différence RMS −56,5 dBFS, crête de différence −35,4 dBFS) : micro-variations de rendu OfflineAudioContext, sans incidence audible mesurable.
> - **Master 16:9 1080p exporté par l'UI** (Chrome headless, 60,4 s) : `exports/Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-16x9.mp4` — 15 820 047 o, SHA-256 `8E23C5BE2D113F6B41629E3A520B6954BA49B769DF7A32FC7AEF257E17DFA56A` ; H.264 Main L5.0 1920×1080 yuv420p (tv-range, bt709) 60 fps, 2 700 images, 45,000 s, vidéo ≈ 2,62 Mb/s ; AAC LC 48 kHz stéréo 192 kb/s, 45,013 s. Audio du MP4 décodé : **I −15,1 LUFS, LRA 2,8 LU, true peak −1,2 dBFS, crête échantillon −1,203 dBFS, RMS −17,88 dBFS, 0 écrêtage** ; vs WAV de référence : décalage d'enveloppe 0 ms, corrélation de forme d'onde 0,9779 (+2 échantillons = +0,05 ms). Vidéo vs master VO+FX Nora : PSNR moyen 63,87 dB (y 62,97 / u 65,69 / v 67,60 ; min 50,36 ; max 76,99). Comparé au master VO+FX Nora (I −15,5 LUFS, TP −0,8 dBTP, RMS −18,20 dBFS) : +0,4 LU, TP 0,4 dB plus bas, +0,30 dB de RMS.
> - **Master portrait 9:16 1080p exporté par l'UI** (même preset, ratio 9:16 sélectionné dans la barre supérieure, 1080p ; Chrome headless, rendu ≈ 7 min, fichier 8 726 586 o) : `exports/Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-9x16.mp4` — SHA-256 `E0919DCDD10C0A504F12DF2EA29389D43EC353AF84E20CB2D61115EB3F1B2887` ; H.264 Main L4.2 1080×1920 yuvj420p (full range, bt709) 60 fps, 2 700 images, 45,000 s, vidéo ≈ 1,36 Mb/s ; AAC LC 48 kHz stéréo 192 kb/s, 45,013 s. Le moteur compose en 1920×1080 puis ajuste en « contain » : la composition 16:9 est centrée à l'identique sur fond papier (actes 1–6) puis nuit (clôture), sans déformation ni recadrage, avec bandes ivoire (ou nuit) en haut et en bas — vérifié sur 10 images extraites (2 / 8 / 11 / 15 / 21 / 27 / 34 / 39,3 / 42,5 / 43,5 s). Audio du MP4 décodé : I −15,1 LUFS, LRA 2,8 LU, true peak −1,2 dBFS, crête échantillon −1,258 dBFS, RMS −17,88 dBFS, 0 écrêtage ; vs audio du master 16:9 : corrélation 0,99959, écart RMS −48,7 dBFS (deux encodages AAC distincts du même mix).
> - **Livrables (SHA-256 identiques)** : masters `Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-16x9.mp4` (alias `exports/cabinet_hc_editorial_vo_mathieu_fx_2026-12-31_1080p.mp4`) et `Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-9x16.mp4` (alias `exports/cabinet_hc_editorial_vo_mathieu_fx_2026-12-31_9x16_1080p.mp4`), plus le mix `Cabinet-HC-Film-45s-Editorial-VO-Mathieu-FX-PartyRobot-Mix.wav` dans `exports/`, `C:\Users\hady\Documents\Cabinet CH HC\cabinet hc\` et `C:\Users\hady\Downloads\`. Masters antérieurs intacts (SHA-256 vérifiés) : `cabinet_hc_16x9.mp4` (`3250D588…B795`), `Cabinet-HC-Film-45s-Editorial-16x9.mp4` / `cabinet_hc_editorial_2026-12-29_1080p.mp4` (`1883798C…AF2B`), `Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4` / `cabinet_hc_editorial_vo_2026-12-30_1080p.mp4` (`0A45748E…B872`), `Cabinet-HC-VO-alignee-45s.wav` (`CECB4283…C1B5`), `Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4` / `cabinet_hc_editorial_vo_fx_2026-12-31_1080p.mp4` (`5112D93C…B82D`).
> - **Vérifié** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-Cpa0fXxg.js`, 2 958 633 o, SHA-256 `CA3B0D6285DE70E4E9BC5DC0E11CB01BCA5DFC9DB7CFC8CA3E7F93E59D5A4801` ; CSS `assets/index-ChDl0C6x.css`, 50 857 o, SHA-256 `E551FF8D…3A98`). App réelle (Chrome headless, serveur local 3014) : preset « Cabinet HC · Éditorial Ivoire » sélectionné → autosave avec `musicSource: 'custom'`, `musicVolume: 0.28`, `customMusicUrl` Party Robot, 6 clips `vo-mathieu-*`, `voiceVolume: 0.3`, `sfxEnabled: true`, `sfxVolume: 0.72`, 28 cues ; onglet Audio : « Musique de fond 28% », « Votre MP3 » sélectionné, « Party Robot (mixkit-party-robot-1254.mp3) », « Piste active : Mathieu · voix off enregistrée (calée sur le film) » ; lecture lancée (bouton Pause visible), ressources chargées (MP3 + 6 WAV + WAV SFX), 7/7 fichiers audio servis en HTTP 200 ; exports « Audio .wav » et « Voix .wav » (44,1 kHz, 45 s) fonctionnels. Déploiement Render vérifié après push : `/api/health` `{"ok":true,"voiceReady":false}`, bundle live `assets/index-qd8wJ_Ki.js` (2 958 633 o, SHA-256 identique au build local, noms de fichiers d'assets différents côté Render), marqueurs `vo-mathieu-01-accroche`, `mixkit-party-robot-1254`, `Party Robot`, `musicVolume:.28`, `Mathieu`, `hcfx-28` présents, marqueurs Nora (`vo-01-accroche`, `vo-nora`) absents, MP3 + 6 WAV Mathieu en HTTP 200 avec tailles attendues ; CSS live `assets/index-Ciuf4QfK.css` (50 856 o ; fichier non modifié par ce jalon, simples écarts d'arrondi de couleurs OKLab et de nommage entre build Render et build local).
> - **Limites** : pas d'écoute subjective (mesures loudness / crêtes / RMS / corrélation / PSNR uniquement) ; incertitude de contenu sur « Dakar » (acoustiquement /da.ka/, STT « DACA ») — à faire confirmer par le client si nécessaire ; le mix est à I −15,1 LUFS (≈ 0,4 LU au-dessus du master Nora à −15,5 LUFS) ; masters exportés en 1080p60 16:9 et 9:16 uniquement (pas de 4K ni 1:1) ; le 9:16 est la composition 16:9 centrée en « contain » sur fond papier/nuit (bandes ivoire ou nuit en haut et en bas), pas une refonte verticale dédiée ; le bus SFX n'est pas ducké sous la voix (niveaux du pack conservés tels quels) ; `GEMINI_API_KEY` absente (`voiceReady:false`).
>
> ---
>
> **Mise à jour 31/12/2026 — Film « Cabinet HC · Éditorial Ivoire » : pack de 23 effets sonores HC intégré, 28 cues calés + master 16:9 1080p VO + FX**
>
> - **Pack Cabinet HC · Éditorial (23 effets)** : 25 fichiers fournis dans `C:\Users\hady\Downloads\` (13 WAV + 12 MP3) → 23 effets uniques ; 2 doublons exacts Mixkit écartés (`…-sweep-transition-166 (1).wav`, `…-sci-fi-click-900 (1).wav`) et les 2 whooshs Dragon (`382717` et `382724`, contenus différents) conservés. Normalisation : WAV 48 kHz stéréo PCM16 dans `public/assets/sfx/hc-editorial/` (`fx-01-flux-lumineux.wav` → `fx-23-whoosh-cinematique.wav`, 9 013 308 o au total), silences de bord (< −60 dBFS) retirés, fades 3 ms / 12 ms, crête normalisée −3 dBFS. Durées de 0,21 s (`fx-09-double-clic`, `fx-17-clic-souris`, `fx-18-clic-souris-sec`) à 19,63 s (`fx-08-clavier-portable`, 3,77 Mo) ; `fx-01-flux-lumineux` 6,01 s, `fx-22-souffle-long` 5,61 s, `fx-23-whoosh-cinematique` 2,07 s, `fx-21-transition-flashback` 1,99 s, `fx-19-riser-ascendant` 1,85 s.
> - **Intégration logiciel** : `ExtractedSfxItem` étendu (`durationSec?`, `description?`) et export `HC_EDITORIAL_SFX_LIBRARY` (23 entrées : type, catégorie, libellé, durée, usage, `audioUrl`) dans `src/audio/soundEngine.ts` ; section « Pack Cabinet HC · 23 Effets Éditorial » dans l'onglet Audio / Effets sonores (`StudioSidebar.tsx`, clic = préécoute via `soundEngine.previewSfx(type, sfxPack, 1, audioUrl)`) ; rangée « Pack Cabinet HC · 23 FX (t) » dans la barre timeline (`BottomTimelineDock.tsx`, clic = ajout à la tête de lecture via `handleAddSfxAtPlayhead`). `TimelineSfxEvent` accepte `offsetSec?` / `durationSec?` (`src/types/studio.ts`) ; `scheduleSampleOrSynthSfx` joue l'extrait (`src.start(when, offset, durée)`) avec fondu de sortie 120 ms max, dans l'aperçu live (`syncTime`) comme dans le rendu hors ligne (`renderAudioBuffer`). Le pack `youtube-pack` (25 MP3) et le pack synthétisé `troiscoups` restent inchangés. Aucune pondération de calibration n'est appliquée aux `audioUrl` explicites : le niveau est réglé par `ev.volume` (× bus SFX 0,72, master 0,9, compresseur, loudness 1,55, limiteur, finalise 0,88). Le bus SFX n'est pas ducké sous la voix (la musique l'est).
> - **Calage dans `preset-cabinet-hc-light`** : `useAutoSfx: false` (les accents automatiques `troiscoups` ne sont plus joués) et 28 événements `customSfxEvents` (`hcfx-01-…` → `hcfx-28-…`) couvrant les 23 sons (`fx-04`, `fx-10`, `fx-17`, `fx-18`, `fx-23` réutilisés) : 01 flux lumineux 0,05 s (0,11) · 02 clic sélection 1,50 s (0,16) · 03 whoosh souffle 3,55 s (0,28) · 04 flashback 5,20 s (0,21) · 05 indice interface 6,80 s (0,19) · 06 notification rejet 8,15 s (0,30) · 07 affirmation cyber 9,80 s (0,30) · 08 riser swoosh 10,35 s (0,21) · 09 déclic appareil 11,62 s (0,28) · 10 balayage rapide 13,72 s (0,25) · 11 clavier 14,05 s (0,42 ; extrait 3,1 s à partir de 0,5 s) · 12 clic souris sec 14,33 s (0,24) · 13 clic souris 15,32 s (0,20) · 14 clic sci-fi 16,31 s (0,20) · 15 double clic 17,30 s (0,30) · 16 whoosh simple 18,55 s (0,24) · 17 swoosh vif 20,36 s (0,34) · 18 clic sélection 22,55 s (0,22) · 19 clic souris 26,75 s (0,40) · 20 clic souris sec 30,95 s (0,40) · 21 transition 2 32,95 s (0,28) · 22 whoosh cinématique 33,15 s (0,24) · 23 riser ascendant 34,65 s (0,40) · 24 bip high-tech 35,80 s (0,20) · 25 souffle long 37,75 s (0,22 ; extrait 2,2 s) · 26 obturateur photo 37,98 s (0,46) · 27 whoosh cinématique 41,08 s (0,25) · 28 affirmation cyber 41,48 s (0,30).
> - **Calibration (3 passes, mesurée sur les stems du moteur)** : 1ʳᵉ passe → cues trop forts sous la voix (flux +9,6 dB au-dessus de la voix à 1,5 s, riser +15,9 dB dans une pause à 10,6 s) et d'autres trop discrets ; 2ᵉ passe → ajustements ; 3ᵉ passe → `hcfx-15` (double clic) ramené de 0,55 à 0,30 après mesure du master AAC (crête inter-échantillons +0,2 dBTP à 17,43 s due au 2ᵉ clic superposé à la voix, tombée à −1,9 dBTP). Mesures finales (rendu « Audio .wav », 44,1 kHz, 7 938 044 o) : mix VO+FX crête −1,33 dBFS, RMS −18,23 dBFS, 0 écrêtage, I −15,6 LUFS, LRA 1,8 LU, true peak −1,3 dBFS ; sans FX crête −1,62 dBFS, RMS −18,53 dBFS, I −15,9 LUFS, LRA 1,7 LU ; stem SFX seul crête −4,31 dBFS (obturateur 38,11 s), RMS −29,68 dBFS, 0 écrêtage, silence après 42,5 s (pic résiduel −39,8 dBFS). Alignement identique avec et sans FX (xcorr lag 0 éch.). Énergie : sous la voix continue, les cues longs restent sous le RMS 100 ms de voix + musique (clavier −2,8 dB, flux −5,9 dB, flashback −5,9 dB, riser ascendant −0,9 dB, clic sélection d'offre 2 −7,3 dB, clic souris sec d'offre 6 −9,2 dB) ; les petits clics/accents brefs atteignent localement la parité (+0,3 à +3,7 dB sur leur fenêtre de 100 ms), hcfx-19 (clic souris d'offre 4) est à parité (−0,1 dB) et le double clic à −18,7 dB ; les accents de transition tombent dans les respirations (affirmation cyber / riser swoosh +9,9 dB à 10,6 s, swoosh vif +12,5 dB à 20,4 s, whoosh + affirmation clôture +2,7 dB à 41,9 s).
> - **Master VO+FX exporté par l'UI** (Chrome headless 159, 1080p, 73 s, 0 erreur) : `exports/Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4` — 15 810 482 o, SHA-256 `5112D93C36502066CC2B263CDF1E9EC858498622FDDC888E5636817B8E14B82D` ; H.264 Main L5.0 1920×1080 yuv420p (tv-range, bt709) 60 fps, 2 700 images décodées, 45,000 s, vidéo ≈ 2,61 Mb/s ; AAC LC 48 kHz stéréo 192 kb/s, 45,013 s. Audio du MP4 décodé : I −15,5 LUFS, LRA 2,0 LU, true peak −0,8 dBFS (max localisé à 38,11 s), crête échantillon −0,99 dBFS, RMS −18,20 dB, 0 écrêtage. Vidéo comparée à l'ancien master VO (12 images de 0,5 à 44 s) : PSNR 46,6–50,6 dB, écarts moyens < 1 niveau RGB sur 255, noirs/blancs et teintes conservés (l'encodeur WebCodecs a cette fois choisi Main L5.0 yuv420p tv-range à 2,61 Mb/s au lieu de Main L4.2 yuvj420p full-range à 2,11 Mb/s). Alignement audio master / rendu moteur 48 kHz : décalage −1 échantillon (−0,02 ms), corrélation 0,74–0,99 selon les segments ; vs ancien master VO : lag 0, hors zones d'effets les deux masters coïncident à −52/−61 dBFS près (différence = 28 cues éditoriaux + suppression des accents automatiques `troiscoups` de l'ancien master).
> - **Livrables (SHA-256 identiques)** : `exports/Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4`, `exports/cabinet_hc_editorial_vo_fx_2026-12-31_1080p.mp4`, `C:\Users\hady\Documents\Cabinet CH HC\cabinet hc\Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4`, `C:\Users\hady\Downloads\Cabinet-HC-Film-45s-Editorial-VO-FX-16x9.mp4`. Anciens masters intacts (SHA-256 vérifiés) : `cabinet_hc_16x9.mp4` (`3250D5885AD106FA1CA2747337EC877324FEC360570ED3354E7363069B72B795`), `Cabinet-HC-Film-45s-Editorial-16x9.mp4` (`1883798CE007144C91D84EFA74FD553BBF2F7A50F1386E561A6115E56C5EAF2B`), `Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4` (`0A45748EE97A81F40EB873CACD77D7B3B45DA76E6B8C00D630E316451FA4B872`), `Cabinet-HC-VO-alignee-45s.wav` (`CECB42835E5214C6B1892EFB4C1A4CAD943C4705823024C7C0962D59F55AC1B5`).
> - **Vérifié** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-WPIBOZfC.js`, 2 957 657 o, SHA-256 `FC7278CB7A16419F46E30F60EAFA1211D13B0FF5872E44695578AE5F37D57B7F` ; CSS `assets/index-ChDl0C6x.css`, 50 857 o, SHA-256 `E551FF8D24E414546C3778B631D90C4AFAF75DC3CF52EB4728C69AB8F5CD3A98`). App réelle (Chrome headless 159, serveur local) : clic sur « Éditorial Ivoire » → autosave avec 28 cues, `useAutoSfx: false`, extraits clavier (offset 0,5 s / durée 3,1 s) et souffle (2,2 s) présents ; état conservé après rechargement ; section « Pack Cabinet HC · 23 Effets Éditorial » et rangée « Pack Cabinet HC · 23 FX » visibles avec les libellés ; 23/23 WAV servis en HTTP 200 ; rendu « Audio .wav » 7 938 044 o en 4–8 s. Déploiement Render vérifié après push : `/api/health` OK, bundle live identique au build local, marqueurs `HC_EDITORIAL_SFX_LIBRARY`, `hcfx-` et `fx-01-flux-lumineux.wav` présents, WAV `fx-01` en HTTP 200 (à confirmer par la vérif live).
> - **Limites** : pas d'écoute subjective (mesures de niveaux, enveloppes 100 ms, loudness, corrélation et images uniquement) ; le master VO+FX n'a été exporté qu'en 16:9 1080p60 ; le bus SFX n'est pas ducké sous la voix — les niveaux sont calibrés pour la voix actuelle (toute nouvelle prise ou changement de musique impose de revérifier les `hcfx-*`) ; les crêtes du master dépendent de l'encodeur AAC (crête inter-échantillons ≈ +0,2 dB au-dessus de la crête échantillon sur l'obturateur à 38,11 s : −0,99 dBFS échantillon / −0,78 dBFS inter-échantillons) ; `GEMINI_API_KEY` absente (`voiceReady:false`).
>
> ---
>
> **Mise à jour 30/12/2026 — Film « Cabinet HC · Éditorial Ivoire » : voix off enregistrée (Nora) synchronisée + master 16:9 1080p VO**
>
> - **Voix off enregistrée intégrée au preset `preset-cabinet-hc-light`** : source `C:\Users\hady\Downloads\Prise_HD_Nora_mp3-320.mp3` (52,846 s ; prise 2 de « Parlons de votre prochaine décision. » retenue), calée sur la timeline 45 s par découpe de phrases et repositionnement (la voix est conformée au film, pas l'inverse). 7 clips WAV 48 kHz mono PCM16 dans `public/audio/cabinet-hc-light/` (3 588 308 o au total) : `vo-01-accroche.wav` (0,38 s, 3,91 s), `vo-02-tension.wav` (5,86 s, 2,80 s), `vo-03-solution.wav` (9,84 s, 2,95 s), `vo-04-methode-offres.wav` (13,80 s, 19,05 s), `vo-05-outils.wav` (33,25 s, 3,97 s), `vo-06-cta-carte.wav` (38,85 s, 2,96 s), `vo-07-cta-signature.wav` (42,12 s, 1,735 s). Les actes 4–5 sont regroupés dans un seul clip pour un ducking continu ; les clips sont espacés de ≥ 0,31 s (le ducking remonte entièrement entre deux clips). Pré-traitement : pré/post-roll 10/30 ms, fades 6/20 ms, égalisation douce par unité vers RMS actif −16 dBFS (gains −3…+6 dB), limiteur lookahead 4 ms plafond −1 dBFS (très peu actif : max 3,5 dB sur 0,2 % des échantillons de f5). Textes de référence dans `voiceScripts`, nom affiché `voiceName` ; 7 entrées `voiceClips` dans `audioMix`.
> - **Mixage** : `voiceVolume: 0.3` (au lieu de 1,2), `musicVolume: 0.8`, `sfxVolume: 0.72`, `duckMusicOnVoice: true`, musique `prestige-piano`, pack `troiscoups` inchangé. Sur le rendu moteur (voix seule vs lit musical + SFX ducké), la voix domine le lit de +4,5 à +12,4 dB selon les 18 fenêtres parlées (médiane +9,9 dB, moyenne +9,0 dB). Les réglages testés auparavant (voix 1,2 ; 0,74) donnaient −11,3 à −10,9 LUFS et −0,4 dBTP : trop forts ; 0,30 vise ≈ −16 LUFS avec marge de crête.
> - **Master final exporté par l'UI** (Chrome headless, 1080p, 309 s, 0 erreur) : `exports/Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4` — 12 953 178 o, SHA-256 `0A45748EE97A81F40EB873CACD77D7B3B45DA76E6B8C00D630E316451FA4B872` ; H.264 Main L4.2 1920×1080 yuvj420p (full range, bt709) 60 fps, 2 700 images décodées, 45,000 s, vidéo ≈ 2,11 Mb/s ; AAC LC 48 kHz stéréo 192 kb/s, 45,013 s. Audio du MP4 : **I −15,6 LUFS, LRA 1,5 LU, true peak −1,6 dBFS**, crête échantillon −1,59 dBFS, RMS −18,14 dB, 0 écrêtage (`flat factor 0`). Contrôle de présence/alignement : corrélation croisée (après filtrage passe-haut) entre l'audio du MP4 et la piste VO alignée livrée = 0,85–0,94 par clip, décalage 0 ms. 20 images extraites du MP4 (0,9 à 44,1 s) et contrôlées : actes 1–7, transitions, carte ivoire, bascule nuit et cartes finales conformes, aucun sous-titre, textes nets.
> - **Livrables (SHA-256 identiques)** : `exports/Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4`, `exports/cabinet_hc_editorial_vo_2026-12-30_1080p.mp4`, `C:\Users\hady\Documents\Cabinet CH HC\cabinet hc\Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4`, `C:\Users\hady\Downloads\Cabinet-HC-Film-45s-Editorial-VO-16x9.mp4` ; piste voix alignée sur le master : `exports/Cabinet-HC-VO-alignee-45s.wav` (+ copies `Documents\Cabinet CH HC\cabinet hc\` et `Downloads\`), 4 320 044 o, SHA-256 `CECB42835E5214C6B1892EFB4C1A4CAD943C4705823024C7C0962D59F55AC1B5`, 48 kHz mono PCM16 45 s, I −17,7 LUFS, LRA 2,6 LU, TP −1,0 dBFS, 0 écrêtage. Les anciens masters sont intacts : `cabinet_hc_16x9.mp4` (SHA-256 `3250D588…B795`), `Cabinet-HC-Film-45s-Editorial-16x9.mp4` (SHA-256 `1883798C…AF2B`).
> - **Vérifié** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-Cd0c1NvK.js`, 2 929 810 o, SHA-256 `EF4E2C61140A5B67BFC13A8FBF309978D2CF53EE388A341F508F4FEFB67749C9` ; CSS `assets/index-D1TOFYdp.css`, 50 500 o, SHA-256 `D7291B320EB536079360BCF37773F3337CAF3FCC10D050B62C58EA66ABD08F8B`).
> - **Limites** : pas d'écoute subjective (mesures de loudness, crête, corrélation et images uniquement) ; le master VO n'a été exporté qu'en 16:9 1080p60 (pas de 4K ni 9:16) ; la chaîne master de l'application décale l'audio de 12 ms (576 échantillons à 48 kHz, 0,72 image à 60 fps) par rapport à la pose théorique des clips — la piste `Cabinet-HC-VO-alignee-45s.wav` livrée est calée sur le master (décalage mesuré 0 ms) ; `GEMINI_API_KEY` absente (`voiceReady:false`), la voix IA Gemini reste optionnelle et non utilisée ici.
>
> ---
>
> **Mise à jour 29/12/2026 — Film « Cabinet HC · Éditorial Ivoire » : nouveau template ivoire (7 actes) + master 45 s 1080p60**
>
> - **Nouveau style / template `cabinet-hc-light`** (« Cabinet HC · Éditorial Ivoire », espace dédié, badge `FILM 45 S · 7 ACTES`) : film 45 s 16:9 inspiré du film de présentation Cabinet HC (`Cabinet-HC-Film-42s-light-16x9.webm`, 42 s) — papier ivoire `#f7f5ef`, encre `#0d1015`, or `#c5a059` / or vif `#e2c044`, clôture nuit `#0b0f17`, Playfair Display + Plus Jakarta Sans + JetBrains Mono. Le style `cabinet-hc` (Encre Nuit & Or) et les 11 autres styles existants restent inchangés ; le studio compte désormais 12 moteurs visuels.
> - **Structure (7 actes, `CABINET_HC_LIGHT_SCENE_WEIGHTS`)** : accroche 0–5,6 s (nuage de chiffres + courbe → alignement sur axe d'or, « Les données sont partout. » puis italique « La décision, elle, se cherche. ») ; tension 5,6–9,8 s (axe gradué qui cherche, verdict en 2 lignes équilibrées « Sans lecture claire, chaque / choix devient un pari. ») ; solution 9,8–13,8 s (monogramme encre & or, label or `CABINET HC · CONSEIL & DATA`, promesse « La décision, prouvée par les données. » soulignée) ; méthode 13,8–20,4 s (Diagnostiquer. / Prioriser. / Décider. / Piloter. sur une ligne d'or + phrase de clôture « Des décisions claires. Un plan exécutable. ») ; offres 20,4–33,0 s (6 offres × 2,1 s : Diagnostic Flash, Lancement 360, Performance, Cellule de crise, Observatoire / étude, Conseil de board ; fiche à gauche, index à droite) ; outils 33,0–37,8 s (HC Analytics Engine en barres animées, HC Radar) ; carte de visite 37,8–45,0 s (carte ivoire à filet or, monogramme, wordmark « Cabinet HC », promesse, invitation italique or, Dakar Sénégal, contacts ; bascule vers la carte nuit `GROUPE HC` / « Du diagnostic à l'influence. » à ≈ 41,4 s).
> - **Réalisation** (`src/motion/cabinetHcEditorial.ts`, routage `src/motion/renderStudioFrame.ts`) : Canvas 2D procédural 1920×1080 ajusté en « contain » (16:9 plein cadre ; 1:1 et 9:16 centrés sur papier/nuit, vérifiés sans déformation) ; transitions : dissolve 0,55 s (tension), dissolve 0,6 s (solution), volet d'or 0,65 s (méthode), remontée 0,6 s (offres), dissolve 0,55 s (outils), `paper-dip` 0,85 s (carte de visite) ; finition grain 0,02 / 0,042 et vignettage 0,08 / 0,28 ; filet de progression or en bas ; en-tête persistant (gauche) + compte à rebours statique `00:45` (droite) ; sous-titres masqués par défaut (`showSubtitles = false`) et jamais dessinés dans le CTA (vérifié : 0 cartouche sur 43 images du MP4).
> - **Logos** : `public/brand/cabinet-hc-monogram.png` (or, réutilisé) + 2 variantes recolorées depuis le monogramme officiel : `cabinet-hc-monogram-encre.png` et `cabinet-hc-monogram-ivoire.png` (740×521), chargées via `CABINET_HC_EDITORIAL_ASSET_URLS` dans l'aperçu (`StudioCanvasPreview.tsx`) et l'export (`studioExporter.ts`).
> - **Édition** : onglet Scènes → 7 éditeurs dédiés (`ScenesTabPanel.tsx`) : champs projet réutilisés (`hookHeadline`, `tensionHeadline`, `tensionVerdict`, `solutionKicker`, `slogan`, `metricsHeadline`, `solutionSubline`, `teamHeadline`, `companyName`, `ctaButtonText`, contacts) + bloc `project.filmLight` (`headerTag`, `endTag`, `city`, `closingLine`, `endTagline`, 4 étapes, 6 offres, 2 outils) ; hotspots canvas dédiés (`isCabinetHcLight` dans `renderOverlaysAndEffects.ts`) ; narration par défaut des 7 actes (`narrationScripts.ts`) ; code du template exportable (`templateCodeExtractor.ts`, `RAW_SOURCES` + descripteur + poids `lightWeightsCode`).
> - **Bande sonore** : même master feutré que le film sombre (musique `prestige-piano`, pack `troiscoups` 100 % synthétisé, aucun MP3) et script voix off 7 actes pré-rempli dans `audioMix.voiceScripts` (persona `garcon-charon`, ton `grave`, `duckMusicOnVoice`).
> - **Vérifié le 29/12/2026 (Chrome 159.0.8154.113 headless, Node 24.20, serveur local)** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-LuCXt4c-.js`, 2 926 585 o, SHA-256 `BE053066…ACA0` ; CSS `assets/index-D1TOFYdp.css`, 50 500 o). App réelle : clic sur l'espace « Éditorial Ivoire » → canvas 1280×720, 45 s / 7 scènes (5,6 · 4,2 · 4,0 · 6,6 · 12,6 · 4,8 · 7,2 s), 0 requête MP3 après bascule, 0 erreur console ; 21 seeks sur la règle de timeline (1,5 s → 44,5 s) inspectés ; 7 onglets de scènes contrôlés ; édition de `hookHeadline` → autosave mis à jour et canvas modifié → valeur restaurée. Rendus 1:1 (1080×1080) et 9:16 (1080×1920) vérifiés via harnais.
> - **Master 16:9 exporté par l'UI** (WebCodecs, 345 s, 0 erreur console) : `exports/cabinet_hc_editorial_2026-12-29_1080p.mp4` — 12 922 935 o, SHA-256 `1883798C…AF2B`, H.264 Main L4.2 1920×1080 yuvj420p (full range, bt709) 60 fps, 2 700 images, 45,000 s, vidéo 2,10 Mb/s (VBR), AAC LC 48 kHz stéréo 192 kb/s, 45,013 s. Audio du MP4 : I −16,5 LUFS, LRA 1,7 LU, true peak −1,9 dBFS, crête échantillon −1,87 dBFS (max int16 26 409), 0 écrêtage (flat factor 0), RMS −18,43 dB ; énergie > 3 kHz : 0,001 % par canal sur tout le film, 0/450 fenêtres de 100 ms > 2 % (max 0,114 %), 0,000 % aux 7 bascules. 43 images extraites du MP4 et contrôlées (planches 3×3 + recadrages 100 %) : tous les actes, transitions, carte ivoire, bascule nuit et carte finale conformes, aucune cartouche de sous-titres, texte net, pas de banding visible. Livrables : `exports/Cabinet-HC-Film-45s-Editorial-16x9.mp4` (+ copie datée), `C:\Users\hady\Documents\Cabinet CH HC\cabinet hc\Cabinet-HC-Film-45s-Editorial-16x9.mp4`, `C:\Users\hady\Downloads\Cabinet-HC-Film-45s-Editorial-16x9.mp4` (4 fichiers identiques, même SHA-256). Les masters sombres du 28/12 ne sont pas modifiés.
> - **Limites** : pas de contrôle d'écoute subjective (mesures spectrales et de loudness uniquement) ; la voix off reste à enregistrer (script pré-rempli) ; les rendus 4K et 9:16 n'ont pas été exportés en master (seul le 16:9 1080p60 a été exporté ; 1:1 et 9:16 contrôlés en aperçu/harnais) ; en 9:16 le style conserve un cadrage « contain » (bandes papier/nuit autour de la composition 16:9, pas de mise en page verticale dédiée) ; la qualité vidéo du master (VBR ≈ 2,1 Mb/s, faible car grands aplats ivoire) a été contrôlée visuellement sur 43 images, sans comparaison PSNR à un rendu de référence.
>
> ---
>
> **Mise à jour 28/12/2026 (soir) — Film Cabinet HC : transcription retirée et bruit de transition supprimé (master v2)**
>
> - **Transcription / sous-titres retirés par défaut** : `showSubtitles` passe à `false` dans `src/App.tsx` ; l'aperçu et les exports (MP4 et WAV) ne dessinent plus les cartouches de sous-titres. Le bouton « Sous-titres » du dock reste fonctionnel pour les réactiver ponctuellement (état non persisté).
> - **Cause du bruit aux changements de scène** : les whoosh/impact joués aux entrées de scènes étaient des samples MP3 (`sfx_whoosh_fast.mp3`, `sfx_overlay_in.mp3`…) résolus par `YOUTUBE_PACK_MAP` pour le pack `troiscoups` lui-même. Analyse du master précédent : aux bascules 6,43 / 12,86 / 19,93 / 26,04 / 32,14 / 38,25 s, 5,1 à 23,5 % de l'énergie au-delà de 3 kHz par canal (fenêtres de 200 ms) et jusqu'à 66,4 % dans une fenêtre de 100 ms (5,45 s) ; 203 fenêtres sur 899 dépassaient 2 % de HF.
> - **Correctif SFX** (`src/audio/soundEngine.ts`) : le pack `troiscoups` n'utilise plus aucun sample MP3 — `YOUTUBE_PACK_MAP` n'est résolu que pour `youtube-pack` (lecture live, prévisualisation, rendu hors ligne, préchargement) et les `audioUrl` explicites restent inchangés ; tout passe par la synthèse feutrée `scheduleTroiscoupsSfx` (sinusoïdes/triangles, bruit rose filtré). La partition automatique (`collectSceneSfxCues`) ne programme plus de whoosh ni d'impact au début des scènes (la bascule est portée par la musique seule) : accroche reveal 0,22 + pop 0,36 + click 0,64 + chime 0,84 ; tension pop 0,2 + chime 0,6 + impact 0,72 ; solution type 0,33/0,38/0,43 + riser 0,47 + chime 0,66 ; chiffres pop 0,16 + impact 0,3 + pop 0,54 + chime 0,66 ; offres pop 0,16 + pop 0,62 + chime 0,76 ; contrats riser 0,2 + pop 0,66 + chime 0,82 ; CTA click 0,12 + reveal 0,43 + chime 0,66. Le pack `youtube-pack` suit la même partition (avec ses samples) et le pack `classic` est inchangé.
> - **Vérifié le 28/12/2026 (Chrome headless, Node 24.20, serveur local)** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-mOJ4Pe8L.js`, 2 761,59 kB ; CSS `assets/index-ClzaNgzY.css`, 50,28 kB). Aperçu Cabinet HC : bouton « Sous-titres » inactif par défaut, 0 requête `/assets/sfx/*.mp3` après bascule sur l'espace Cabinet HC (les 25 requêtes MP3 observées au boot viennent de l'espace Djida Boutique initial, pack `youtube-pack`), 0 erreur console ; bascule manuelle « Sous-titres » activée → cartouche visible, désactivée → disparue. Analyse du nouveau master (audio du MP4) : énergie > 3 kHz ≈ 0,00 % par canal sur tout le film (avant : 3,7–4,4 %), 0/899 fenêtres de 100 ms > 2 % (max 0,10 %, avant : 203/899, max 66,4 %), 0,00 % > 3 kHz aux six bascules de scènes (avant : 5,1–23,5 % par canal) ; les accents feutrés restent présents dans la bande < 2,5 kHz (pop/click/chime : +1 à +2,6 dB RMS, pics +3 à +7 dB). Audio du MP4 : I -16,5 LUFS, LRA 1,3 LU, true peak -3,1 dBFS, moyenne -18,4 dB, crête -3,1 dB, 0 écrêtage (max int16 22 892). WAV exporté par l'UI : 7 938 044 o, 44,1 kHz stéréo, I -16,5 LUFS, true peak -2,8 dBFS, crête -2,79 dBFS, 0 écrêtage. MP4 1080p exporté par l'UI (WebCodecs, ~71 s, 0 erreur console) : 49 526 159 o, SHA-256 `3250D588…B795`, H.264 Main 1920×1080 yuv420p 60 fps, 2 700 images, 45,013 s, vidéo 8,61 Mb/s, AAC LC 48 kHz stéréo 192 kb/s. 33 images extraites et contrôlées (7 scènes + transitions) : aucune cartouche de sous-titres, identité encre/or/ivoire et lockup CTA conformes. Livrables : `exports/cabinet_hc_16x9.mp4`, `exports/cabinet_hc_master_2026-12-28b_1080p.mp4`, `C:\Users\hady\Downloads\cabinet_hc_16x9.mp4` ; l'ancien master reste archivé sous `exports/cabinet_hc_master_2026-12-28_1080p.mp4`.
> - **Limites** : pas de contrôle d'écoute subjective (mesures spectrales et de loudness uniquement) ; la voix off reste à enregistrer (script et timings inchangés, déjà pré-remplis dans le preset) ; le pack `troiscoups` est désormais très feutré (aucune énergie > 3 kHz mesurée) — choix assumé pour supprimer la stridence ; les rendus 4K et 9:16 n'ont pas été ré-exportés ; les autres espaces de travail en `youtube-pack` perdent aussi les whoosh de transition (même partition) mais gardent leurs samples pour les accents.
>
> ---
>
> **Mise à jour 28/12/2026 — Film Cabinet HC : identité Encre Nuit & Or, scène tension, SFX et master audio, script voix off**
>
> - **Identité Cabinet HC en vidéo** : palette encre nuit `#0b0f17`, or `#c5a059`, or vif `#e2c044`, ivoire `#f6f4ef` (accent bronze `#7a5a18` sur fond clair), cartes verre bleu nuit et halos dorés ; tous les rose ont disparu de `renderCabinetHcMaster.ts` et `cabinetHcCinematic.ts`. Le rose `#f090bc` ne subsiste que dans le chrome de l'application (thème HD Creative House), hors vidéo. `templateInterfaces.ts` : libellés de couleurs, 4 palettes or/bleu nuit/ivoire, libellés de scènes et de médias mis à jour.
> - **Logos officiels** : `public/brand/cabinet-hc-monogram.png` (copie du `logo_hc.png` de Documentation Groupe HC, 4 287 o) pour le monogramme du preset ; `public/brand/cabinet-hc-logo-blanc.png` (lockup blanc & or + signature, 53 690 o, 1281×1172 RGBA, extrait du PDF `Sans titre - 2.pdf` après retrait du fond noir) pour la clôture CTA. Constantes `CABINET_HC_MONOGRAM_URL`, `CABINET_HC_LOCKUP_WHITE_URL`, `CABINET_HC_BRAND_ASSET_URLS` ; ajout aux `extraUrls` de l'aperçu (`StudioCanvasPreview.tsx`) et de l'export (`studioExporter.ts`). La finale CTA affiche le lockup blanc & or à la place du badge monogramme ; les hotspots sont mis à jour dans `renderOverlaysAndEffects.ts`.
> - **Scène tension réécrite (occlusion corrigée)** : constat en colonne gauche (x 0,075 w, largeur max 0,40 w en 16:9 / 0,84 w en 9:16), carte verre « Vos données terrain » en colonne droite (centre 0,745 w, 0,39 w × 0,64 h) peinte avant le texte, étoile déplacée à (0,512 w, 0,86 h) ; en 9:16 les deux blocs s'empilent.
> - **SFX assainis** (`soundEngine.ts`) : table `SFX_SAMPLE_CALIBRATION` par `SoundType` (whoosh 0,6 · impact 2,3 · riser 2,2 · pop 2,7 · chime 1,9 · alert 2,6 · reveal 0,34 · click 1,9 · type 2,6) appliquée uniquement aux samples du pack (`PACK_SAMPLE_URLS`) pour ramener chaque sample autour de -12 dBFS de crête (les extrêmes mesurés allaient de -2,5 à -23,6 dBFS) ; suppression du mélange synthétique 0,32 ; `scheduleTroiscoupsSfx` réécrit en sons feutrés (whoosh filtré, sub doux, carillon célesta Mi–Sol–Si–Mi, nappe Do–Sol–Mi–Si, clic/touche boisés, plus de double bip strident) ; pack `classic` adouci (gains ≈ ÷2, alerte en triangle). Partition automatique (`collectSceneSfxCues`, pack `troiscoups`) : 1 transition douce + 3 à 5 accents par scène (positions 0,16–0,84 de la scène).
> - **Musique et master** : `prestige-piano` allégé (`kickVol 0,045`, charleston coupé, pad sinus ; pads 0,032/0,026, basse 0,11, arpège 0,038) ; chaîne master : `masterBase 0.9` (fondu d'entrée 0,02 s), compresseur (-14 dB, knee 6, ratio 2,5, attaque 12 ms, release 250 ms), loudness `1.55`, limiteur (-4 dB, ratio 20, attaque 1,5 ms, release 100 ms), retour reverb 0,1, fondu de sortie 0,8 s, plafond `finalizeAudioBuffer` 0,88. Le preset maître force `musicSource: 'preset'`, `musicVolume 0.8`, `sfxVolume 0.72`, `sfxPack: 'troiscoups'`, `useAutoSfx: true`.
> - **Script voix off intégré** : 7 répliques pré-remplies dans `audioMix.voiceScripts` du preset `preset-cabinet-hc-master` (clés `builtin:hook|tension|solution|metrics|pillars|team|cta`), `voicePersona: 'garcon-charon'`, `voiceTone: 'grave'`, `voiceStylePrompt` grave/posé, `duckMusicOnVoice: true`, `voiceVolume: 1.2`.
> - **Vérifié le 28/12/2026 (Chrome 159.0.8154.113, Windows, Node 24.20, serveur local)** : `npx tsc --noEmit` 0 erreur ; `npm run build` OK (bundle `assets/index-CAeZS7lx.js`, 2 762 029 o ; CSS 50 260 o). Aperçu production : 36 captures 1280×720 de 1,2 à 44,5 s + capture UI, canvas 1280×720, 0 erreur console ; inspection visuelle : palette encre/or/ivoire, aucun rose, tension lisible (titre à gauche, carte à droite, étoile), lockup blanc & or en finale. WAV exporté par l'UI (`cabinet_hc_audio.wav`, 7 938 044 o) : `ffmpeg volumedetect` moyenne -18,3 dB / crête -2,0 dB, `ebur128` I -15,9 LUFS / LRA 1,3 LU / true peak -2,0 dBFS, aucun échantillon écrêté (max int16 25 897). MP4 1080p 45 s exporté par l'UI (WebCodecs, 66 s, 0 erreur console) : `cabinet_hc_16x9.mp4` 54 015 960 o, SHA-256 `BF25F750…CF3766`, H.264 Main 1920×1080 yuv420p 60 fps, 2 700 images, vidéo 9,41 Mb/s, AAC LC 48 kHz stéréo 192 kb/s, 45,013 s ; audio du MP4 : moyenne -18,3 dB, crête -2,0 dB, I -15,9 LUFS, LRA 1,4 LU, true peak -2,0 dBFS (astats : crête -3,0 dB canal L / -2,0 dB canal R, flat factor 0). 26 images extraites du MP4 et contrôlées (accroche, tension, solution, chiffres, offres, contrats, CTA). Ancien export 26/12 (pour mémoire) : crête 0,0 dB, 36 échantillons à 0 dB, true peak +0,4 dBFS, I -15,9 LUFS, LRA 5,0 LU.
> - **Limites** : la voix off n'est pas encore enregistrée ni synchronisée (script livré, en attente du WAV/MP3 voix seule) ; les mesures audio sont celles des exports locaux, pas d'un contrôle sur un autre navigateur ; le rendu 4K et le format 9:16 n'ont pas été ré-exportés pour cette mise à jour ; le lockup blanc est un PNG bitmap (pas de vectoriel dans le studio).
>
> ---
>
> **Mise à jour 26/12/2026 — Moteur Motion 3D (jalon 1 du plan « vrai moteur motion », 3-4 semaines)**
>
> - **Livré — moteur 3D WebGL (Three.js 0.188)** : nouveau panneau « Moteur 3D » dans la barre d'outils du canvas (`src/components/Motion3DPanel.tsx`), moteur de composition (`src/motion/motion3dEngine.ts`), modèle de keyframes (`src/motion/motion3dModel.ts`), rendu de texte 3D (`src/motion/motion3dText.ts`). La scène est optionnelle (`project.motionScene`) et se superpose au rendu 2D existant en fond transparent, ou s'affiche en plein écran avec couleur de fond ; les 11 templates 2D restent intacts sans scène 3D.
> - **Fonctions** : calques texte 3D, image et vidéo (footage importé, fenêtre début/fin, décalage source, boucle), ordre/visibilité/duplication/suppression/remplacement ; caméra perspective (x/y/z, rotations x/y/z, FOV) avec presets Orbite 360°, Zoom avant, Travelling, Réinitialiser ; keyframes sur 8 propriétés de calque et 7 propriétés de caméra, auto-key dès qu'une propriété est animée (précision 0,01 s), losange ◆ pour ajouter/supprimer une clé au temps courant, 6 easeings par clé (doux, linéaire, ralentit, accélère, expo rapide, palier) ; scène exemple animée en un clic.
> - **Aperçu et export** : canvas WebGL dédié composité par `drawImage` sur le canvas 2D (aperçu et export) ; `StudioCanvasPreview` gère le seek exact en pause et la lecture synchronisée des vidéos ; l'export WebCodecs 60 fps appelle `prepareFrame` (seek exact) avant chaque frame quand la scène contient des vidéos. Les vidéos en pause se mettent à jour à chaque nouvelle frame grâce à `requestVideoFrameCallback`.
> - **Export 1080p / 4K** : sélecteur segmenté dans l'en-tête ; 4K UHD 3840×2160 (16:9), 2160×3840 (9:16), 2160×2160 (1:1) à 45 Mb/s (14 Mb/s en 1080p) ; candidats H.264 High 5.1/5.2 (`avc1.640033`, `avc1.640034`, `avc1.4d0034`), VP9 (`vp09.00.51.08`, `vp09.00.50.08`), puis codecs 1080p et repli MediaRecorder ; préflight WebGL obligatoire avec message explicite si la scène 3D est demandée sans WebGL.
> - **Persistance** : les médias image/vidéo de la scène 3D sont copiés dans IndexedDB (`studio-motion-hc-media` / `blobs`) et référencés en `idb://` dans l'autosave et les projets sauvegardés, puis hydratés en `blob:` au démarrage (même mécanisme que l'audio) ; les calques dont le média est introuvable sont ignorés au rendu avec le libellé « média manquant » et un avis.
> - **Vérifié le 25-26/12/2026 (Chrome 159, Windows, Node 24.20, serveur de production local)** : `npx tsc --noEmit` (0 erreur) ; `npm run build` (bundle JS 2 749,56 ko / 655,13 ko gzip, CSS 50,26 ko, avertissement chunk > 500 ko lié à Three.js). Test navigateur : ouverture du panneau, scène exemple (2 calques texte + 4 clés caméra), import image PNG et vidéo MP4 test → autosave `idb://` + blobs IndexedDB → rechargement → hydratation en `blob:` (aperçu 3D rendu, inspecteur « Média stocké localement (IndexedDB) », aucune erreur console, aucun avis) ; mode opaque (fond `#0b090a`, 22 % de pixels non-fond) ; auto-key sur Position X (clés à 1,00 s = 0 u et 2,60 s = −2 u), ajout/suppression de clé au losange (0,40 s), changement d'easing en linéaire, preset caméra Zoom avant (z 17 → 8,6 sur 45 s) ; seeks 1,0 s / 2,0 s / 2,6 s / 30 s → images composites distinctes (17 %, 23 %, 56 % de pixels modifiés vs 1,0 s) et retour à 1,0 s strictement identique ; console sans erreur après correction du chargement des URL `idb://` non hydratées (CORS).
> - **Export 4K réel vérifié (26/12/2026)** : scène 3D opaque (textes + image + footage vidéo en boucle) avec caméra Zoom avant et keyframes de calque, projet 16:9 passé à 30 s, réglage « 4K », export WebCodecs 60 fps. Support navigateur préalablement contrôlé : `VideoEncoder.isConfigSupported` vrai pour `avc1.640033`, `avc1.640034`, `avc1.4d0034`, `vp09.00.51.08`, `vp09.00.50.08` en 3840×2160@60 (AAC et Opus disponibles). Export terminé sans erreur console ; fichier `djida_store_16x9.mp4` de 111 474 379 octets (≈ 106 Mo) analysé avec `ffprobe` : H.264 High, 3840×2160, yuv420p, 60/1 fps, 1 800 images, durée vidéo 30,000 s, débit vidéo ≈ 29,5 Mb/s ; audio AAC LC 48 kHz stéréo 192 kb/s (durée 30,016 s). Images extraites à 1 s et 25 s : le plan 3D, le zoom caméra et le seek exact de la vidéo en boucle (timecode source 00:00:01.000 aux deux temps) sont bien présents dans le MP4. Durée d'export : plusieurs minutes sur la machine de test (≈ 4 min, soit ~0,13× temps réel) ; fichier de test supprimé après vérification.
> - **Limites restantes** : easeings par courbes prédéfinies uniquement (pas de Bézier libres ni de détection des chevauchements de clés) ; pas d'import de modèles 3D (GLB/FBX), pas d'extrusion de texte ni lumières/ombres/matériaux PBR/profondeur de champ ; textes = plans texturés ; les fenêtres début/fin se règlent dans l'inspecteur, pas encore de blocs de calques 3D sur la timeline globale ; pas de mode « caméra libre » à la souris ; le rendu 4K dépend du support WebCodecs du navigateur (à défaut, repli MediaRecorder en temps réel sur le canvas de sortie, résolution/codec selon le navigateur) et les exports avec vidéos 3D sont lents (seek exact frame par frame) ; Three.js ajoute ~0,7 Mo brut au bundle unique ; blobs orphelins IndexedDB toujours non purgés.
> - **Reste du plan 3-4 semaines** : éditeur de courbes de Bézier et graphe de keyframes, blocs de calques 3D dans la timeline, modèles 3D importés + lumières/ombres/extrusion, caméra libre interactive et multi-caméras, scènes 3D prêtes à l'emploi supplémentaires, chargement paresseux du moteur 3D (code splitting), accélération/optimisation des exports 3D (workers, cache de frames, seek vidéo plus rapide) et tests automatisés.
>
> ---
>
> **Mise à jour 25/12/2026 — persistance des pistes audio (IndexedDB)**
>
> - **P0-4 (suite)** : les pistes audio locales (musique importée, voix off générée/micro/importée, clips voix, SFX importés) ne sont plus perdues au rechargement. Lors de l'autosave et de l'enregistrement d'un projet, chaque URL `blob:` est copiée dans IndexedDB (base `studio-motion-hc-media`, store `blobs`) et remplacée dans `localStorage` par une référence stable `idb://<clé>` (`src/utils/mediaStore.ts`). Au démarrage et au chargement d'un projet sauvegardé, les références sont résolues en nouvelles URLs `blob:` (cache de session) ; les médias introuvables sont retirés avec un avis explicite.
> - **Compatibilité** : les anciennes données contenant des URLs `blob:` mortes sont nettoyées au démarrage (avis affiché) ; si IndexedDB est indisponible ou plein, un avis prévient que les pistes ne seront pas conservées après rechargement et `lostBlobMedia` est positionné.
> - **Limites restantes** : les blobs orphelins (médias remplacés ou projets supprimés) ne sont pas purgés automatiquement d'IndexedDB ; le stockage reste propre au navigateur et à l'origine (pas de synchronisation entre appareils).
> - **Vérifié** : `tsc --noEmit`, `npm run build`, test navigateur local (import musique → autosave `idb://` + blob IndexedDB → rechargement → état React hydraté en `blob:` ; import clip voix ; sauvegarde projet puis relecture ; scénario média manquant → avis affiché et piste retirée ; ancien format `blob:` mort → nettoyé).
>
> ---
>
> **Mise à jour 24/12/2026 — état des P0 après déploiement**
>
> - **P0-1 (installation)** : corrigé — `esbuild` aligné sur `^0.28` (Vite 8), `npm install` standard passe, paquet renommé `studio-motion-hc`.
> - **P0-2 (60 fps)** : le code actuel exporte en 60 fps (`studioExporter.ts` : `fps = 60`, superéchantillonnage 1,5×) ; le constat « 30 fps » ci-dessous est antérieur à la mise à jour du moteur d'export.
> - **P0-3 (ZIP VS Code)** : corrigé — le ZIP inclut désormais `server.ts`, `vite.config.ts`, `render.yaml`, `.env.example`, les 49 assets utiles de `public/`, le fichier `src/utils/projectExporter.ts` (exclu auparavant par Vite car module courant) et les dépendances complètes (Express, Gemini, dotenv…). Vérifié par extraction, `npm install`, `tsc` et `vite build` sans erreur.
> - **P0-4 (persistance)** : autosave du projet en cours (clé `studio_motion_hc_autosave_v1`, délai 500 ms, restaurée au rechargement), erreurs de quota visibles dans l'interface, avertissement `beforeunload` si l'autosave échoue ou pendant un export. Les URLs `blob:` mortes sont retirées à la persistance avec un avis explicite (depuis le 25/12, les blobs audio vivants sont persistés en IndexedDB — voir mise à jour ci-dessus).
> - **Déploiement** : dépôt GitHub `hadykonare607-commits/studio-motion-hc`, service Render `https://studio-motion-hc.onrender.com`.

---

## 1. Résumé exécutif

HC Motion X est une application web de création de vidéos motion design « clé en main » pour des clients : 11 moteurs visuels, 11 presets prêts à l'emploi, édition directe sur le canvas, timeline, voix off (TTS Gemini, micro ou import), musique et SFX synthétisés, exports MP4 / WAV / ZIP.

**Verdict global : l'application fonctionne et impressionne sur le plan visuel et fonctionnel.** Le socle est solide : TypeScript compile sans erreur, le build de production passe, le serveur tourne en dev comme en prod, l'UI est riche et sans erreur console.

En revanche, **le projet n'est pas encore « prêt production »** pour un usage client autonome. Quatre écarts importants ont été confirmés :

| # | Constat | Gravité |
|---|---------|---------|
| 1 | `npm install` échoue sans `--legacy-peer-deps` (conflit esbuild / Vite 8) | **P0** |
| 2 | L'application promet « 60 fps » partout, mais l'export MP4 est codé à **30 fps** | **P0** |
| 3 | Le ZIP « Studio VS Code » est incomplet : pas de `server.ts`, pas d'assets `public/`, pas les dépendances Express/Gemini | **P0** |
| 4 | Persistance très limitée : seuls les projets sauvegardés (max 15) survivent au refresh, le travail en cours est perdu, les erreurs de quota sont avalées | **P0** |

S'y ajoutent des sujets P1 : performances (re-render React à 60 Hz de composants de 1 500–1 650 lignes), absence d'undo/redo et d'alerte de fermeture, TTS découpé par heuristique, serveur sans authentification ni rate-limit, 130,8 Mo d'assets morts.

**Recommandation :** utilisable dès maintenant en démonstration interne / production de contenus assistée. Avant toute mise en production ou diffusion large, traiter les P0 (30 min à 1 j chacun) puis les P1 de fiabilité et de sécurité.

---

## 2. Identité et périmètre du projet

| Élément | Valeur |
|---|---|
| Nom produit | **HC Motion X — Générateur de Vidéos Clients Instantané** (ex-« Studio Motion HC ») |
| Origine | Application générée via Google AI Studio (`metadata.json`, app `87beda4f-97f2-420e-8857-704db65f7fe4`) |
| Dossier | `HC creative house/cabinet-hc-—-présentation-motion-design` |
| Dépôt Git | **aucun** (`.git` absent) |
| Licence / auteur | non renseignés |
| README | générique AI Studio, sans valeur opérationnelle |

### Stack technique

| Couche | Technologie | Version installée |
|---|---|---|
| UI | React / React DOM | 19.3.1 |
| Build | Vite + `@vitejs/plugin-react` | 8.4.2 / 6.3.1 |
| Langage | TypeScript | 7.0.2 |
| Styles | Tailwind CSS + plugin Vite | 4.3.5 |
| Serveur | Express (via `tsx server.ts`) | 4.22.3 |
| TTS | `@google/genai` (Gemini) | 2.32.0 |
| Export vidéo | WebCodecs + `mp4-muxer` | 5.2.2 |
| Archive | `jszip` | 3.10.2 |
| Animation | `motion` | 12.43.0 |
| Icônes | `lucide-react` | 0.546.0 |

### Volumétrie

- **36 fichiers source** : 24 `.ts`, 11 `.tsx`, 1 `.css`.
- **28 663 lignes** de TypeScript/TSX/CSS.
- 9 composants UI, 16 fichiers dans `src/motion`.
- `public/` : **52 fichiers, 133,6 Mo** (dont 130,8 Mo non référencés).
- `src/assets/images` : 6 images, ~3,2 Mo.
- `node_modules` : 161 dossiers, **194,9 Mo**, 198 paquets.
- `dist/` (build) : 61 fichiers, **138,5 Mo** ; JS 1,94 Mo (449,7 ko gzip), CSS 49,6 ko.

---

## 3. Lancement et vérifications effectuées

### 3.1 Installation

```bash
npm install                 # ❌ échoue : conflit de peer dependency esbuild
npm install --legacy-peer-deps   # ✅ OK, 198 paquets
```

**Cause :** `vite@8.4.2` exige `esbuild ^0.27 || ^0.28`, le projet épingle `esbuild ^0.25.0` en devDependency. Le lockfile (`bun.lock` + `package-lock.json`) ne corrige pas le problème.

**Environnement de test :** Windows, **Node 24.20.0**, **npm 11.19.0**.

### 3.2 Développement

```bash
npm run dev        # tsx server.ts → http://localhost:3000
```

- `GET /api/health` → `{"ok":true,"voiceReady":false}` ✅
- `GET /` → **HTTP 200** ✅
- Console navigateur : **0 erreur** ✅
- UI complète affichée (captures vérifiées) : header, éditeur gauche, canvas WYSIWYG, timeline.
- `voiceReady:false` est normal : aucune clé `GEMINI_API_KEY` n'est configurée (`.env` absent, seul `.env.example` existe).

### 3.3 Build et production

```bash
npm run build      # ✅ 1 738 modules, 5,2 s
NODE_ENV=production PORT=3001 node server.ts   # ✅
```

- `GET /api/health` sur 3001 → `{"ok":true,"voiceReady":false}` ✅
- `GET /` sur 3001 → **HTTP 200** ✅
- `npx tsc --noEmit` → **0 erreur** ✅
- Avertissements de build : chunk JS > 500 ko (1,94 Mo), `__dirname` non défini dans `vite.config.ts`, `mp4-muxer` déprécié.

### 3.4 Vérification fonctionnelle de l'UI

- 6 espaces de travail principaux accessibles et fonctionnels : Djida Boutique, Djida Store, Renaître, Cabinet HC, Agence Showcase, Troiscoups.
- 5 moteurs supplémentaires dans « Autres moteurs visuels » : Kinetic SaaS, Editorial Prestige, Brutalist Impact, Data Story, Portrait Spotlight.
- Édition canvas, timeline, onglets Audio / Voix & Micro, modales Code modèle et Bibliothèque de scènes : rendus corrects.
- Tentative de génération de voix : message d'erreur explicite invitant à configurer `GEMINI_API_KEY` (comportement attendu, pas un crash).
- Export MP4 : l'overlay de progression « Encodage MP4 » s'affiche, l'annulation fonctionne ; un export complet a ensuite été validé (détail au § 5.4).

### 3.5 Assets

- 43 URLs `/assets/...` référencées dans le code → **0 manquante**.
- 25 fichiers SFX présents dans `public/assets/sfx`.
- 9 fichiers `public/` non référencés, dont 5 vidéos et 3 PDF : **130,8 Mo de poids mort** (voir § 9).

### 3.6 Matrice de vérification

| Test | Résultat |
|---|---|
| `npm install` standard | ❌ conflit peer esbuild/Vite |
| `npm install --legacy-peer-deps` | ✅ 198 paquets |
| `npm run dev` + `/api/health` | ✅ `{"ok":true,"voiceReady":false}` |
| `GET /` en dev | ✅ HTTP 200, 0 erreur console |
| `npx tsc --noEmit` | ✅ 0 erreur |
| `npm run build` | ✅ 1 738 modules, 5,2 s |
| Serveur production (`node server.ts`) | ✅ HTTP 200, health OK |
| Assets `/assets/...` | ✅ 43/43 présents |
| `POST /api/voice/generate` sans clé | ✅ erreur JSON claire (HTTP 500, à passer en 503) |
| Export MP4 complet | ✅ 45,013 s, H.264 1280×720 **30 fps**, AAC 48 kHz, 30,07 Mo, 0 erreur |
| Export ZIP « Studio VS Code » | ⚠️ 65 entrées, 3,2 Mo, **0 `server.ts`, 0 `public/`** (voir § 5.4) |
| Persistance localStorage | ⚠️ aucune sauvegarde automatique constatée |


---

## 4. Architecture

```
cabinet-hc-—-présentation-motion-design/
├── server.ts                 # Express + middleware Vite + /api/health + /api/voice/generate
├── index.html
├── vite.config.ts            # alias @/, Tailwind, React
├── tsconfig.json             # strict ABSENT
├── metadata.json             # description AI Studio
├── .env.example              # GEMINI_API_KEY
├── public/                   # 52 fichiers, 133,6 Mo (assets, SFX, images, vidéos, PDF)
└── src/
    ├── main.tsx
    ├── App.tsx               # orchestrateur : état global, boucle 60 fps, exports, persistance
    ├── index.css
    ├── types/studio.ts       # modèle de données complet
    ├── data/presets.ts       # 11 styles, 11 presets, computeTimeline, dimensions, brief
    ├── motion/
    │   ├── renderStudioFrame.ts        # routeur des 11 styles + overlays + effets
    │   ├── canvasPrimitives.ts         # primitives de dessin, transforms, sous-titres
    │   ├── easing.ts
    │   ├── renderDjidaBoutiqueMaster.ts
    │   ├── renderDjidaStoreMaster.ts
    │   ├── renderRenaitreMaster.ts
    │   ├── renderCabinetHcMaster.ts
    │   ├── renderAgenceShowcase.ts
    │   ├── renderTroiscoupsTemplate.ts
    │   ├── renderOverlaysAndEffects.ts
    │   ├── templates/                  # 5 moteurs supplémentaires
    │   └── studioExporter.ts           # WebCodecs → MP4, fallback MediaRecorder
    ├── audio/
    │   ├── soundEngine.ts              # musiques synthétisées, SFX, mix, ducking, WAV
    │   └── narrationScripts.ts         # TTS Gemini, découpage, cache
    ├── components/
    │   ├── StudioSidebar.tsx           # 1 640 lignes — éditeur gauche 5 onglets
    │   ├── CanvasDirectEditor.tsx      # 1 655 lignes — canvas WYSIWYG, drag/resize, calques
    │   ├── BottomTimelineDock.tsx      # 1 551 lignes — timeline, pistes, micro, voix
    │   ├── StudioCanvasPreview.tsx
    │   ├── CanvaLayersPanel.tsx
    │   ├── ScenesTabPanel.tsx
    │   ├── EffectsTabPanel.tsx
    │   ├── SceneLibraryModal.tsx
    │   └── TemplateCodeModal.tsx
    └── utils/
        ├── projectExporter.ts          # ZIP « Studio VS Code »
        └── templateCodeExtractor.ts    # extraction du code d'un modèle
```

### Flux de données

1. `project` (état React dans `App.tsx`) contient toute la vidéo : marque, couleurs, scènes, poids, overlays, effets, audio, voix.
2. `computeTimeline(project)` → `slots[]` + `totalDuration`.
3. À chaque frame, `renderStudioFrame(ctx, w, h, time, project, slots, assets, showSubtitles)` dessine le canvas.
4. `soundEngine.syncTime(prev, current, isPlaying, slots)` synchronise musique, SFX et voix.
5. Les exports réutilisent **le même renderer** : rendu déterministe image par image pour le MP4, rendu offline pour le WAV.

**Point fort :** un seul moteur de rendu pour la preview et les exports → cohérence WYSIWYG.

---

## 5. Cartographie fonctionnelle

### 5.1 Moteurs visuels et presets

- **11 styles** : `djida-boutique`, `djida-store`, `renaitre-association`, `cabinet-hc`, `agence-showcase`, `troiscoups-ui`, `kinetic-saas`, `editorial-prestige`, `brutalist-impact`, `data-story`, `portrait-spotlight`.
- **11 presets clients** avec textes, couleurs, typographies, durées et visuels propres.
- **3 formats** : 16:9 (1280×720), 9:16 (720×1280), 1:1 (1080×1080).
- **Durée par défaut** : 45 s, ajustable par scène (poids 0,3 à 4,5, durée bornée à 65 % du total).
- **Brief automatique** : `applyBriefTextToProject()` — ligne 1 = société, ligne 2 = secteur, ligne 3 = slogan, extraction e-mail / téléphone / URL / statistiques, détection de la ligne « problème ».

### 5.2 Édition

- Édition directe sur le canvas : déplacement, redimensionnement, guides d'alignement.
- Calques : texte, badge, image, fond, rectangle, cercle, flèche, étoile.
- Copier/coller de calques, panneau Calques, bibliothèque de scènes, templates de scènes.
- Overlays et hotspots par scène, effets par scène (transition, particules, light leak, glitch, confettis, vignette, cadre).
- Timeline : zoom, sélection de scène, ajustement de durée à la poignée ou par boutons ±0,5 s, piste voix (drag, micro, import), SFX.
- Raccourcis clavier (Entrée/Échap pour valider une édition, suppression, etc.).

### 5.3 Audio

- **7 ambiances musicales synthétisées** en Web Audio (aucun fichier musique nécessaire).
- **25 SFX** MP3 classés (transitions, révélations, impacts, UI…).
- Bus musique / SFX / voix, **ducking** de la musique sous la voix.
- **Voix off** :
  - TTS Gemini via `/api/voice/generate` (une seule requête pour tous les segments, puis découpage par silences) ;
  - enregistrement micro ;
  - import de fichier audio ;
  - cache mémoire des clips (blob URLs).
- **Exports audio** : mix complet WAV et voix seule WAV, rendus offline.

### 5.4 Exports

| Export | Implémentation | État |
|---|---|---|
| **MP4** | WebCodecs `VideoEncoder` (H.264, fallback VP9) + `AudioEncoder` (AAC 192 kb/s, fallback Opus) + `mp4-muxer`, 6,5 Mb/s | ✅ chemin principal, **30 fps** |
| **MP4 (fallback)** | `MediaRecorder` + `canvas.captureStream(30)`, temps réel | ✅ mais lent (45 s d'attente) |
| **WAV mix** | `OfflineAudioContext`, musique + SFX + voix | ✅ |
| **WAV voix** | rendu offline de la piste voix seule | ✅ |
| **ZIP « Studio VS Code »** | `jszip` + tout `src/` + images `src` + fichiers racine | ⚠️ **incomplet** (serveur/assets/deps manquants) |
| **Code modèle** | `templateCodeExtractor` + modale + téléchargement `.ts` | ✅ |

#### Test réel d'export MP4 (13/12/2026)

Preset **Data Story & KPI (KORAPAY)**, 16:9, 45 s, avec audio :

- Fichier produit : `korapay_16x9.mp4` — **30 073 196 octets** (≈ 28,7 Mo).
- **H.264, 1280×720, 30 fps** (confirme le 30 fps effectif), **AAC 48 kHz stéréo**.
- Durée : **45,013 s** ; débit moyen : **5,34 Mb/s**.
- **0 erreur console** pendant l'export.
- Durée d'export : **plusieurs minutes** sur la machine d'audit (rendu canvas + encodage), sans estimation de temps dans l'UI. Le fallback MediaRecorder serait encore plus lent (temps réel strict).

**Conclusion du test :** l'export MP4 + audio fonctionne de bout en bout et produit un fichier conforme. Seule la promesse « 60 fps » est démentie par le fichier lui-même.

#### Test réel du ZIP « Studio VS Code » (13/12/2026)

- Archive produite : `studio-motion-hc-vscode (1).zip` — **3 370 096 octets** (≈ 3,2 Mo), **65 entrées**.
- Contenu : tout `src/` (51 entrées, dont `App.tsx`, composants, moteurs, audio, 6 images), `index.html`, `tsconfig.json`, `metadata.json`, `.env.example`, `.gitignore`, `package.json`/`vite.config.ts` réécrits, scripts de démarrage, README.
- **Absents : `server.ts`, tout `public/` (0 entrée), les 25 SFX, les dépendances `express`, `@google/genai`, `dotenv`, `tsx`.**
- Le `package.json` exporté ne liste que `jszip`, `lucide-react`, `mp4-muxer`, `react`, `react-dom` + outillage Vite/Tailwind/TS.
- Conséquence : `npm run dev` lance uniquement Vite → **pas de route `/api/voice/generate`**, **SFX en 404**. L'UI se compile, mais le studio est amputé de la voix IA et des effets sonores.
- Fichiers de test conservés dans `Téléchargements` pour inspection : `korapay_16x9.mp4` et `studio-motion-hc-vscode (1).zip`.

### 5.5 Persistance

- Clé localStorage : `studio_motion_hc_saved_v1`.
- **Seuls les projets sauvegardés** sont persistés (`savedProjects`), limités à **15**.
- Les workspaces par style et le projet courant ne sont **pas** sauvegardés : un refresh perd le travail non enregistré.
- Les erreurs de quota (`localStorage.setItem`) sont **avalées silencieusement**.
- Les audio importés / micro / TTS sont des **blob URLs** non persistables : un projet sauvegardé puis rechargé peut pointer vers des URLs mortes (voix et musique importée silencieusement absentes) ; les images en data URLs peuvent dépasser le quota.
- Pas d'`beforeunload`, pas d'autosave, pas d'undo/redo.

---

## 6. Qualité du code

### Points forts

- Architecture claire : `types` / `data` / `motion` / `audio` / `components` / `utils`.
- Moteur de rendu unique et déterministe, réutilisé par la preview et les exports.
- TypeScript compile sans erreur, aucun `any` massif repéré dans les fichiers structurants.
- UI en français, cohérente, très riche fonctionnellement.
- Aucune erreur console au chargement.
- Gestion correcte des erreurs d'export (AbortController, fallback, messages UI).
- Clé Gemini exclusivement côté serveur (pas dans le bundle client).

### Points faibles

- **Composants géants** : `StudioSidebar` 1 640 lignes, `CanvasDirectEditor` 1 655, `BottomTimelineDock` 1 551. Difficile à maintenir et à tester.
- **Aucun `React.memo`** : `setTime` à chaque frame re-rend toute l'arborescence à 60 Hz (seuls quelques `useMemo` locaux amortissent le coût).
- **Duplication** : `hexLuminance`, `roundRectPath`, `drawKineticWords`, `getMockupImg` réimplémentés dans plusieurs renderers.
- **Pas de tests**, pas de config ESLint/Prettier réelle (`npm run lint` = `tsc --noEmit`).
- `tsconfig.json` sans `strict`.
- `README.md` générique, `package.json` nommé `react-example`.
- `npm run clean` = `rm -rf dist server.js` (ne fonctionne pas sous Windows `cmd`, et `server.js` n'existe pas).
- `mp4-muxer` déprécié (remplacé par Mediabunny).
- Bundle monolithique de 1,94 Mo, aucun code splitting, modales non lazy-loadées.
- `key={idx}` sur des listes éditables (risque de bugs de reconciliation).
- Accessibilité : modales sans piège de focus ni fermeture Échap généralisée, nombreux boutons icône sans `aria-label`.

---

## 7. Bugs et risques priorisés

### P0 — bloquants / promesses non tenues

| # | Problème | Preuve | Impact | Correctif |
|---|---|---|---|---|
| P0-1 | Installation standard cassée | `npm install` → conflit `esbuild@^0.25.0` vs Vite 8 (`^0.27 || ^0.28`) | Un nouveau dev ne peut pas installer sans connaître l'astuce | Passer `esbuild` en `^0.28`, ou `overrides` npm, ou aligner Vite ; documenter |
| P0-2 | Promesse 60 fps non tenue | `studioExporter.ts:119` `const fps = 30` ; MP4 produit mesuré à **30/1 fps** (ffprobe) ; « 60fps » dans `metadata.json`, `App.tsx:133/605`, `projectExporter.ts:128` | Déception client, qualité perçue inférieure | Soit exporter réellement en 60 fps (vérifier le budget CPU), soit corriger tous les libellés |
| P0-3 | ZIP « Studio VS Code » incomplet | `projectExporter.ts:3-23` : glob sans `server.ts` ni `public/` ; `EXPORTED_PACKAGE_JSON` sans Express/Gemini/dotenv | L'utilisateur croit récupérer le studio complet, il obtient une UI sans TTS ni SFX | Inclure serveur, assets utiles et dépendances ; ou renommer « Export modèle seul » |
| P0-4 | Persistance insuffisante | `App.tsx:257-284` : seuls `savedProjects` (max 15), quota ignoré ; les projets sauvegardés peuvent conserver des `blob:` URLs mortes après reload (voix, musique importée) | Perte de travail au refresh, projets volumineux non sauvegardés, audio cassé au rechargement | Autosave IndexedDB (projet + blobs), alerte `beforeunload`, remonter les erreurs de quota |

### P1 — fiabilité, performance, sécurité

| # | Problème | Détail | Correctif |
|---|---|---|---|
| P1-1 | Re-render 60 Hz | `setTime` à chaque frame → `StudioSidebar`, `BottomTimelineDock`, `CanvasDirectEditor` re-rendus | Isoler le temps dans un store/ref, `React.memo`, découper les composants |
| P1-2 | Pas d'undo/redo | Aucun historique | Stack de patches ou Immer |
| P1-3 | Pas d'alerte de fermeture | Aucun `beforeunload` | Ajouter si modifications non sauvegardées |
| P1-4 | TTS fragile | Une seule requête Gemini + découpage par silences (seuil 320 ms) ; si le split échoue, **tout l'audio est placé sur le premier clip** ; en cas de succès, le curseur séquentiel peut décaler les clips au-delà de leur scène ; l'ajustement des durées de scènes reste manuel | Requêtes par segment, ou fallback explicite + avertissement ; recaler/étendre les scènes automatiquement |
| P1-5 | Export lent et dépendant du premier plan | WebCodecs : plusieurs minutes constatées pour 45 s ; les `setTimeout(0)` de la boucle sont throttlés quand l'onglet est en arrière-plan ; fallback MediaRecorder en temps réel | Afficher une estimation, conseiller l'onglet actif, ou déporter l'encodage dans un Worker |
| P1-6 | Serveur exposé | `app.listen(PORT, '0.0.0.0')`, aucune auth, aucun rate-limit sur `/api/voice/generate` | Bind `127.0.0.1` par défaut, token, rate-limit, validation de taille |
| P1-7 | Assets morts | 130,8 Mo non référencés dans `public/` (5 vidéos, 3 PDF) | Supprimer ou déplacer hors build |
| P1-8 | Accessibilité | Modales sans focus trap, `aria` rares | Focus trap, `role="dialog"`, Échap, labels |
| P1-9 | Erreurs silencieuses | `catch {}` sur localStorage et sur le chargement d'images | Logger et afficher un toast |

### P2 — dette technique / finition

- README générique et `package.json` `react-example`.
- `strict` TypeScript absent.
- Pas de tests ni de lint réel.
- Duplication de helpers dans les renderers.
- `key={idx}` sur listes éditables.
- `mp4-muxer` déprécié.
- Bundle 1,94 Mo sans code splitting.
- Warning `__dirname` dans `vite.config.ts`.
- `npm run clean` non portable Windows.
- `npm start` = `node server.ts` exige le support TypeScript natif de Node (par défaut à partir de Node 23.6 ; expérimental en 22.6) ; le README et le `.bat` exporté annoncent Node 18+, ce qui échouera sur Node 18/20.
- Cache TTS en mémoire non borné (`clipCache`) : croissance mémoire sur sessions longues.
- Absence de dépôt Git et de `.env` (bon pour le secret, mais `.env.example` à compléter).
- `voiceReady:false` sans message d'onboarding clair au premier lancement.

---

## 8. Sécurité

### Ce qui est bien fait

- La clé `GEMINI_API_KEY` reste côté serveur (`server.ts`), jamais exposée au client.
- `.env` absent du dépôt, `.env.example` fourni.
- Pas de secret en dur dans le code.
- Les erreurs TTS sont remontées à l'UI sans fuite de stack.

### Points de vigilance

| Risque | Détail | Recommandation |
|---|---|---|
| Exposition réseau | `0.0.0.0` → accessible depuis le LAN | Bind `127.0.0.1` par défaut, opt-in explicite |
| Abus TTS | Aucune auth ni rate-limit sur `/api/voice/generate` | Token de session, quota par IP, limite de caractères |
| Payload | Limite JSON 2 Mo, pas de validation stricte du schéma | Validation (zod), taille de texte max, liste blanche de voix |
| Coût | Chaque appel Gemini est facturé | Compteur, cache, mode démo sans clé |
| En-têtes | Pas de CSP / Helmet | Ajouter Helmet en production |
| Upload | Images en data URLs, pas de validation MIME/taille | Vérifier type et dimensions |
| Dépendances | `mp4-muxer` déprécié | Migrer vers Mediabunny |

---

## 9. Performance et poids

| Métrique | Valeur constatée | Commentaire |
|---|---|---|
| Boucle de preview | `requestAnimationFrame`, `setTime` à chaque frame | Re-render React complet à 60 Hz |
| Composants re-rendus | 3 composants de 1 500+ lignes | Goulot principal |
| Bundle JS | 1,94 Mo (449,7 ko gzip) | Avertissement Vite > 500 ko |
| CSS | 49,6 ko (9 ko gzip) | Correct |
| `dist/` | 138,5 Mo | Dominé par `public/` copié tel quel |
| `public/` | 133,6 Mo, dont 130,8 Mo inutilisés | 98 % de poids mort |
| `node_modules` | 194,9 Mo | Normal pour la stack |
| Build | 5,2 s | Rapide |
| Export MP4 | 30 fps, 6,5 Mb/s, AAC 192 kb/s | ~30–36 Mo pour 45 s en 720p selon le débit réel |
| Fallback export | Temps réel | 45 s d'attente pour 45 s de vidéo |

**Leviers immédiats :** supprimer les 9 fichiers non référencés, découper les modales en `lazy()`, mémoïser les composants, sortir `time` du state global ou ne re-rendre que le canvas.

---

## 10. Plan d'action priorisé

| Priorité | Action | Effort | Impact |
|---|---|---|---|
| 1 | Corriger le conflit `esbuild`/Vite (`overrides` ou upgrade) | 15 min | Installation reproductible |
| 2 | Aligner la promesse fps : export 60 fps **ou** communication 30 fps | 30 min – 2 h | Honnêteté produit |
| 3 | Compléter le ZIP VS Code (serveur + assets + deps) ou le renommer | 2 – 4 h | Export utilisable |
| 4 | Autosave IndexedDB + `beforeunload` + erreurs de quota visibles | 0,5 – 1 j | Fiabilité perçue |
| 5 | `React.memo` + isolation du temps + découpage des gros composants | 1 – 2 j | Fluidité |
| 6 | Sécuriser le serveur (bind local, token, rate-limit, validation) | 0,5 j | Sécurité |
| 7 | TTS par segment ou fallback explicite | 0,5 – 1 j | Qualité voix |
| 8 | Nettoyer `public/` (130,8 Mo) et activer le code splitting | 1 h | Poids / chargement |
| 9 | Undo/redo, tests, ESLint/Prettier, `strict` | 2 – 3 j | Maintenabilité |
| 10 | Accessibilité des modales et boutons icône | 0,5 j | Conformité |

---

## 11. Conclusion

**HC Motion X est un produit ambitieux et déjà très abouti.** La promesse — produire une vidéo client complète, éditée directement sur l'image, avec voix, musique et export MP4 — est tenue dans les faits. Le code est propre, typé, cohérent, et l'expérience utilisateur est largement supérieure à celle d'un prototype.

Les réserves sont moins fonctionnelles que « productisation » : installation fragile, fps surestimé, export de code incomplet, persistance légère, performance React perfectible et serveur à durcir. Ce sont des chantiers bien identifiés, pour la plupart de quelques heures à deux jours.

**En l'état :** excellent outil interne / vitrine de savoir-faire, prêt pour des démonstrations et de la production assistée.
**Pour une mise en production autonome :** traiter les P0 puis les P1 sécurité/fiabilité, et communiquer honnêtement sur les capacités réelles (30 fps, export modèle, clé Gemini requise).

---

## Annexe A — Commandes utiles

```bash
# Installation (contournement obligatoire aujourd'hui)
npm install --legacy-peer-deps

# Développement
npm run dev            # http://localhost:3000

# Vérification types
npx tsc --noEmit

# Build + production
npm run build
NODE_ENV=production PORT=3001 node server.ts

# Windows PowerShell
$env:NODE_ENV='production'; $env:PORT='3001'; node server.ts

# Santé
curl http://localhost:3000/api/health
```

## Annexe B — Configuration voix

```bash
# .env à la racine
GEMINI_API_KEY=votre_cle
```

Sans clé, l'application reste pleinement utilisable (édition, musique, SFX, export), seule la synthèse vocale IA est désactivée ; micro et import restent disponibles.

## Annexe C — Fichiers clés

| Fichier | Rôle |
|---|---|
| `src/App.tsx` | État global, boucle, workspaces, sauvegarde, exports |
| `src/data/presets.ts` | 11 styles, 11 presets, timeline, formats, brief |
| `src/motion/renderStudioFrame.ts` | Routeur de rendu des 11 moteurs |
| `src/motion/studioExporter.ts` | Export MP4 WebCodecs + fallback |
| `src/audio/soundEngine.ts` | Musique synthétisée, SFX, mix, ducking, WAV |
| `src/audio/narrationScripts.ts` | TTS Gemini, découpage, cache |
| `src/utils/projectExporter.ts` | ZIP « Studio VS Code » |
| `server.ts` | Express, Vite middleware, API santé et voix |

---

*Rapport établi après exécution réelle de l'application, build de production et revue de code. Les mesures de taille et de temps sont celles de la machine d'audit.*
