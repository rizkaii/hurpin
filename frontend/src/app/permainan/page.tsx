'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function PermainanPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">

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
            style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', boxShadow: '0 6px 0 #14532d', fontFamily: '"Fredoka", sans-serif' }}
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

        {/* Game Cards — 5 items */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 max-w-[700px]">
          {/* Belajar Huruf */}
          <Link
            href="/belajar/huruf"
            className="group bg-gradient-to-br from-pink-400 to-rose-500 rounded-3xl shadow-2xl border-4 border-pink-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3"
            style={{ boxShadow: '0 8px 0 #be185d' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center">
              <Image
                src="/assets/icon/reading_learn.png"
                alt="Belajar Huruf"
                width={70}
                height={70}
                className="object-contain w-[50px] h-[50px] sm:w-[70px] sm:h-[70px] group-hover:scale-110 transition-transform"
              />
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-sm sm:text-base">Belajar Huruf</p>
              <p className="text-[10px] sm:text-xs text-white/80 mt-0.5">Kenali huruf A-Z</p>
            </div>
          </Link>

          {/* Lengkapi Kata */}
          <Link
            href="/belajar/lengkapi"
            className="group bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl shadow-2xl border-4 border-green-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3"
            style={{ boxShadow: '0 8px 0 #14532d' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
              🧩
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-sm sm:text-base">Lengkapi Kata</p>
              <p className="text-[10px] sm:text-xs text-white/80 mt-0.5">Susun huruf jadi kata</p>
            </div>
          </Link>

          {/* Tebak Huruf */}
          <Link
            href="/tebak"
            className="group bg-gradient-to-br from-sky-400 to-blue-500 rounded-3xl shadow-2xl border-4 border-sky-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3"
            style={{ boxShadow: '0 8px 0 #1e40af' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
              🔤
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-sm sm:text-base">Tebak Huruf</p>
              <p className="text-[10px] sm:text-xs text-white/80 mt-0.5">Tebak huruf yang tepat</p>
            </div>
          </Link>

          {/* Hitung Gelembung */}
          <Link
            href="/belajar/gelembung"
            className="group bg-gradient-to-br from-cyan-400 to-teal-500 rounded-3xl shadow-2xl border-4 border-cyan-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3"
            style={{ boxShadow: '0 8px 0 #0f766e' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
              🫧
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-sm sm:text-base">Hitung Gelembung</p>
              <p className="text-[10px] sm:text-xs text-white/80 mt-0.5">Pecahkan yang benar</p>
            </div>
          </Link>

          {/* Kereta Suku Kata */}
          <Link
            href="/permainan/kereta"
            className="group bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl shadow-2xl border-4 border-amber-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3"
            style={{ boxShadow: '0 8px 0 #92400e' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
              🚂
            </div>
            <div className="text-center">
              <p className="font-extrabold text-white text-sm sm:text-base">Kereta Suku Kata</p>
              <p className="text-[10px] sm:text-xs text-white/80 mt-0.5">Susun suku kata</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
