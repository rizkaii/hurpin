'use client';

import {
  useRef, useState, useEffect, useCallback,
  forwardRef, useImperativeHandle,
} from 'react';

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

// ══════════════════════════════════════════════════════════════════════════════
const TracingCanvas = forwardRef<TracingCanvasHandle, TracingCanvasProps>(
  ({ letter, letterCase, onComplete, onError }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);

    // ── Draw blank canvas (lembar kosong - no guides at all) ───
    const drawGuide = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;

      ctx.clearRect(0, 0, W, H);

      // Lembar kosong - tidak ada guide sama sekali
      // Hanya background putih bersih

      setHasDrawn(false);
    }, []);

    useEffect(() => { drawGuide(); }, [drawGuide]);

    // ── Expose clear / check ─────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      clear: () => {
        // Reset semua state
        setHasDrawn(false);
        setIsDrawing(false);
        // Redraw blank canvas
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
        if (!hasDrawn) { onError?.('yuk, mulai menggambar dulu!'); return; }
        // Auto-berhasil - tidak ada validasi
        onComplete?.();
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
