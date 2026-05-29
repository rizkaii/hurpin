'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function PermainanPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 5px 0 #14532d' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-6 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-lg sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', boxShadow: '0 6px 0 #14532d', fontFamily: '"Nunito", sans-serif' }}
          >
            🎮 Permainan
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 sm:px-8 gap-6 sm:gap-10 pb-6">
        {/* Owl */}
        <div className="hidden sm:flex flex-col items-center gap-2 flex-shrink-0">
          <div className="bg-white rounded-2xl border-2 border-green-200 px-4 py-2 text-sm font-extrabold text-gray-700 shadow-md">
            Mau main apa?
          </div>
          <Image
            src="/assets/owl/owl_looking.png"
            alt="owl"
            width={200}
            height={200}
            className="object-contain drop-shadow-xl"
            loading="lazy"
          />
        </div>

        {/* Game Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          {/* Hitung Gelembung */}
          <Link
            href="/belajar/gelembung"
            className="group bg-gradient-to-br from-cyan-400 to-teal-500 rounded-3xl shadow-2xl border-4 border-cyan-200 transition-all hover:scale-105 active:scale-95 p-6 sm:p-8 flex flex-col items-center gap-4 min-w-[200px]"
            style={{ boxShadow: '0 8px 0 #0f766e' }}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/30 rounded-2xl flex items-center justify-center text-5xl sm:text-6xl">
              🫧
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-lg sm:text-xl">Hitung Gelembung</p>
              <p className="text-xs sm:text-sm text-white/80 mt-1">Pecahkan gelembung yang benar</p>
            </div>
          </Link>

          {/* Kereta Suku Kata */}
          <Link
            href="/permainan/kereta"
            className="group bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl shadow-2xl border-4 border-amber-200 transition-all hover:scale-105 active:scale-95 p-6 sm:p-8 flex flex-col items-center gap-4 min-w-[200px]"
            style={{ boxShadow: '0 8px 0 #92400e' }}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/30 rounded-2xl flex items-center justify-center text-5xl sm:text-6xl">
              🚂
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-lg sm:text-xl">Kereta Suku Kata</p>
              <p className="text-xs sm:text-sm text-white/80 mt-1">Susun suku kata jadi kata</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
