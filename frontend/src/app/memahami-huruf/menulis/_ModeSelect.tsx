'use client';

import Image from 'next/image';
import Link from 'next/link';
import { LCase, numberList } from './_storage';
import type { LetterData } from '@/lib/types';
import { Bee } from '@/components/Bee';

interface ModeSelectProps {
  allLetters: LetterData[];
  savedLower: number;
  savedUpper: number;
  savedNumber: number;
  onSelect: (lc: LCase) => void;
}

/** Three-card layout where the child picks: numbers, lowercase, or uppercase. */
export function ModeSelect({ allLetters, savedLower, savedUpper, savedNumber, onSelect }: ModeSelectProps) {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* Bees */}
      <Bee seed={0} size={52} />
      <Bee seed={1} size={52} />
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/memahami-huruf"
          className="w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center rounded-2xl text-white font-extrabold text-xl sm:text-2xl shadow-xl transition-all active:scale-90 hover:brightness-110"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-6 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-lg sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Fredoka", sans-serif' }}
          >
            belajar menulis
          </div>
        </div>

        <Image src="/assets/logo_fix.png" alt="hurpin" width={90} height={36} className="object-contain hidden sm:block" />
        <div className="sm:hidden w-11" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 sm:px-6 min-h-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-8">
          <div className="flex flex-col items-center gap-2 sm:gap-3 flex-shrink-0">
            <div
              className="bg-white/90 rounded-2xl border-2 border-purple-200 px-4 sm:px-5 py-2 sm:py-2.5 shadow-xl font-extrabold text-gray-700 text-center text-xs sm:text-base shrink-0"
              style={{ fontFamily: '"Fredoka", sans-serif' }}
            >
              mau latihan<br />huruf apa?
            </div>
            <Image
              src="/assets/owl/owl_draw_teach.png"
              alt="owl"
              width={280}
              height={280}
              className="object-contain drop-shadow-2xl w-[180px] h-[180px] sm:w-[240px] sm:h-[240px] lg:w-[280px] lg:h-[280px]"
              style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))' }}
              priority
            />
          </div>

          <div className="flex flex-col gap-3 sm:gap-5 flex-shrink-0 w-full max-w-[360px] sm:max-w-none sm:-ml-4 lg:-ml-19">
            <p
              className="text-center font-extrabold text-gray-800 text-sm sm:text-xl drop-shadow-sm px-2"
              style={{ fontFamily: '"Fredoka", sans-serif' }}
            >
              pilih jenis huruf yang ingin dipelajari:
            </p>

            <div className="flex flex-row gap-3 sm:gap-5 lg:gap-6 justify-center px-0 sm:px-0">
              <ModeCard
                kind="number"
                glyph="1"
                label="angka"
                range="0 - 9"
                accent="green"
                savedIndex={savedNumber}
                total={numberList.length}
                continueLabel={savedNumber > 0 ? `lanjut angka ${numberList[savedNumber] ?? '0'} (${savedNumber + 1}/${numberList.length})` : null}
                onSelect={onSelect}
              />
              <ModeCard
                kind="lower"
                glyph="a"
                label="huruf kecil"
                range="a - z"
                accent="yellow"
                savedIndex={savedLower}
                total={allLetters.length}
                continueLabel={savedLower > 0 ? `lanjut huruf ${allLetters[savedLower]?.letter ?? 'a'} (${savedLower + 1}/${allLetters.length})` : null}
                onSelect={onSelect}
              />
              <ModeCard
                kind="upper"
                glyph="A"
                label="huruf kapital"
                range="A - Z"
                accent="blue"
                savedIndex={savedUpper}
                total={allLetters.length}
                continueLabel={savedUpper > 0 ? `lanjut huruf ${allLetters[savedUpper]?.letter.toUpperCase() ?? 'A'} (${savedUpper + 1}/${allLetters.length})` : null}
                onSelect={onSelect}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ModeCardProps {
  kind: LCase;
  glyph: string;
  label: string;
  range: string;
  accent: 'green' | 'yellow' | 'blue';
  savedIndex: number;
  total: number;
  continueLabel: string | null;
  onSelect: (lc: LCase) => void;
}

const accentStyles = {
  green: {
    border: 'border-green-300',
    hover: 'hover:bg-green-50',
    glyph: 'text-green-700',
    chip: 'text-green-600 bg-green-100',
    button: { background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 3px 0 #14532d' },
    cardShadow: '0 8px 0 #16a34a',
  },
  yellow: {
    border: 'border-yellow-300',
    hover: 'hover:bg-yellow-50',
    glyph: 'text-purple-700',
    chip: 'text-green-600 bg-green-100',
    button: { background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 3px 0 #4c1d95' },
    cardShadow: '0 8px 0 #d97706',
  },
  blue: {
    border: 'border-blue-300',
    hover: 'hover:bg-blue-50',
    glyph: 'text-blue-700',
    chip: 'text-blue-600 bg-blue-100',
    button: { background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', boxShadow: '0 3px 0 #1e3a8a' },
    cardShadow: '0 8px 0 #2563eb',
  },
} as const;

function ModeCard({ kind, glyph, label, range, accent, savedIndex, onSelect }: ModeCardProps) {
  const s = accentStyles[accent];
  return (
    <button
      onClick={() => onSelect(kind)}
      className={`group bg-white ${s.hover} active:scale-95 rounded-xl sm:rounded-2xl shadow-lg border-2 sm:border-3 ${s.border} transition-all p-3 sm:p-4 flex flex-col items-center justify-between gap-1 sm:gap-2 w-[90px] sm:w-[140px] lg:w-[160px] h-[120px] sm:h-[180px] lg:h-[200px]`}
      style={{ boxShadow: s.cardShadow }}
    >
      <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1 flex-1">
        <span
          className={`${s.glyph} font-extrabold leading-none select-none text-[28px] sm:text-[48px] lg:text-[56px] shrink-0`}
          style={{ fontFamily: '"Fredoka", sans-serif' }}
        >
          {glyph}
        </span>
        <span className="font-extrabold text-gray-700 text-[9px] sm:text-sm lg:text-base leading-tight text-center mt-0.5 sm:mt-1">{label}</span>
        <span className="text-[7px] sm:text-[10px] text-gray-500 font-semibold hidden sm:inline">{range}</span>
      </div>

      <div
        className="w-full px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-white font-extrabold text-[8px] sm:text-xs transition-transform group-hover:scale-105"
        style={s.button}
      >
        {savedIndex > 0 ? 'lanjut!' : 'pilih!'}
      </div>
    </button>
  );
}
