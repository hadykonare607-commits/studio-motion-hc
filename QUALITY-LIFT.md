# Quality Lift — Troiscoups & Cabinet HC

Montée en qualité de deux templates, sans changer leur concept ni les autres styles :

- **Troiscoups Motion UI** (`troiscoups-ui`), première passe ;
- **Cabinet HC** (`cabinet-hc`), deuxième passe sur le même contrat de rendu, avec la nouvelle identité **HD Creative House** (noir `#0b090a`, blanc `#f7f4f5`, rose signature `#f090bc`, rose poudré `#fbc7df`).

## Objectif

Passer d'un rendu « template motion basique » à un rendu de démonstration comparable aux références fournies :

- image plus nette et plus contrastée ;
- transitions scéniques entre les 7 scènes ;
- typographie XXL complète, sans troncature ;
- profondeur, grain, vignette et étalonnage cinéma ;
- sous-titres lisibles mais discrets ;
- sound design avec de vrais échantillons, calé sur le montage.

## Troiscoups — première passe

### 1. Export 1080p60

| Avant | Après |
|---|---|
| 1280 × 720 | 1920 × 1080 (supersampling 1,5×) |
| 30 fps | 60 fps |
| 6,5 Mb/s | 14,4 Mb/s (Troiscoups) · 8,5 Mb/s (Cabinet HC) |
| H.264 + AAC | H.264 + AAC 48 kHz |

Les templates restent dessinés en coordonnées logiques 1280 × 720. L'export applique une transformation 1,5× sur le canvas, ce qui conserve la mise en page tout en multipliant le nombre de pixels utiles.

### 2. Transitions scéniques

Nouveau module : `src/motion/troiscoupsCinematic.ts`.

| Entrée de scène | Transition |
|---|---|
| Tension | Whip pan gauche + flou de mouvement + liseré |
| Solution | Zoom-flash |
| Chiffres | Wipe vertical avec traînée |
| Piliers | Push vertical |
| Équipe | Zoom-flash |
| CTA | Révélation iris |

La scène précédente est rendue à sa dernière image dans un canvas hors écran, puis composée avec la scène entrante. Le rendu reste déterministe à l'export.

### 3. Direction artistique

- Fonds cinéma générés : bleu profond, halos, grille, verre, faisceaux lumineux.
- Typographie recalculée par `fitTextBlock` : le texte n'est plus coupé en fin de bloc.
- Accroche sur 4 lignes, dernière ligne colorée.
- Photo cards avec étalonnage froid et cadre premium.
- Watermarks de scène alignés sur la timeline réelle (01 → 07).
- Composition solution resserrée pour que les 4 réglages tiennent au-dessus des captions.

### 4. Sous-titres

Remplacement de la pilule noire par un caption :

- 2 lignes maximum, taille adaptative ;
- texte blanc, ombre douce ;
- scrim dégradé bas de cadre ;
- pas de collision avec les blocs de contenu ;
- captions masquées pendant les 0,52 s de transition, puis affichées avec la scène.

### 5. Sound design

- Le pack `troiscoups` utilise désormais les **vrais MP3** de `public/assets/sfx` (whoosh, impact, riser, pop, clic, type, chime).
- Layering discret avec les synthés Troiscoups pour garder du sub.
- Reverb de scène, compresseur de colle puis limiteur de mastering dans le rendu audio offline.
- Étage de loudness après le compresseur : le bus passe de ≈ −22 LUFS à **−16 LUFS**, crête ≈ 0 dBFS sans écrêtage.
- Cues automatiques recalés sur les entrées de scène (whoosh/impact) et les sous-événements.

### 6. Master livré

| Mesure | Valeur |
|---|---|
| Fichier | `exports/troiscoups_16x9.mp4` (+ copie `public/demo/troiscoups-1080p60.mp4`) |
| Image | 1920 × 1080 · 60 fps · H.264 · 14,4 Mb/s |
| Durée | 45,01 s |
| Audio | AAC 48 kHz stéréo · 192 kb/s · −16 LUFS · crête 0 dBFS |
| Poids | 81 Mo |
| Décodage | Vérifié intégralement (`ffmpeg -f null`), aucune erreur |

## Cabinet HC — deuxième passe

Même méthode, appliquée au template **Cabinet HC** (`cabinet-hc`). Le concept « data & influence », l'écriture et les 7 scènes sont conservés ; le lift porte sur le fond, les transitions, la typographie, les captions et le finish, avec une refonte complète de l'identité vers **HD Creative House** (noir, blanc & rose signature) dans le film comme dans le studio.

### 1. Direction artistique et identité

- Le logo fourni **HD Creative House** (monogramme `HD`, points roses, signature et wordmark) est décliné en PNG transparents dans `public/brand/` : lockups clair/sombre, marque, monogramme ; favicon dans `public/favicon.png`. Le film utilise `hd-monogram-light.png` comme badge ; le header du studio et la planche avant/après utilisent le lockup clair.
- `drawRoseArcsBackdrop` ne dessine plus quatre gros halos flous : fond noir chaud dégradé, trois orbites roses fines et un key light discret. La sphère lumineuse passe du doré au rose-blanc.
- Palette : noir `#0b090a`, rose signature `#f090bc`, rose poudré `#fbc7df`, blanc atelier `#f7f4f5` ; rose profond lisible sur blanc `#b23a72`, encre `#171316`, gris chaud `#6a5e64`, bordures `#eadfe4`.
- L'interface du studio, le preset et les palettes du template sont rethemés : accent rose, fonds noirs chauds, 4 palettes UI « HD Creative House · Noir, Blanc & Rose », « Prune Minuit & Rose Poudré », « Blanc Atelier & Encre Noire », « Rose Poudré & Noir Profond ».
- Scrims calculés selon la phase : clair sur les scènes claires, sombre sur les scènes noires.
- Grain et vignette réduits pour rester cinéma sans salir les aplats : `0,022 / 0,14` en clair, `0,044 / 0,32` en sombre.
- Tailles relevées sur l'accroche, la tension, la solution, les valeurs KPI (92 px) et la jauge de la scène contrats.
- Captions éditoriales : filet rose vertical, kicker mono numéroté, 2–3 lignes auto-ajustées ; masquées sur la finale CTA et pendant les transitions.
- Barre de progression rose en bas de cadre, masquée sur la finale CTA.

### 2. Transitions

Nouveau module : `src/motion/cabinetHcCinematic.ts`.

| Entrée de scène | Transition |
|---|---|
| Tension | Rose wipe (`accent-wipe`) |
| Solution | Push vertical |
| Chiffres | Zoom-flash |
| Piliers | Rose wipe (`accent-wipe`) |
| Contrats | Zoom-flash |
| CTA | Révélation iris |

Durée scène : 0,62 s. Les bascules de phases à l'intérieur d'une scène utilisent dissolve, soft-wipe, zoom-flash et iris en 0,36–0,44 s. Le caption est également masqué pendant un changement de tonalité clair/sombre pour éviter un texte posé sur deux fonds. Les sheens, cœurs lumineux, flashs et scrims de transition sont passés du doré au blanc-rose chaud.

### 3. Son

Le preset passe de `troiscoups-lounge` à `prestige-piano`, plus aligné sur le positionnement du cabinet. Le moteur audio reste le moteur global déjà livré : vrais échantillons de `public/assets/sfx`, layering, reverb de scène, compresseur de colle, limiteur puis étage de loudness.

### 4. Master livré

| Mesure | Valeur |
|---|---|
| Fichier | `exports/cabinet_hc_16x9.mp4` (+ copie `public/demo/cabinet-hc-1080p60.mp4`) |
| Image | 1920 × 1080 · 60 fps · H.264 (Main) · 8,5 Mb/s (8 461 704 b/s) |
| Durée | 45,01 s (45,013 s) |
| Audio | AAC 48 kHz stéréo · 192 kb/s · −15,9 LUFS · LRA 5,0 LU · crête +0,3 dBFS |
| Poids | 46,4 Mo (48 698 597 octets) |
| Décodage | Vérifié intégralement (`ffmpeg -f null`), aucune erreur |

Le bitrate vidéo est plus bas que Troiscoups (8,5 Mb/s contre 14,4) : les aplats noir chaud, blancs et roses ainsi que les dégradés sombres compressent mieux à qualité égale. Les 9 stills APRÈS de `public/demo/cabinet/apres-*.jpg` sont recapturés en 1920 × 1080 depuis ce nouveau rendu ; la planche avant / après est dans `comparaison-cabinet-hc.html`.

## Fichiers modifiés

| Fichier | Rôle |
|---|---|
| `src/motion/renderTroiscoupsTemplate.ts` | Direction artistique, typographie, captions, scènes Troiscoups |
| `src/motion/troiscoupsCinematic.ts` | Transitions et composition entre scènes Troiscoups |
| `src/motion/renderCabinetHcMaster.ts` | Scènes, typographie, fond à orbites, phases Cabinet HC |
| `src/motion/cabinetHcCinematic.ts` | Transitions, captions, progression, finish Cabinet HC |
| `src/motion/renderStudioFrame.ts` | Branchement des pipelines Troiscoups et Cabinet HC |
| `src/motion/cinematic.ts` | Fonds, vignette, grain, finitions |
| `src/motion/studioExporter.ts` | 1080p60, supersampling, bitrate |
| `src/audio/soundEngine.ts` | Samples réels, layering, reverb, limiteur |
| `src/data/presets.ts` | Preset Cabinet HC (logo HD, palette noir/blanc/rose) et choix `prestige-piano` |
| `src/data/templateInterfaces.ts` | 4 palettes UI noir/blanc/rose, labels et textes Cabinet HC |
| `public/brand/*.png` + `public/favicon.png` | Déclinaisons PNG du logo fourni HD Creative House |
| `src/App.tsx`, `src/components/*`, `src/index.css`, `index.html` | Thème studio noir/blanc/rose et header logo HD Creative House |
| `framelab.html` + `src/frameLab.tsx` | Outil de capture image par image |
| `comparaison.html` + `public/demo/` | Planche Troiscoups avant / après + master MP4 |
| `comparaison-cabinet-hc.html` + `public/demo/cabinet/` | Planche HD Creative House avant / après, stills recapturés + master MP4 |
| `server.ts` | Pont dev `POST /api/dev/save-blob` (hors production) |

## Vérification

```bash
npx tsc --noEmit
npm run build
npm run dev
```

Ouvrir :

- `http://localhost:3000/framelab.html?t=2.6` pour l'accroche Troiscoups ;
- `http://localhost:3000/framelab.html?t=6.69` pour le whip pan ;
- `http://localhost:3000/framelab.html?style=cabinet-hc&t=9.5` pour la tension Cabinet HC ;
- `http://localhost:3000/framelab.html?style=cabinet-hc&t=20.1` pour la transition vers les chiffres ;
- `http://localhost:3000/framelab.html?style=cabinet-hc&t=42` pour le CTA Cabinet HC ;
- `http://localhost:3000/comparaison.html` pour la planche Troiscoups et son master ;
- `http://localhost:3000/comparaison-cabinet-hc.html` pour la planche Cabinet HC et son master.

## Récupérer le master

L'export navigateur déclenche un téléchargement classique. Dans un navigateur intégré
qui bloque les gros blobs, un pont de développement est disponible :

```js
localStorage.setItem('hc-capture-downloads', '1');
```

Le prochain export est alors écrit dans `exports/` via `POST /api/dev/save-blob`
(route uniquement active hors production). Les masters de démonstration sont copiés dans
`public/demo/troiscoups-1080p60.mp4` et `public/demo/cabinet-hc-1080p60.mp4` pour les planches
de comparaison.

## Suite

Le quality lift couvre désormais Troiscoups et Cabinet HC. La prochaine étape est de factoriser :

1. le compositeur de transitions pour les autres styles ;
2. le finish cinéma configurable par style ;
3. le caption system ;
4. le mapping samples + reverb par pack audio.

Les autres templates gardent leur rendu actuel tant qu'ils n'ont pas reçu leur propre passe de direction artistique.
