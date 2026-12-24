# Studio Motion HC — HD Creative House

Générateur de vidéos motion design « clé en main » : 11 moteurs visuels, édition directe sur le canvas, timeline, voix off (Gemini TTS, micro ou import), musique et SFX synthétisés, exports MP4 / WAV / ZIP.

Application React 19 + Vite 8 + TypeScript + Tailwind 4 servie par un serveur Express (`server.ts`). L'audit détaillé et les limites connues sont dans [`ETAT-DES-LIEUX.md`](ETAT-DES-LIEUX.md).

## Démarrage local

Prérequis : Node.js 24 (ou 22.18+ pour l'exécution TypeScript native) et npm.

```bash
npm install --legacy-peer-deps
npm run dev        # http://localhost:3000
```

`npm install` sans `--legacy-peer-deps` échoue encore (conflit `esbuild` / Vite 8, P0-1 de l'audit).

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

- build : `npm install --legacy-peer-deps --include=dev && npm run build`
- start : `NODE_ENV=production npm start`
- santé : `/api/health`
- redéploiement automatique à chaque push sur `main`

Pour activer la voix IA en production, ajouter la variable `GEMINI_API_KEY` dans les variables d'environnement du service Render (sinon la voix Gemini reste désactivée, le reste fonctionne).

Limite du plan gratuit Render : le service s'endort après une période d'inactivité, le premier chargement peut prendre quelques dizaines de secondes.
