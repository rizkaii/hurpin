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

      {/* ── Header banner ── */}
      <div
        className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#16a34a,#15803d)', boxShadow: '0 4px 0 #14532d' }}
      >
        <Link
          href="/"
          className="w-10 h-10 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all flex-shrink-0"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-base sm:text-xl">
          🎮 Permainan
        </span>
        <div className="w-10 flex-shrink-0" />
      </div>

      {/* ── Main — Coming Soon ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 gap-6">
        <Image
          src="/assets/owl/owl_thinking.png"
          alt="owl"
          width={200}
          height={200}
          className="object-contain drop-shadow-xl"
        />
        <div className="bg-white/90 backdrop-blur rounded-3xl shadow-2xl border-4 border-green-200 px-8 py-6 text-center max-w-sm">
          <p className="font-extrabold text-2xl text-gray-800 mb-2">🚧 Segera Hadir!</p>
          <p className="text-sm text-gray-600">Permainan seru sedang disiapkan. Tunggu ya!</p>
        </div>
      </div>
    </div>
  );
}
