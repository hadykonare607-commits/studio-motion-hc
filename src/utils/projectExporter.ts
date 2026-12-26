import JSZip from 'jszip';
// Vite exclut le module courant de import.meta.glob : on importe sa source brute pour l'inclure dans l'archive.
import PROJECT_EXPORTER_SOURCE from '/src/utils/projectExporter.ts?raw';

const ROOT_FILES = import.meta.glob(
  [
    '/tsconfig.json',
    '/index.html',
    '/metadata.json',
    '/.env.example',
    '/.gitignore',
    '/server.ts',
    '/vite.config.ts',
    '/render.yaml',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

/**
 * Fichiers de `public/` utiles à l'application (logos, SFX, visuels des modèles).
 * On exclut volontairement les vidéos/PDF de démonstration et les médias lourds non référencés.
 */
const PUBLIC_ASSET_PATHS: readonly string[] = [
  '/favicon.png',
  '/brand/hd-creative-house-dark.png',
  '/brand/hd-creative-house-light.png',
  '/brand/hd-mark-dark.png',
  '/brand/hd-mark-light.png',
  '/brand/hd-monogram-dark.png',
  '/brand/hd-monogram-light.png',
  '/assets/sfx/sfx_bell_ding.mp3',
  '/assets/sfx/sfx_boom_accent.mp3',
  '/assets/sfx/sfx_box_pop.mp3',
  '/assets/sfx/sfx_card_slide.mp3',
  '/assets/sfx/sfx_circle_swoosh.mp3',
  '/assets/sfx/sfx_counter_roll.mp3',
  '/assets/sfx/sfx_counter_tick.mp3',
  '/assets/sfx/sfx_end_chime.mp3',
  '/assets/sfx/sfx_glitch_hit.mp3',
  '/assets/sfx/sfx_kinetic_riser.mp3',
  '/assets/sfx/sfx_mouse_click.mp3',
  '/assets/sfx/sfx_overlay_in.mp3',
  '/assets/sfx/sfx_pack_whoosh.mp3',
  '/assets/sfx/sfx_pop_clean.mp3',
  '/assets/sfx/sfx_pop_sub.mp3',
  '/assets/sfx/sfx_shape_wipe.mp3',
  '/assets/sfx/sfx_sparkle_bling.mp3',
  '/assets/sfx/sfx_subscribe_click.mp3',
  '/assets/sfx/sfx_swipe_up.mp3',
  '/assets/sfx/sfx_swish_air.mp3',
  '/assets/sfx/sfx_thumb_pop.mp3',
  '/assets/sfx/sfx_type_hit.mp3',
  '/assets/sfx/sfx_whip_snap.mp3',
  '/assets/sfx/sfx_whoosh_deep.mp3',
  '/assets/sfx/sfx_whoosh_fast.mp3',
  '/assets/djida/djida_boutique_grid.jpg',
  '/assets/djida/djida_hero_home.jpg',
  '/assets/djida/djida_tiktok_social.jpg',
  '/assets/aistudio/DENT_47899eec.jpeg',
  '/assets/aistudio/LIP_b5fa4fb1.jpeg',
  '/assets/aistudio/PHOTO-2026-11-18-19-24-18.jpg_e96722e7.jpeg',
  '/assets/aistudio/Plan_de_travail_1_e8a0eb47.png',
  '/assets/aistudio/WhatsApp_Image_2026-10-23_at_18.34.26_359d5e57.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.01_161fd812.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.03_c9969978.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.56.04_f7fcfe86.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-10-27_at_19.59.21_ac6610f3.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-10-27_at_20.00.13_1ecde695.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.39_654ede12.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.40_d0f4a26b.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.07.43_a2e359b9.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-11-27_at_17.04.09_2f67035f.jpeg',
];

const SRC_FILES = import.meta.glob('/src/**/*.{ts,tsx,css}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const IMAGE_URLS = import.meta.glob('/src/assets/images/*.{jpg,jpeg,png,webp}', {
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const EXPORTED_PACKAGE_JSON = `{
  "name": "studio-motion-hc",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "node server.ts",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.32.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "jszip": "^3.10.2",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "mp4-muxer": "^5.2.2",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "three": "^0.188.0",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@types/three": "^0.188.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.28.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2"
  }
}
`;

export const EXPORTED_VITE_CONFIG = `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
`;

export const EXPORTED_ENV_EXAMPLE = `# Clé API Google AI Studio (Gemini) — optionnelle.
# Sans clé, la voix off IA est désactivée ; micro, import, musique, SFX, édition et exports fonctionnent.
GEMINI_API_KEY=""

# URL publique de l'application (optionnel)
APP_URL="http://localhost:3000"
`;

export const EXPORTED_NPMRC = `legacy-peer-deps=true
fund=false
audit=false
`;

export const EXPORTED_WINDOWS_BAT = `@echo off
echo ===================================================
echo   HD Creative House - Studio Motion - Installation et Lancement
echo ===================================================
echo.
echo Etape 1/2 : Execution de "npm install" (sans le mot "run")...
call npm install
if errorlevel 1 (
  echo.
  echo [ERREUR] Verifiez que Node.js (v22.18+ ou v24) est bien installe : https://nodejs.org
  pause
  exit /b 1
)
echo.
echo Etape 2/2 : Lancement du serveur sur http://localhost:3000 ...
call npm run dev
pause
`;

export const EXPORTED_MAC_COMMAND = `#!/bin/bash
cd "$(dirname "$0")"
echo "Etape 1/2 : Installation des dependances (npm install)..."
npm install
echo "Etape 2/2 : Lancement sur http://localhost:3000 ..."
npm run dev
`;

export const DEFAULT_GITIGNORE = `node_modules
dist
.DS_Store
*.local
`;

export const VSCODE_SETTINGS = `{
  "typescript.tsdk": "node_modules/typescript/lib",
  "editor.formatOnSave": true,
  "files.eol": "\\n"
}
`;

export const VSCODE_EXTENSIONS = `{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode"
  ]
}
`;

const STUDIO_README = `# HD Creative House — Studio Motion · Code Source Complet (Prêt pour VS Code)

Générateur instantané de vidéos motion design 60fps avec édition directe sur la vidéo, scènes personnalisées, formes, effets visuels, moteur Motion 3D (footage, image, texte, caméra, keyframes), export MP4 1080p/4K et mixage audio.

Ce paquet contient **tout le studio** : le front React/Vite, les assets utiles de \`public/\` (logos, SFX, visuels des modèles), le serveur Express \`server.ts\` (voix Gemini, santé) et les dépendances complètes.

## IMPORTANT — Quelle commande taper ?

Dans le terminal de VS Code, la commande d'installation est :
\`\`\`bash
npm install
npm run dev
\`\`\`
*(Attention : il faut taper \`npm install\` **sans** le mot \`run\`. Écrire \`npm run install\` génère une erreur \`Missing script: "install"\` car \`install\` est une commande native de npm.)*

Vous pouvez aussi simplement double-cliquer sur **\`DEMARRER_WINDOWS.bat\`** (Windows) ou **\`DEMARRER_MAC_LINUX.command\`** (Mac/Linux).

---

## Commandes utiles dans VS Code

\`\`\`bash
npm run lint    # Vérifie les types TypeScript (tsc --noEmit)
npm run build   # Compile la version de production dans /dist
NODE_ENV=production npm start   # Serveur de production sur http://localhost:3000
\`\`\`

Prérequis : Node.js 24 (ou 22.18+). \`npm run dev\` lance le serveur Express (\`server.ts\`) qui sert l'application et expose \`/api/health\` et \`/api/voice/generate\`.

## Voix off Gemini (optionnelle)

Copiez \`.env.example\` en \`.env\` et renseignez \`GEMINI_API_KEY\` pour activer la synthèse vocale IA. Sans clé, tout le reste fonctionne (édition, musique, SFX, micro, import, exports) ; seule la voix IA est désactivée.

## Architecture des fichiers

- \`src/types/studio.ts\` — Types TypeScript (\`VideoStyleId\`, \`ExtraSceneItem\`, \`CanvasOverlayItem\`, \`VideoEffectsConfig\`).
- \`src/data/presets.ts\` — Styles vidéo, palettes, modèles clients et gestion dynamique des scènes.
- \`src/motion/canvasPrimitives.ts\` — Primitives Canvas 2D partagées.
- \`src/motion/templates/\` — Code isolé par modèle : \`kineticSaas.ts\`, \`editorialPrestige.ts\`, \`brutalistImpact.ts\`, \`dataStory.ts\`, \`portraitSpotlight.ts\`.
- \`src/motion/renderAgenceShowcase.ts\` — Template « Vitrine Agence & App 3D ».
- \`src/motion/renderTroiscoupsTemplate.ts\` — Template « UI Tactile & Cartes Motion ».
- \`src/motion/renderOverlaysAndEffects.ts\` — Moteur des scènes personnalisées, formes déplaçables et effets visuels.
- \`src/motion/renderStudioFrame.ts\` — Routeur principal du rendu Canvas 2D.
- \`src/motion/motion3dModel.ts\` — Modèle du moteur Motion 3D (calques image/vidéo/texte, caméra, keyframes et easings).
- \`src/motion/motion3dEngine.ts\` — Compositeur WebGL Three.js (plans 3D, caméra perspective, vidéos, composition sur le canvas 2D).
- \`src/components/Motion3DPanel.tsx\` — Panneau « Moteur 3D » (imports footage, texte 3D, caméra, keyframes).
- \`src/audio/soundEngine.ts\` — Synthèse musicale (6 styles), effets SFX, import MP3, voix off micro + auto-ducking.
- \`src/motion/studioExporter.ts\` — Export MP4 natif via WebCodecs + \`mp4-muxer\` (1080p ou 4K UHD).
- \`src/components/CanvasDirectEditor.tsx\` — Édition directe des textes et formes sur la vidéo.
`;

export async function exportStudioSourceZip(): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();

  for (const [rawPath, content] of Object.entries(ROOT_FILES)) {
    const cleanPath = rawPath.replace(/^\/+/, '');
    if (typeof content === 'string') {
      zip.file(cleanPath, content);
    }
  }

  zip.file('package.json', EXPORTED_PACKAGE_JSON);
  zip.file('.npmrc', EXPORTED_NPMRC);
  zip.file('.env.example', EXPORTED_ENV_EXAMPLE);
  zip.file('DEMARRER_WINDOWS.bat', EXPORTED_WINDOWS_BAT);
  zip.file('DEMARRER_MAC_LINUX.command', EXPORTED_MAC_COMMAND);

  if (!ROOT_FILES['/.gitignore']) {
    zip.file('.gitignore', DEFAULT_GITIGNORE);
  }

  for (const [rawPath, content] of Object.entries(SRC_FILES)) {
    const cleanPath = rawPath.replace(/^\/+/, '');
    if (typeof content === 'string') {
      zip.file(cleanPath, content);
    }
  }

  if (!Object.prototype.hasOwnProperty.call(SRC_FILES, '/src/utils/projectExporter.ts')) {
    zip.file('src/utils/projectExporter.ts', PROJECT_EXPORTER_SOURCE);
  }

  const failures: string[] = [];
  const addBinaryAsset = async (zipPath: string, url: string) => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const buf = await resp.arrayBuffer();
      zip.file(zipPath, buf, { binary: true, compression: 'STORE' });
    } catch (err) {
      failures.push(`${url} (${err instanceof Error ? err.message : String(err)})`);
    }
  };

  await Promise.all([
    ...Object.entries(IMAGE_URLS).map(([rawPath, assetUrl]) =>
      addBinaryAsset(rawPath.replace(/^\/+/, ''), assetUrl)
    ),
    ...PUBLIC_ASSET_PATHS.map((assetPath) =>
      addBinaryAsset(`public${assetPath}`, assetPath)
    ),
  ]);

  if (failures.length > 0) {
    throw new Error(
      `Archive incomplète : ${failures.length} asset(s) introuvable(s) (${failures
        .slice(0, 3)
        .join(', ')}).`
    );
  }

  zip.file('README.md', STUDIO_README);
  zip.file('.vscode/settings.json', VSCODE_SETTINGS);
  zip.file('.vscode/extensions.json', VSCODE_EXTENSIONS);

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return {
    blob,
    filename: 'studio-motion-hc-vscode.zip',
  };
}
