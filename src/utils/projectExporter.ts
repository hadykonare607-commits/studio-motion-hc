import JSZip from 'jszip';

const ROOT_FILES = import.meta.glob(
  [
    '/tsconfig.json',
    '/index.html',
    '/metadata.json',
    '/.env.example',
    '/.gitignore',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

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
    "dev": "vite --port=3000 --open",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit",
    "setup": "npm install"
  },
  "dependencies": {
    "jszip": "^3.10.1",
    "lucide-react": "^0.475.0",
    "mp4-muxer": "^5.1.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.9",
    "@types/node": "^22.14.0",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.9",
    "typescript": "^5.8.2",
    "vite": "^6.2.0"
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
  echo [ERREUR] Verifiez que Node.js (v18+) est bien installe : https://nodejs.org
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

Générateur instantané de vidéos motion design 60fps avec édition directe sur la vidéo, scènes personnalisées, formes, effets visuels, export MP4 et mixage audio.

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
\`\`\`

## Architecture des fichiers

- \`src/types/studio.ts\` — Types TypeScript (\`VideoStyleId\`, \`ExtraSceneItem\`, \`CanvasOverlayItem\`, \`VideoEffectsConfig\`).
- \`src/data/presets.ts\` — Styles vidéo, palettes, modèles clients et gestion dynamique des scènes.
- \`src/motion/canvasPrimitives.ts\` — Primitives Canvas 2D partagées.
- \`src/motion/templates/\` — Code isolé par modèle : \`kineticSaas.ts\`, \`editorialPrestige.ts\`, \`brutalistImpact.ts\`, \`dataStory.ts\`, \`portraitSpotlight.ts\`.
- \`src/motion/renderAgenceShowcase.ts\` — Template « Vitrine Agence & App 3D ».
- \`src/motion/renderTroiscoupsTemplate.ts\` — Template « UI Tactile & Cartes Motion ».
- \`src/motion/renderOverlaysAndEffects.ts\` — Moteur des scènes personnalisées, formes déplaçables et effets visuels.
- \`src/motion/renderStudioFrame.ts\` — Routeur principal du rendu Canvas 2D.
- \`src/audio/soundEngine.ts\` — Synthèse musicale (6 styles), effets SFX, import MP3, voix off micro + auto-ducking.
- \`src/motion/studioExporter.ts\` — Export MP4 natif via WebCodecs + \`mp4-muxer\`.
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
  zip.file('vite.config.ts', EXPORTED_VITE_CONFIG);
  zip.file('.npmrc', EXPORTED_NPMRC);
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

  const imageEntries = Object.entries(IMAGE_URLS);
  await Promise.all(
    imageEntries.map(async ([rawPath, assetUrl]) => {
      const cleanPath = rawPath.replace(/^\/+/, '');
      try {
        const resp = await fetch(assetUrl);
        const buf = await resp.arrayBuffer();
        zip.file(cleanPath, buf);
      } catch {
        // skip if asset fetch fails
      }
    })
  );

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
