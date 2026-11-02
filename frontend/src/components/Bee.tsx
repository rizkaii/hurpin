'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

/**
 * A small bee that roams freely across the screen with organic random movement.
 * - z-index: 2  → above background, below all UI (which sits at z-10+)
 * - Bounces off screen edges so it stays fully visible at all times.
 * - `seed` (0 or 1) gives each bee a distinct starting position and timing.
 * - `size` controls the rendered image size (default 56px, scales on mobile).
 */
export function Bee({ seed, size = 56 }: { seed: number; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // ── Staggered starting positions ─────────────────────────────────────
    let x = seed === 0 ? 12 : 62;  // percent of viewport width
    let y = seed === 0 ? 30 : 55;  // percent of viewport height
    let vx = (seed === 0 ? 0.18 : -0.14) + (Math.random() - 0.5) * 0.05;
    let vy = (seed === 0 ? 0.10 : -0.16) + (Math.random() - 0.5) * 0.05;
    let flipX = vx < 0;
    let raf = 0;

    // ── Nudge velocity periodically for organic, wandering feel ──────────
    const nudgeInterval = setInterval(() => {
      vx += (Math.random() - 0.5) * 0.12;
      vy += (Math.random() - 0.5) * 0.12;
      const speed = Math.hypot(vx, vy);
      const max = 0.28;
      if (speed > max) { vx = (vx / speed) * max; vy = (vy / speed) * max; }
    }, 2200 + seed * 800);

    const tick = () => {
      x += vx;
      y += vy;

      // Margin so bee stays fully on screen (size as % of viewport)
      const mxPct = (size / window.innerWidth) * 100 * 0.6;
      const myPct = (size / window.innerHeight) * 100 * 0.6;

      if (x < mxPct)       { x = mxPct;       vx =  Math.abs(vx); }
      if (x > 100 - mxPct) { x = 100 - mxPct; vx = -Math.abs(vx); }
      if (y < myPct)       { y = myPct;       vy =  Math.abs(vy); }
      if (y > 100 - myPct) { y = 100 - myPct; vy = -Math.abs(vy); }

      // Flip bee to face direction of travel
      const newFlip = vx < 0;
      if (newFlip !== flipX) {
        flipX = newFlip;
        el.style.transform = `translate(-50%,-50%) scaleX(${flipX ? -1 : 1})`;
      }

      el.style.left = x + '%';
      el.style.top  = y + '%';
      raf = requestAnimationFrame(tick);
    };

    el.style.left = x + '%';
    el.style.top  = y + '%';
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(nudgeInterval);
    };
  }, [seed, size]);

  return (
    <>
      <div
        ref={ref}
        className="absolute pointer-events-none"
        style={{ zIndex: 2, transform: 'translate(-50%,-50%)', willChange: 'left, top' }}
      >
        <Image
          src="/assets/games/bee.png"
          alt=""
          width={size}
          height={size}
          className="object-contain drop-shadow-md"
          style={{ animation: 'beeBob 0.55s ease-in-out infinite alternate' }}
          priority
        />
      </div>
      {/* Keyframe injected once per Bee; harmless duplicate since identical */}
      <style>{`
        @keyframes beeBob {
          from { transform: translateY(0px)  rotate(-5deg); }
          to   { transform: translateY(-6px) rotate(5deg);  }
        }
      `}</style>
    </>
  );
}
