'use client';

import Link from 'next/link';
import BubbleGameContainer from '@/components/BubbleGame/GameContainer';

export default function GelembungPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background video — sama dengan halaman lain */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header — gaya selaras dengan halaman menulis */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/belajar"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#0891b2,#0e7490)', boxShadow: '0 5px 0 #155e75' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)', boxShadow: '0 6px 0 #155e75', fontFamily: '"Nunito", sans-serif' }}
          >
            🫧 Hitung Gelembung
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* Game */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <BubbleGameContainer />
      </div>
    </div>
  );
}
