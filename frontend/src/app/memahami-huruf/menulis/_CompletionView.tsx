'use client';

import Image from 'next/image';
import { LCase } from './_storage';
import { Bee } from '@/components/Bee';

interface CompletionViewProps {
  letterCase: LCase;
  onRestart: () => void;
  onBackToSelect: () => void;
}

const caseLabels: Record<LCase, string> = {
  upper: 'huruf kapital',
  lower: 'huruf kecil',
  number: 'angka',
};

/** Celebration screen shown after the child completes all glyphs in a mode. */
export function CompletionView({ letterCase, onRestart, onBackToSelect }: CompletionViewProps) {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* Bees */}
      <Bee seed={0} size={52} />
      <Bee seed={1} size={52} />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <div className="text-[6rem] drop-shadow-2xl" style={{ animation: 'pop 0.3s ease-out' }}>🎉</div>

        <Image
          src="/assets/owl/owl_amazed.png"
          alt="owl"
          width={200}
          height={200}
          className="object-contain drop-shadow-2xl"
          priority
        />

        <div
          className="bg-white/95 rounded-3xl border-4 border-yellow-300 px-8 py-6 shadow-2xl text-center"
          style={{ maxWidth: 420, fontFamily: '"Fredoka", sans-serif' }}
        >
          <h2 className="text-2xl font-extrabold text-purple-700 mb-2">hebat sekali! 🌟</h2>
          <p className="text-gray-700 font-bold text-base">
            kamu sudah menyelesaikan semua {caseLabels[letterCase]}!
          </p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onRestart}
            className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
            style={{
              background: 'linear-gradient(135deg,#f59e0b,#d97706)',
              boxShadow: '0 5px 0 #92400e',
              fontFamily: '"Fredoka", sans-serif',
            }}
          >
            🔄 ulangi dari awal
          </button>

          <button
            onClick={onBackToSelect}
            className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
            style={{
              background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
              boxShadow: '0 5px 0 #4c1d95',
              fontFamily: '"Fredoka", sans-serif',
            }}
          >
            ← kembali
          </button>
        </div>
      </div>
    </div>
  );
}
