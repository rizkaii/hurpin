/**
 * Path-based validation for letter tracing.
 * Replaces pixel-fill detection with geometry-based path tracking.
 */

export interface Point {
  x: number;
  y: number;
}

// ── Helper Functions ─────────────────────────────────────────────────────────

/** Calculate Euclidean distance between two points */
export function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Check if a point is near any point in the path (within threshold) */
export function isNearPath(point: Point, pathPoints: Point[], threshold: number): boolean {
  for (const pp of pathPoints) {
    if (distance(point, pp) <= threshold) {
      return true;
    }
  }
  return false;
}

/**
 * Validate user stroke against reference path points.
 * Uses dual check: coverage (path covered by user) AND precision (user stays on path).
 * Returns { valid, coverage, precision, message }
 */
export function validateStroke(
  userPoints: Point[],
  pathPoints: Point[],
  options?: {
    threshold?: number;       // distance threshold in px (default 22)
    minCoverage?: number;     // minimum ratio of path covered (default 0.65)
    minPrecision?: number;    // minimum ratio of user points on path (default 0.45)
    minUserPoints?: number;   // minimum user points required (default 15)
    checkStartPoint?: boolean; // validate start point proximity (default true)
    startThreshold?: number;  // threshold for start point (default 40)
  }
): { valid: boolean; coverage: number; precision: number; message: string } {
  const threshold = options?.threshold ?? 22;
  const minCoverage = options?.minCoverage ?? 0.65;
  const minPrecision = options?.minPrecision ?? 0.45;
  const minUserPoints = options?.minUserPoints ?? 15;
  const checkStartPoint = options?.checkStartPoint ?? true;
  const startThreshold = options?.startThreshold ?? 40;

  // Not enough drawing
  if (userPoints.length < minUserPoints) {
    return {
      valid: false,
      coverage: 0,
      precision: 0,
      message: 'Teruskan! Gambarlah lebih banyak lagi! ✏️',
    };
  }

  // Check start point proximity (optional)
  if (checkStartPoint && pathPoints.length > 0 && userPoints.length > 0) {
    const startPath = pathPoints[0];
    const startUser = userPoints[0];
    if (distance(startUser, startPath) > startThreshold) {
      return {
        valid: false,
        coverage: 0,
        precision: 0,
        message: 'Mulai dari titik awal ya! Ikuti angka 1 🔵',
      };
    }
  }

  // Count how many path points are "covered" by user drawing (coverage)
  let coveredCount = 0;
  for (const pp of pathPoints) {
    if (isNearPath(pp, userPoints, threshold)) {
      coveredCount++;
    }
  }
  const coverage = pathPoints.length > 0 ? coveredCount / pathPoints.length : 0;

  // Count how many user points are near the path (precision)
  // This prevents random scribbling from passing
  let onPathCount = 0;
  for (const up of userPoints) {
    if (isNearPath(up, pathPoints, threshold)) {
      onPathCount++;
    }
  }
  const precision = userPoints.length > 0 ? onPathCount / userPoints.length : 0;

  // Check direction (simple: user points should generally follow path order)
  const directionOk = checkDirection(userPoints, pathPoints, threshold);

  // DUAL CHECK: both coverage AND precision must pass
  if (coverage >= minCoverage && precision >= minPrecision) {
    if (!directionOk && coverage < 0.85) {
      return {
        valid: true,
        coverage,
        precision,
        message: 'Bagus! Coba ikuti arah panahnya ya! 🌟',
      };
    }
    return {
      valid: true,
      coverage,
      precision,
      message: '🎉 Luar biasa! Bagus sekali!',
    };
  }

  // Failed — give specific feedback
  if (coverage >= minCoverage && precision < minPrecision) {
    // User covered the path but drew too much outside
    return {
      valid: false,
      coverage,
      precision,
      message: 'Gambar terlalu keluar jalur! Ikuti garisnya ya! ✏️',
    };
  }

  if (coverage < minCoverage && precision >= minPrecision) {
    // User stayed on path but didn't cover enough
    return {
      valid: false,
      coverage,
      precision,
      message: `Hampir! Gambar lebih lengkap ya! (${Math.round(coverage * 100)}% sesuai)`,
    };
  }

  // Both failed
  if (coverage >= 0.3) {
    return {
      valid: false,
      coverage,
      precision,
      message: `Yuk coba lagi, ikuti garisnya lebih dekat! (${Math.round(coverage * 100)}% sesuai)`,
    };
  }

  return {
    valid: false,
    coverage,
    precision,
    message: 'Yuk coba lagi, ikuti garisnya lebih dekat! 😊',
  };
}

/**
 * Simple direction check: verify user points follow path order.
 * Uses "progress" — user points should map to increasing path indices.
 */
function checkDirection(userPoints: Point[], pathPoints: Point[], threshold: number): boolean {
  if (userPoints.length < 5 || pathPoints.length < 5) return true;

  // Sample user points at intervals
  const sampleCount = Math.min(10, userPoints.length);
  const step = Math.floor(userPoints.length / sampleCount);
  const mappedIndices: number[] = [];

  for (let i = 0; i < sampleCount; i++) {
    const up = userPoints[i * step];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let j = 0; j < pathPoints.length; j++) {
      const d = distance(up, pathPoints[j]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = j;
      }
    }
    if (bestDist <= threshold * 2) {
      mappedIndices.push(bestIdx);
    }
  }

  if (mappedIndices.length < 3) return true; // not enough data

  // Check if indices are generally increasing (allow some wobble)
  let increasing = 0;
  let decreasing = 0;
  for (let i = 1; i < mappedIndices.length; i++) {
    if (mappedIndices[i] > mappedIndices[i - 1]) increasing++;
    else if (mappedIndices[i] < mappedIndices[i - 1]) decreasing++;
  }

  // Direction is OK if mostly increasing
  return increasing >= decreasing;
}

// ── Path Sampling ────────────────────────────────────────────────────────────

/**
 * Generate reference path points for a letter by sampling the rendered text outline.
 * Uses canvas to render the letter and extract edge/outline points.
 */
export function sampleLetterPath(
  glyph: string,
  canvasWidth: number,
  canvasHeight: number,
  letterCase: 'lower' | 'upper',
  sampleDensity: number = 3, // sample every N pixels along outline
): Point[] {
  const oc = document.createElement('canvas');
  oc.width = canvasWidth;
  oc.height = canvasHeight;
  const ctx = oc.getContext('2d');
  if (!ctx) return [];

  // Draw letter same as guide
  const fontSize = letterCase === 'upper'
    ? Math.round(canvasHeight * 0.68)
    : Math.round(canvasHeight * 0.60);
  ctx.font = `900 ${fontSize}px "Fredoka","Arial Rounded MT Bold",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000000';
  ctx.fillText(glyph, canvasWidth / 2, canvasHeight * 0.50);

  // Extract outline points using edge detection
  const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const data = imageData.data;
  const points: Point[] = [];

  for (let y = 0; y < canvasHeight; y += sampleDensity) {
    for (let x = 0; x < canvasWidth; x += sampleDensity) {
      const idx = (y * canvasWidth + x) * 4;
      const alpha = data[idx + 3];

      if (alpha > 128) {
        // Check if this is an edge pixel (has a transparent neighbor)
        const isEdge = checkEdge(data, x, y, canvasWidth, canvasHeight);
        if (isEdge) {
          points.push({ x, y });
        }
      }
    }
  }

  // Sort points to form a path (approximate ordering by angle from center)
  return orderPoints(points, canvasWidth, canvasHeight);
}

/** Check if pixel is on the edge (has at least one transparent neighbor) */
function checkEdge(data: Uint8ClampedArray, x: number, y: number, w: number, h: number): boolean {
  const neighbors = [
    [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1],
  ];
  for (const [nx, ny] of neighbors) {
    if (nx < 0 || nx >= w || ny < 0 || ny >= h) return true; // border = edge
    const idx = (ny * w + nx) * 4;
    if (data[idx + 3] < 128) return true; // transparent neighbor = edge
  }
  return false;
}

/** Order points by angle from center to create a path-like sequence */
function orderPoints(points: Point[], w: number, h: number): Point[] {
  if (points.length === 0) return [];

  const cx = w / 2;
  const cy = h * 0.50;

  // Sort by angle from center (creates a rough circular ordering)
  return points.sort((a, b) => {
    const angleA = Math.atan2(a.y - cy, a.x - cx);
    const angleB = Math.atan2(b.y - cy, b.x - cx);
    return angleA - angleB;
  });
}

/**
 * Simplified path sampling using the center-line of the letter stroke.
 * More reliable than edge detection for validation purposes.
 * Samples the "skeleton" of the letter by finding center points of filled regions.
 */
export function sampleLetterCenterPath(
  glyph: string,
  canvasWidth: number,
  canvasHeight: number,
  letterCase: 'lower' | 'upper',
  numSamples: number = 80,
): Point[] {
  const oc = document.createElement('canvas');
  oc.width = canvasWidth;
  oc.height = canvasHeight;
  const ctx = oc.getContext('2d');
  if (!ctx) return [];

  const fontSize = letterCase === 'upper'
    ? Math.round(canvasHeight * 0.68)
    : Math.round(canvasHeight * 0.60);

  // Draw letter as stroke (outline) to get the center path
  ctx.font = `900 ${fontSize}px "Fredoka","Arial Rounded MT Bold",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.strokeText(glyph, canvasWidth / 2, canvasHeight * 0.50);

  // Extract all black pixels
  const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const data = imageData.data;
  const allPoints: Point[] = [];

  for (let y = 0; y < canvasHeight; y += 2) {
    for (let x = 0; x < canvasWidth; x += 2) {
      const idx = (y * canvasWidth + x) * 4;
      if (data[idx + 3] > 100) {
        allPoints.push({ x, y });
      }
    }
  }

  if (allPoints.length === 0) return [];

  // Subsample to desired number of points
  if (allPoints.length <= numSamples) return allPoints;

  const step = Math.floor(allPoints.length / numSamples);
  const sampled: Point[] = [];
  for (let i = 0; i < allPoints.length; i += step) {
    sampled.push(allPoints[i]);
    if (sampled.length >= numSamples) break;
  }

  return sampled;
}
