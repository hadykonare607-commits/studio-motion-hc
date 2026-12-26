/**
 * Rendu typographique du moteur Motion 3D : le texte est dessiné dans un canvas
 * transparent puis utilisé comme texture du plan WebGL. Partagé entre le moteur
 * de rendu et l'interface (pour conserver les proportions du plan).
 */

const FONT_SIZE = 200;
const LINE_HEIGHT = 1.1;
const PADDING_X = 56;
const PADDING_Y = 42;
const FONT_FAMILY = '"Inter", "Segoe UI", system-ui, -apple-system, Arial, sans-serif';

export interface MotionTextCanvas {
  canvas: HTMLCanvasElement;
  aspect: number;
}

export function renderMotionTextCanvas(text: string, color: string): MotionTextCanvas {
  const lines = (text || ' ').split('\n');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `800 ${FONT_SIZE}px ${FONT_FAMILY}`;
  const lineHeight = Math.round(FONT_SIZE * LINE_HEIGHT);

  if (!ctx) {
    canvas.width = 512;
    canvas.height = 256;
    return { canvas, aspect: canvas.width / canvas.height };
  }

  ctx.font = font;
  let maxWidth = 1;
  for (const line of lines) {
    const measured = ctx.measureText(line.length > 0 ? line : ' ').width;
    if (measured > maxWidth) maxWidth = measured;
  }

  canvas.width = Math.max(32, Math.ceil(maxWidth + PADDING_X * 2));
  canvas.height = Math.max(32, Math.ceil(lines.length * lineHeight + PADDING_Y * 2));

  const draw = canvas.getContext('2d');
  if (!draw) return { canvas, aspect: canvas.width / canvas.height };

  draw.clearRect(0, 0, canvas.width, canvas.height);
  draw.font = font;
  draw.textAlign = 'center';
  draw.textBaseline = 'middle';
  draw.fillStyle = color || '#ffffff';
  const centerX = canvas.width / 2;
  lines.forEach((line, index) => {
    const y = PADDING_Y + lineHeight * (index + 0.5);
    draw.fillText(line, centerX, y);
  });

  return { canvas, aspect: canvas.width / canvas.height };
}

export function measureMotionTextAspect(text: string): number {
  return renderMotionTextCanvas(text, '#ffffff').aspect;
}
