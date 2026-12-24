export function clamp(val: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function progress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

export function easeOutExpo(x: number): number {
  const c = clamp(x);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

export function easeInExpo(x: number): number {
  const c = clamp(x);
  return c === 0 ? 0 : Math.pow(2, 10 * c - 10);
}

export function easeOutCubic(x: number): number {
  const c = clamp(x);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(x: number): number {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutQuart(x: number): number {
  const c = clamp(x);
  return 1 - Math.pow(1 - c, 4);
}

export function easeOutBack(x: number): number {
  const c = clamp(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = clamp(t);
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(lerp(r1, r2, c));
  const g = Math.round(lerp(g1, g2, c));
  const b = Math.round(lerp(b1, b2, c));
  return `rgb(${r}, ${g}, ${b})`;
}

export interface SceneTiming {
  visible: boolean;
  enter: number;
  exit: number;
  opacity: number;
  scale: number;
  blur: number;
}

export function getSceneWindow(
  t: number,
  start: number,
  end: number,
  fadeIn = 0.45,
  fadeOut = 0.4
): SceneTiming {
  const margin = 0.15;
  if (t < start - margin || t > end + margin) {
    return { visible: false, enter: 0, exit: 1, opacity: 0, scale: 1, blur: 0 };
  }
  const enter = easeOutExpo(progress(t, start, start + fadeIn));
  const exit = easeInCubic(progress(t, end - fadeOut, end));
  const opacity = clamp(enter * (1 - exit), 0, 1);
  const scale = lerp(0.94, 1, enter) + lerp(0, 0.08, exit);
  const blur = (1 - enter) * 10 + exit * 12;

  return {
    visible: opacity > 0.005,
    enter,
    exit,
    opacity,
    scale,
    blur,
  };
}

function easeInCubic(x: number): number {
  const c = clamp(x);
  return c * c * c;
}
