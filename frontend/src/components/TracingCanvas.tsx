'use client';

import {
  useRef, useState, useEffect, useCallback,
  forwardRef, useImperativeHandle,
} from 'react';
import { Letter } from '@/lib/types';
import { getStrokes, getStrokeColor } from '@/lib/strokes';

export interface TracingCanvasHandle {
  clear: () => void;
  check: () => void;
}

interface TracingCanvasProps {
  letter: Letter;
  letterCase: 'lower' | 'upper';
  onComplete?: () => void;
  onError?: (msg: string) => void;
}

// ── Child-friendly thresholds ────────────────────────────────────────────────
// Kids draw big and wobbly — we reward effort, not perfection
const MIN_COVERAGE = 0.58;  // must cover ≥ 38% of the letter shape
const MAX_OUTSIDE = 0.62;  // up to 62% of strokes can be outside (kids overshoot a lot)
const MIN_PIXELS = 400;   // must draw at least this many pixels (can't just tap)

// ── Arrow drawing helper ─────────────────────────────────────────────────────
function drawArrow(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  angleDeg: number,
  len: number,
  color: string,
) {
  const rad = (angleDeg * Math.PI) / 180;
  const tx = cx + Math.cos(rad) * len;
  const ty = cy + Math.sin(rad) * len;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
  const hl = len * 0.4;
  const ha = Math.PI / 5;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx - hl * Math.cos(rad - ha), ty - hl * Math.sin(rad - ha));
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx - hl * Math.cos(rad + ha), ty - hl * Math.sin(rad + ha));
  ctx.stroke();
  ctx.restore();
}

function drawBubble(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  num: number, color: string, r = 15,
) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.round(r * 1.1)}px "Nunito",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(num), cx, cy + 1);
  ctx.restore();
}

// ══════════════════════════════════════════════════════════════════════════════
const TracingCanvas = forwardRef<TracingCanvasHandle, TracingCanvasProps>(
  ({ letter, letterCase, onComplete, onError }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // offscreen canvas holds the guide letter at FULL opacity for reliable detection
    const offscreenRef = useRef<HTMLCanvasElement | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);
    const [attempts, setAttempts] = useState(0);

    const glyph = letterCase === 'upper' ? letter.toUpperCase() : letter.toLowerCase();

    // ── Build offscreen guide (full-opacity solid black letter) ─────────────
    const buildOffscreen = useCallback((W: number, H: number) => {
      const oc = document.createElement('canvas');
      oc.width = W; oc.height = H;
      const cx = oc.getContext('2d')!;
      const fontSize = letterCase === 'upper' ? Math.round(H * 0.68) : Math.round(H * 0.60);
      cx.font = `900 ${fontSize}px "Nunito","Arial Rounded MT Bold",sans-serif`;
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillStyle = '#000000';
      cx.fillText(glyph, W / 2, H * 0.50);
      offscreenRef.current = oc;
    }, [glyph, letterCase]);

    // ── Draw visible guide + notebook lines + stroke arrows ─────────────────
    const drawGuide = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;

      ctx.clearRect(0, 0, W, H);

      // Notebook lines
      [0.24, 0.52, 0.80].forEach(r => {
        ctx.strokeStyle = '#c7d9f0'; ctx.lineWidth = 1.5; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(20, r * H); ctx.lineTo(W - 20, r * H); ctx.stroke();
      });
      // Mid-dashed line
      ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 1; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(20, H * 0.38); ctx.lineTo(W - 20, H * 0.38); ctx.stroke();
      ctx.setLineDash([]);

      // ── Guide letter — visible but still soft ────────────────────────────
      const fontSize = letterCase === 'upper' ? Math.round(H * 0.68) : Math.round(H * 0.60);
      ctx.font = `900 ${fontSize}px "Nunito","Arial Rounded MT Bold",sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      // Soft fill (kids can see where to write)
      ctx.fillStyle = 'rgba(109,40,217,0.10)';
      ctx.fillText(glyph, W / 2, H * 0.50);

      // Dashed outline — the trace target
      ctx.strokeStyle = 'rgba(109,40,217,0.35)';
      ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      ctx.strokeText(glyph, W / 2, H * 0.50);
      ctx.setLineDash([]);

      // ── Build offscreen for accurate pixel validation ────────────────────
      buildOffscreen(W, H);

      // ── Stroke-direction arrows ──────────────────────────────────────────
      const strokes = getStrokes(glyph);
      const bR = Math.round(Math.min(W, H) * 0.038);
      const aL = Math.round(Math.min(W, H) * 0.072);
      strokes.forEach((s, i) => {
        const color = getStrokeColor(i);
        const bx = s.x * W, by = s.y * H;
        const rad = (s.angle * Math.PI) / 180;
        drawArrow(ctx, bx + Math.cos(rad) * (bR + 4), by + Math.sin(rad) * (bR + 4), s.angle, aL, color);
        drawBubble(ctx, bx, by, s.num, color, bR);
      });

      setHasDrawn(false);
    }, [glyph, letterCase, buildOffscreen]);

    useEffect(() => { drawGuide(); }, [drawGuide]);

    // ── Expose clear / check ─────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      clear: () => { drawGuide(); setAttempts(0); },
      check: () => {
        if (!hasDrawn) { onError?.('Yuk, mulai menggambar dulu!'); return; }
        validate();
      },
    }));

    // ── Pointer handling ─────────────────────────────────────────────────────
    const getPos = (e: React.MouseEvent | React.TouchEvent) => {
      const c = canvasRef.current!;
      const r = c.getBoundingClientRect();
      const sx = c.width / r.width, sy = c.height / r.height;
      if ('touches' in e) return { x: (e.touches[0].clientX - r.left) * sx, y: (e.touches[0].clientY - r.top) * sy };
      return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
    };

    const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const c = canvasRef.current; if (!c) return;
      const ctx = c.getContext('2d'); if (!ctx) return;
      setIsDrawing(true); setHasDrawn(true);
      const p = getPos(e);
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      // Thick orange stroke — easy for kids to see their progress
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 20;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault(); if (!isDrawing) return;
      const c = canvasRef.current; if (!c) return;
      const ctx = c.getContext('2d'); if (!ctx) return;
      const p = getPos(e);
      ctx.lineTo(p.x, p.y); ctx.stroke();
    };

    const endDraw = () => setIsDrawing(false);

    // ── Validation (child-friendly pixel comparison) ─────────────────────────
    const validate = () => {
      const canvas = canvasRef.current;
      const oc = offscreenRef.current;
      if (!canvas || !oc) { onError?.('Coba lagi ya!'); return; }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width, H = canvas.height;
      const current = ctx.getImageData(0, 0, W, H).data;

      // Get offscreen guide pixels
      const octx = oc.getContext('2d')!;
      const guide = octx.getImageData(0, 0, W, H).data;

      let guideCount = 0;
      let userCount = 0;
      let overlapCount = 0;

      for (let i = 0; i < current.length; i += 4) {
        // Guide pixel = solid black letter on offscreen — alpha > 30
        const isGuide = guide[i + 3] > 30;

        // User pixel = orange stroke — high R, moderate G, low B, visible alpha
        const cR = current[i], cG = current[i + 1], cB = current[i + 2], cA = current[i + 3];
        const isUser = cA > 100 && cR > 190 && cG > 70 && cG < 190 && cB < 60;

        if (isGuide) guideCount++;
        if (isUser) {
          userCount++;
          if (isGuide) overlapCount++;
        }
      }

      // Must draw enough strokes (not just a dot)
      if (userCount < MIN_PIXELS) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        // After 3 small attempts, give a hint
        if (newAttempts >= 3) {
          onError?.('Tariklah garis lebih panjang ya, ikuti hurufnya! 💪');
        } else {
          onError?.('Teruskan! Gambarlah lebih banyak lagi! ✏️');
        }
        return;
      }

      if (guideCount === 0) { onComplete?.(); return; } // edge case

      const coverage = overlapCount / guideCount;
      const outsideFrac = userCount > 0 ? (userCount - overlapCount) / userCount : 1;

      // ── Give partial credit for effort — check which rule failed ─────────
      if (coverage < MIN_COVERAGE && outsideFrac > MAX_OUTSIDE) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        if (newAttempts >= 2) {
          // Be extra encouraging if trying hard
          onError?.('Bagus sudah mencoba! Ikuti lebih dekat garisnya ya! 🌟');
        } else {
          onError?.(`Yuk coba lagi, ikuti garisnya! (${Math.round(coverage * 100)}% sesuai)`);
        }
        return;
      }

      if (coverage < MIN_COVERAGE) {
        onError?.(`Hampir! Gambar lebih banyak bagian hurufnya ya! (${Math.round(coverage * 100)}%)`);
        return;
      }

      if (outsideFrac > MAX_OUTSIDE) {
        // Fairly lenient — if coverage is OK but too much outside, still pass for kids
        // Only fail on this if WAY too much outside (> 80%)
        if (outsideFrac > 0.82) {
          onError?.('Yuk coba gambar lebih dekat ke hurufnya! Kamu pasti bisa! 😊');
          return;
        }
        // Otherwise pass anyway — kids will be kids
        onComplete?.();
        return;
      }

      onComplete?.();
    };

    return (
      <canvas
        ref={canvasRef}
        width={540}
        height={400}
        className="touch-none cursor-crosshair w-full h-full"
        style={{ touchAction: 'none' }}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={endDraw}
      />
    );
  },
);

TracingCanvas.displayName = 'TracingCanvas';
export default TracingCanvas;
