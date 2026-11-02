'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef } from 'react';

// ─── Bee component ────────────────────────────────────────────────────────────
// Each bee roams randomly across the screen with smooth curved movement.
// z-index = 2 → above background (0), below all UI content (10+).
function Bee({ seed }: { seed: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Randomised initial position
    let x = 10 + seed * 45; // 10% or 55%
    let y = 20 + seed * 30; // 20% or 50%
    let vx = (Math.random() - 0.5) * 0.25;
    let vy = (Math.random() - 0.5) * 0.25;
    let flipX = vx < 0; // face direction of travel
    let raf = 0;

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Gradually nudge velocity every few seconds for organic feel
    const nudgeTimer = setInterval(() => {
      vx += (Math.random() - 0.5) * 0.15;
      vy += (Math.random() - 0.5) * 0.15;
      // Clamp speed
      const speed = Math.sqrt(vx * vx + vy * vy);
      const maxSpeed = 0.3;
      if (speed > maxSpeed) { vx = (vx / speed) * maxSpeed; vy = (vy / speed) * maxSpeed; }
    }, 2000 + seed * 700);

    const tick = () => {
      x += vx;
      y += vy;

      // Bounce off edges (keep margin so bee stays fully onscreen)
      const mx = (el.offsetWidth / W()) * 100;
      const my = (el.offsetHeight / H()) * 100;
      if (x < mx)      { x = mx;      vx = Math.abs(vx); }
      if (x > 100 - mx){ x = 100-mx;  vx = -Math.abs(vx); }
      if (y < my)      { y = my;      vy = Math.abs(vy); }
      if (y > 100 - my){ y = 100-my;  vy = -Math.abs(vy); }

      // Face direction of travel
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
      clearInterval(nudgeTimer);
    };
  }, [seed]);

  return (
    <div
      ref={ref}
      className="absolute pointer-events-none"
      style={{
        zIndex: 2,
        transform: 'translate(-50%,-50%)',
        willChange: 'left, top',
      }}
    >
      <Image
        src="/assets/games/bee.png"
        alt="lebah"
        width={40}
        height={40}
        className="object-contain drop-shadow-md"
        style={{ animation: 'beeBob 0.6s ease-in-out infinite alternate' }}
        priority
      />
    </div>
  );
}

// ─── Card data ────────────────────────────────────────────────────────────────
const MENU = [
  {
    href: '/memahami-huruf/mengenal',
    icon: '/assets/icon/mengenali_huruf.png',
    label: 'Mengenal Huruf',
    desc: 'Temukan huruf dalam grid 3×3',
  },
  {
    href: '/memahami-huruf/menulis',
    icon: '/assets/icon/menulis_kata.png',
    label: 'Belajar Menulis',
    desc: 'Belajar menulis huruf dan kata',
  },
  {
    href: '/memahami-huruf/membaca',
    icon: '/assets/icon/membaca_huruf.png',
    label: 'Belajar Membaca',
    desc: 'Belajar membaca huruf dan kata',
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MemahamiHurufPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">

      {/* ── Background (z-0) ──────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/background.png"
          alt="background"
          fill
          className="object-cover object-bottom"
          priority
        />
      </div>

      {/* ── Bees (z-2, above bg, below UI) ───────────────────────────────── */}
      <Bee seed={0} />
      <Bee seed={1} />

      {/* ── Header (z-10) ─────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 5px 0 #b45309' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #d97706', fontFamily: '"Fredoka", sans-serif' }}
          >
            <Image src="/assets/icon/memahami_huruf.png" alt="memahami huruf" width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6" />
            Memahami Huruf
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* ── Main content (z-10) ──────────────────────────────────────────── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 pb-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-10 w-full max-w-4xl">

          {/* Owl mascot */}
          <div className="flex-shrink-0 pointer-events-none">
            <Image
              src="/assets/owl/owl_learning_teach.png"
              alt="Hurpin Owl"
              width={360}
              height={360}
              className="object-contain drop-shadow-2xl w-[120px] h-[120px] sm:w-[280px] sm:h-[280px] lg:w-[360px] lg:h-[360px]"
              priority
              style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.18))' }}
            />
          </div>

          {/* Menu cards */}
          <div className="flex flex-col gap-5 sm:gap-6">
            {MENU.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex items-center gap-4 sm:gap-6 font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl p-5 sm:p-6 w-full max-w-md overflow-hidden"
                style={{ fontFamily: '"Fredoka", sans-serif' }}
              >
                {/* Card background — uses background.png cropped + frosted overlay */}
                <div className="absolute inset-0 z-0 rounded-3xl overflow-hidden">
                  <Image
                    src="/assets/background.png"
                    alt=""
                    fill
                    className="object-cover object-bottom scale-110"
                    aria-hidden="true"
                  />
                  {/* Frosted white overlay so text is readable */}
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]" />
                  {/* Subtle hover shimmer */}
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  {/* Bottom border colour accent */}
                  <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-yellow-400 via-orange-300 to-yellow-400 opacity-80" />
                </div>

                {/* Icon */}
                <Image
                  src={item.icon}
                  alt={item.label}
                  width={100}
                  height={100}
                  className="object-contain relative z-10 transform group-hover:scale-110 transition-transform drop-shadow-md w-[70px] h-[70px] sm:w-[100px] sm:h-[100px]"
                />

                {/* Text */}
                <div className="relative z-10 flex-1">
                  <h2 className="text-xl sm:text-2xl mb-1 text-gray-800 drop-shadow-sm">{item.label}</h2>
                  <p className="text-sm sm:text-base text-gray-600">{item.desc}</p>
                </div>

                {/* Arrow */}
                <div className="relative z-10 text-2xl sm:text-3xl text-amber-500">→</div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bee bob animation ─────────────────────────────────────────────── */}
      <style>{`
        @keyframes beeBob {
          from { transform: translateY(0px) rotate(-4deg); }
          to   { transform: translateY(-5px) rotate(4deg); }
        }
      `}</style>
    </div>
  );
}
