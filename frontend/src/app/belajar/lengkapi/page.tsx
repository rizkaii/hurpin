'use client';

import Link from 'next/link';
import GameContainer from '@/components/WordGame/GameContainer';

export default function LengkapiKataPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background video */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/belajar"
          className="w-11 h-11 flex items-center justify-center rounded-2xl text-white font-extrabold text-xl shadow-xl transition-all active:scale-90 hover:brightness-110"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div
          className="px-6 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-lg sm:text-2xl shadow-xl"
          style={{ background: 'linear-gradient(135deg,#f472b6,#ec4899)', boxShadow: '0 6px 0 #be185d', fontFamily: '"Nunito", sans-serif' }}
        >
          Lengkapi Kata
        </div>

        <div className="w-11" />
      </div>

      {/* Game area */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-4 overflow-y-auto">
        <GameContainer />
      </div>

      {/* Custom animation styles */}
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes bounce-in {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
