// Stroke guide data for TracingCanvas
// Coordinates are 0-1 ratios of canvas width/height.
// angle: degrees clockwise from right (0=right, 90=down, 180=left, 270=up)
// color: the numbered bubble color

export interface StrokeGuide {
  num: number;
  x: number;
  y: number;
  angle: number; // direction the arrow points
}

// Lower-case stroke guides — letter renders at ~66% canvas height, centered
const lowerStrokes: Record<string, StrokeGuide[]> = {
  a: [{ num: 1, x: 0.65, y: 0.35, angle: 160 }, { num: 2, x: 0.68, y: 0.48, angle: 90 }],
  b: [{ num: 1, x: 0.35, y: 0.18, angle: 90 }, { num: 2, x: 0.42, y: 0.5, angle: 45 }],
  c: [{ num: 1, x: 0.7, y: 0.38, angle: 200 }],
  d: [{ num: 1, x: 0.62, y: 0.38, angle: 200 }, { num: 2, x: 0.68, y: 0.18, angle: 90 }],
  e: [{ num: 1, x: 0.5, y: 0.48, angle: 180 }],
  f: [{ num: 1, x: 0.58, y: 0.18, angle: 200 }, { num: 2, x: 0.35, y: 0.42, angle: 0 }],
  g: [{ num: 1, x: 0.65, y: 0.35, angle: 160 }, { num: 2, x: 0.68, y: 0.52, angle: 90 }],
  h: [{ num: 1, x: 0.32, y: 0.18, angle: 90 }, { num: 2, x: 0.32, y: 0.45, angle: 45 }],
  i: [{ num: 1, x: 0.5, y: 0.38, angle: 90 }],
  j: [{ num: 1, x: 0.58, y: 0.38, angle: 90 }],
  k: [{ num: 1, x: 0.32, y: 0.18, angle: 90 }, { num: 2, x: 0.62, y: 0.33, angle: 225 }],
  l: [{ num: 1, x: 0.5, y: 0.16, angle: 90 }],
  m: [{ num: 1, x: 0.26, y: 0.36, angle: 90 }, { num: 2, x: 0.48, y: 0.36, angle: 45 }],
  n: [{ num: 1, x: 0.32, y: 0.36, angle: 90 }, { num: 2, x: 0.32, y: 0.44, angle: 45 }],
  o: [{ num: 1, x: 0.62, y: 0.38, angle: 160 }],
  p: [{ num: 1, x: 0.35, y: 0.36, angle: 90 }, { num: 2, x: 0.42, y: 0.5, angle: 45 }],
  q: [{ num: 1, x: 0.62, y: 0.38, angle: 160 }, { num: 2, x: 0.66, y: 0.52, angle: 90 }],
  r: [{ num: 1, x: 0.34, y: 0.36, angle: 90 }, { num: 2, x: 0.38, y: 0.42, angle: 315 }],
  s: [{ num: 1, x: 0.65, y: 0.3, angle: 200 }],
  t: [{ num: 1, x: 0.5, y: 0.18, angle: 90 }, { num: 2, x: 0.33, y: 0.42, angle: 0 }],
  u: [{ num: 1, x: 0.33, y: 0.35, angle: 90 }, { num: 2, x: 0.66, y: 0.35, angle: 90 }],
  v: [{ num: 1, x: 0.33, y: 0.35, angle: 135 }, { num: 2, x: 0.66, y: 0.55, angle: 315 }],
  w: [{ num: 1, x: 0.26, y: 0.35, angle: 135 }, { num: 2, x: 0.55, y: 0.35, angle: 135 }],
  x: [{ num: 1, x: 0.33, y: 0.33, angle: 135 }, { num: 2, x: 0.66, y: 0.33, angle: 225 }],
  y: [{ num: 1, x: 0.35, y: 0.35, angle: 135 }, { num: 2, x: 0.64, y: 0.35, angle: 90 }],
  z: [{ num: 1, x: 0.33, y: 0.33, angle: 0 }, { num: 2, x: 0.66, y: 0.53, angle: 225 }],
};

// Upper-case stroke guides — letter renders taller, slightly higher
const upperStrokes: Record<string, StrokeGuide[]> = {
  A: [{ num: 1, x: 0.35, y: 0.18, angle: 135 }, { num: 2, x: 0.65, y: 0.18, angle: 225 }],
  B: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.38, y: 0.35, angle: 45 }],
  C: [{ num: 1, x: 0.72, y: 0.3, angle: 200 }],
  D: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.38, y: 0.35, angle: 45 }],
  E: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.32, y: 0.5, angle: 0 }],
  F: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.32, y: 0.4, angle: 0 }],
  G: [{ num: 1, x: 0.72, y: 0.3, angle: 200 }, { num: 2, x: 0.66, y: 0.5, angle: 180 }],
  H: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.68, y: 0.15, angle: 90 }],
  I: [{ num: 1, x: 0.5, y: 0.15, angle: 90 }],
  J: [{ num: 1, x: 0.62, y: 0.15, angle: 90 }],
  K: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.68, y: 0.2, angle: 225 }],
  L: [{ num: 1, x: 0.36, y: 0.15, angle: 90 }, { num: 2, x: 0.36, y: 0.82, angle: 0 }],
  M: [{ num: 1, x: 0.26, y: 0.18, angle: 90 }, { num: 2, x: 0.74, y: 0.18, angle: 90 }],
  N: [{ num: 1, x: 0.3, y: 0.18, angle: 90 }, { num: 2, x: 0.7, y: 0.18, angle: 90 }],
  O: [{ num: 1, x: 0.64, y: 0.3, angle: 160 }],
  P: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.38, y: 0.28, angle: 45 }],
  Q: [{ num: 1, x: 0.64, y: 0.3, angle: 160 }, { num: 2, x: 0.6, y: 0.68, angle: 315 }],
  R: [{ num: 1, x: 0.32, y: 0.15, angle: 90 }, { num: 2, x: 0.58, y: 0.5, angle: 135 }],
  S: [{ num: 1, x: 0.68, y: 0.24, angle: 200 }],
  T: [{ num: 1, x: 0.32, y: 0.15, angle: 0 }, { num: 2, x: 0.5, y: 0.2, angle: 90 }],
  U: [{ num: 1, x: 0.32, y: 0.18, angle: 90 }, { num: 2, x: 0.68, y: 0.18, angle: 90 }],
  V: [{ num: 1, x: 0.32, y: 0.18, angle: 135 }, { num: 2, x: 0.68, y: 0.18, angle: 225 }],
  W: [{ num: 1, x: 0.24, y: 0.18, angle: 135 }, { num: 2, x: 0.58, y: 0.18, angle: 135 }],
  X: [{ num: 1, x: 0.32, y: 0.18, angle: 135 }, { num: 2, x: 0.68, y: 0.18, angle: 225 }],
  Y: [{ num: 1, x: 0.32, y: 0.18, angle: 135 }, { num: 2, x: 0.5, y: 0.5, angle: 90 }],
  Z: [{ num: 1, x: 0.32, y: 0.18, angle: 0 }, { num: 2, x: 0.68, y: 0.72, angle: 225 }],
};

const strokeColors = ['#7c3aed', '#16a34a', '#d97706', '#dc2626'];

export function getStrokes(letter: string): StrokeGuide[] {
  const isUpper = letter === letter.toUpperCase() && letter !== letter.toLowerCase();
  const map = isUpper ? upperStrokes : lowerStrokes;
  return map[letter] ?? [{ num: 1, x: 0.35, y: 0.22, angle: 90 }];
}

export function getStrokeColor(index: number): string {
  return strokeColors[index % strokeColors.length];
}
