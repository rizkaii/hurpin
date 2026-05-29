'use client';

import Link from 'next/link';
import TrainGameContainer from '@/components/TrainGame/GameContainer';

export default function KeretaPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background video */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/permainan"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#d97706,#b45309)', boxShadow: '0 5px 0 #78350f' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Nunito", sans-serif' }}
          >
            🚂 Kereta Suku Kata
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* Game */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <TrainGameContainer />
      </div>
    </div>
  );
}
