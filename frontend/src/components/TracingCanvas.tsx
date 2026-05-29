'use client';

import {
  useRef, useState, useEffect, useCallback,
  forwardRef, useImperativeHandle,
} from 'react';
import { Letter } from '@/lib/types';
import { getStrokes, getStrokeColor } from '@/lib/strokes';
import { Point } from '@/lib/pathValidation';

export interface TracingCanvasHandle {
  clear: () => void;
  check: () => void;
}

interface TracingCanvasProps {
  letter: string;
  letterCase: 'lower' | 'upper';
  onComplete?: () => void;
  onError?: (msg: string) => void;
}

// ── Child-friendly thresholds ────────────────────────────────────────────────
const MIN_USER_POINTS = 15;    // minimum tracked points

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
  ctx.font = `bold ${Math.round(r * 1.1)}px "Fredoka",sans-serif`;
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
    // Path-based validation refs
    const userPointsRef = useRef<Point[]>([]);

    const glyph = letterCase === 'upper' ? letter.toUpperCase() : letter.toLowerCase();

    // ── Build offscreen guide (full-opacity solid black letter) ─────────────
    const buildOffscreen = useCallback((W: number, H: number) => {
      const oc = document.createElement('canvas');
      oc.width = W; oc.height = H;
      const cx = oc.getContext('2d')!;
      const fontSize = letterCase === 'upper' ? Math.round(H * 0.68) : Math.round(H * 0.60);
      cx.font = `900 ${fontSize}px "Fredoka","Arial Rounded MT Bold",sans-serif`;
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
      ctx.font = `900 ${fontSize}px "Fredoka","Arial Rounded MT Bold",sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      // Soft fill (kids can see where to write)
      ctx.fillStyle = 'rgba(109,40,217,0.10)';
      ctx.fillText(glyph, W / 2, H * 0.50);

      // Dashed outline — the trace target
      ctx.strokeStyle = 'rgba(109,40,217,0.35)';
      ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      ctx.strokeText(glyph, W / 2, H * 0.50);
      ctx.setLineDash([]);

      // ── Build offscreen for pixel validation ──────────────────────────────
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
      clear: () => {
        // Reset semua state validasi
        userPointsRef.current = [];
        setAttempts(0);
        setHasDrawn(false);
        setIsDrawing(false);
        // Redraw guide (path points tetap sama karena glyph tidak berubah)
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
        }
        drawGuide();
      },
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
      // Track user points for path validation (new stroke)
      userPointsRef.current.push({ x: p.x, y: p.y });
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 20;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault(); if (!isDrawing) return;
      const c = canvasRef.current; if (!c) return;
      const ctx = c.getContext('2d'); if (!ctx) return;
      const p = getPos(e);
      // Track user points (sample every few pixels to avoid too many)
      const lastPoint = userPointsRef.current[userPointsRef.current.length - 1];
      if (!lastPoint || Math.abs(p.x - lastPoint.x) > 4 || Math.abs(p.y - lastPoint.y) > 4) {
        userPointsRef.current.push({ x: p.x, y: p.y });
      }
      ctx.lineTo(p.x, p.y); ctx.stroke();
    };

    const endDraw = () => setIsDrawing(false);

    // ── Validation (hybrid: pixel area + user point precision) ───────────────
    const validate = () => {
      const canvas = canvasRef.current;
      const oc = offscreenRef.current;
      if (!canvas || !oc) { onError?.('Coba lagi ya!'); return; }

      const userPoints = userPointsRef.current;

      if (userPoints.length < MIN_USER_POINTS) {
        onError?.('Teruskan! Gambarlah lebih banyak lagi!');
        return;
      }

      const W = canvas.width, H = canvas.height;

      // Get offscreen guide pixels (solid black filled letter)
      const octx = oc.getContext('2d')!;
      const guideData = octx.getImageData(0, 0, W, H).data;

      // Get current canvas pixels (user drawing)
      const ctx = canvas.getContext('2d')!;
      const currentData = ctx.getImageData(0, 0, W, H).data;

      // Count pixels: user strokes (orange) and which are inside the letter
      let userPixelCount = 0;
      let insideLetterCount = 0;

      for (let i = 0; i < currentData.length; i += 4) {
        const cR = currentData[i], cG = currentData[i + 1], cB = currentData[i + 2], cA = currentData[i + 3];
        // Detect orange user stroke pixels
        const isUserPixel = cA > 100 && cR > 180 && cG > 60 && cG < 200 && cB < 80;

        if (isUserPixel) {
          userPixelCount++;
          // Check if this pixel is inside the letter (guide has alpha > 30)
          if (guideData[i + 3] > 30) {
            insideLetterCount++;
          }
        }
      }

      // Must have drawn enough
      if (userPixelCount < 500) {
        onError?.('Teruskan! Gambarlah lebih banyak lagi! ✏️');
        return;
      }

      // Persentase gambar yang berada di dalam dan di luar huruf
      const persenDalam = Math.round((insideLetterCount / userPixelCount) * 100);
      const persenLuar = 100 - persenDalam;

      // Aturan:
      // - Minimal 77% di dalam huruf
      // - Maksimal 23% di luar huruf
      if (persenDalam >= 77 && persenLuar <= 23) {
        onComplete?.();
        return;
      }

      // Failed
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      // Setelah 4 percobaan, sedikit lebih longgar
      if (newAttempts >= 4 && persenDalam >= 60 && persenLuar <= 40) {
        onComplete?.();
        return;
      }

      // Feedback dengan persentase
      if (persenLuar > 50) {
        onError?.(`Terlalu banyak keluar garis! ${persenLuar}% di luar huruf. Ikuti garisnya ya!`);
      } else if (persenLuar > 23) {
        onError?.(`Hampir! ${persenLuar}% masih di luar garis. Maksimal 23%, coba lebih rapi!`);
      } else {
        onError?.(`Gambar lebih lengkap ya! Baru ${persenDalam}% di dalam huruf.`);
      }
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
