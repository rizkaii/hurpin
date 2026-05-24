'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getAllLetters } from '@/lib/letters';
import { markLetterLearned, getProgress } from '@/lib/progress';
import { speakLetter, speakWord } from '@/lib/sound';
import { LetterData } from '@/lib/types';

export default function BelajarPage() {
  const [view, setView] = useState<'menu' | 'huruf'>('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const allLetters = getAllLetters();
  const progress = getProgress();
  const selectedLetter = allLetters[currentIndex];

  const openHuruf = (idx = 0) => {
    setCurrentIndex(idx);
    markLetterLearned(allLetters[idx].letter);
    speakLetter(allLetters[idx].letter);
    setView('huruf');
  };

  const goNext = () => {
    const next = (currentIndex + 1) % allLetters.length;
    setCurrentIndex(next);
    markLetterLearned(allLetters[next].letter);
    speakLetter(allLetters[next].letter);
  };

  const goPrev = () => {
    const prev = (currentIndex - 1 + allLetters.length) % allLetters.length;
    setCurrentIndex(prev);
    markLetterLearned(allLetters[prev].letter);
    speakLetter(allLetters[prev].letter);
  };

  // ═══════════════════════════════════════════════
  // PANEL — Belajar Huruf Detail
  // ═══════════════════════════════════════════════
  if (view === 'huruf') {
    const isVowel = selectedLetter.category === 'vowel';
    const totalDots = 7;
    const activeDot = Math.min(Math.floor((currentIndex / allLetters.length) * totalDots), totalDots - 1);

    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
            <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
          </video>
        </div>

        {/* ── Header ── */}
        <div className="relative z-10 flex items-center justify-center pt-2 pb-1 px-4">
          <button
            onClick={() => setView('menu')}
            className="absolute left-4 w-10 h-10 bg-pink-500 hover:bg-pink-600 active:scale-95 rounded-full flex items-center justify-center text-white text-lg font-extrabold shadow-lg transition-all"
            style={{ boxShadow: '0 4px 0 #be185d' }}
          >
            ←
          </button>
          <div
            className="px-8 sm:px-10 py-2.5 rounded-full font-extrabold text-white text-base sm:text-lg shadow-lg"
            style={{ background: 'linear-gradient(135deg, #f472b6, #ec4899)', boxShadow: '0 4px 0 #be185d' }}
          >
            Belajar Huruf
          </div>
        </div>

        {/* ── Main area ── */}
        <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-3 sm:px-6 gap-3 sm:gap-5 pb-4">

          {/* Progress dots — horizontal on mobile, vertical on desktop */}
          <div className="flex sm:flex-col items-center gap-1.5 flex-shrink-0">
            <span className="text-xs font-extrabold text-white bg-black/20 px-2 py-0.5 rounded-full">
              {currentIndex + 1}/{allLetters.length}
            </span>
            <div className="flex sm:flex-col gap-1">
              {Array.from({ length: totalDots }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all ${i === activeDot ? 'w-3 h-3 bg-green-400 shadow-md' : 'w-2 h-2 bg-white/40'}`}
                />
              ))}
            </div>
          </div>

          {/* Center: main white card */}
          <div className="bg-white rounded-3xl shadow-2xl flex flex-col sm:flex-row overflow-hidden w-full"
            style={{ maxWidth: 520, minHeight: 240 }}>

            {/* LEFT: Ini huruf */}
            <div className="flex-1 flex flex-col items-center justify-between p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-gray-100">
              <p className="text-xs sm:text-sm font-extrabold text-gray-500 uppercase tracking-wide">Ini huruf</p>
              <div
                className={`font-extrabold leading-none select-none ${isVowel ? 'text-red-500' : 'text-blue-600'}`}
                style={{ fontSize: 'clamp(4rem, 12vw, 8rem)' }}
              >
                {selectedLetter.letter}
              </div>
              <button
                onClick={() => speakLetter(selectedLetter.letter)}
                className="w-11 h-11 bg-purple-600 hover:bg-purple-700 active:scale-95 rounded-full flex items-center justify-center text-white text-lg shadow-lg transition-all"
                style={{ boxShadow: '0 4px 0 #5b21b6' }}
              >
                🔊
              </button>
            </div>

            {/* RIGHT: Contohnya */}
            <div className="flex-1 flex flex-col items-center justify-between p-5 sm:p-6">
              <p className="text-xs sm:text-sm font-extrabold text-gray-500 uppercase tracking-wide">Contohnya</p>
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-center justify-center shadow-inner text-6xl sm:text-7xl">
                🖼️
              </div>
              <button
                onClick={() => speakWord(selectedLetter.word)}
                className="font-extrabold text-red-500 text-lg sm:text-2xl hover:scale-105 active:scale-95 transition-all"
              >
                <span className="text-red-600">{selectedLetter.letter}</span>
                {selectedLetter.word.slice(1)}
              </button>
            </div>
          </div>

          {/* Right: Owl + speech bubble — hidden on mobile */}
          <div className="hidden lg:flex flex-col items-start gap-0 flex-shrink-0">
            <div className="relative bg-white rounded-2xl border-2 border-purple-200 px-3 py-2 text-xs font-extrabold text-gray-700 shadow-md ml-2 mb-1">
              Ayo ulangi<br />bersama-sama!
              <div className="absolute -left-2 top-4 w-0 h-0 border-t-4 border-b-4 border-r-8 border-t-transparent border-b-transparent border-r-white" />
            </div>
            <Image
              src="/assets/owl/owl_teach_reading.png"
              alt="owl"
              width={110}
              height={110}
              className="object-contain drop-shadow-lg"
              loading="lazy"
            />
          </div>
        </div>

        {/* ── Prev / Next ── */}
        <div className="relative z-10 flex gap-3 px-4 pb-4 sm:pb-5 max-w-[520px] mx-auto w-full">
          <button
            onClick={goPrev}
            className="flex-1 py-3 bg-white text-pink-600 font-extrabold rounded-2xl border-2 border-pink-300 active:scale-95 transition-all shadow-md text-sm sm:text-base"
            style={{ boxShadow: '0 4px 0 #fbcfe8' }}
          >
            ← Sebelumnya
          </button>
          <button
            onClick={goNext}
            className="flex-1 py-3 text-white font-extrabold rounded-2xl active:scale-95 transition-all shadow-lg text-sm sm:text-base"
            style={{ background: 'linear-gradient(135deg,#f472b6,#ec4899)', boxShadow: '0 4px 0 #be185d' }}
          >
            Lanjut →
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════
  // PANEL — Menu Pilih Belajar
  // ═══════════════════════════════════════════════
  const menuItems = [
    {
      label: 'Belajar Huruf', desc: 'Kenali huruf a sampai z',
      icon: '📖', color: 'from-pink-400 to-rose-500', border: 'border-pink-200',
      action: () => openHuruf(0),
    },
    {
      label: 'Belajar Menulis', desc: 'Latihan menulis huruf',
      icon: '✏️', color: 'from-yellow-400 to-orange-400', border: 'border-yellow-200',
      href: '/menulis',
    },
    {
      label: 'Permainan Edukatif', desc: 'Main sambil belajar seru!',
      icon: '🎮', color: 'from-green-400 to-emerald-500', border: 'border-green-200',
      href: '/tebak',
    },
    {
      label: 'Tebak Huruf', desc: 'Coba tebak huruf yang tepat',
      icon: '🔍', color: 'from-sky-400 to-blue-500', border: 'border-sky-200',
      href: '/tebak',
    },
    {
      label: 'Tentang Hurpin', desc: 'Pelajari lebih lanjut',
      icon: 'ℹ️', color: 'from-indigo-400 to-purple-500', border: 'border-indigo-200',
      href: '/tentang',
    },
    {
      label: 'Progress Belajar', desc: 'Lihat pencapaianmu!',
      icon: '🏆', color: 'from-amber-400 to-red-400', border: 'border-amber-200',
      href: '/vokal',
    },
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg, #c4b5fd 0%, #a78bfa 40%, #8b5cf6 100%)' }}
    >
      {/* Decorative stars */}
      <div className="absolute top-6 left-8 text-yellow-300 text-2xl pointer-events-none">★</div>
      <div className="absolute top-10 right-16 text-green-400 text-xl pointer-events-none">★</div>
      <div className="absolute bottom-20 right-6 text-yellow-200 text-lg pointer-events-none">★</div>

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2">
        <Link
          href="/"
          className="w-10 h-10 bg-white/80 hover:bg-white active:scale-95 rounded-full flex items-center justify-center text-purple-700 font-extrabold shadow-md transition-all text-lg"
        >
          🏠
        </Link>
        <div
          className="font-extrabold text-gray-900 text-sm sm:text-base px-6 py-2 rounded-full shadow-lg"
          style={{ background: 'linear-gradient(135deg,#fde68a,#fbbf24)', boxShadow: '0 4px 0 #d97706' }}
        >
          Yuk, pilih menu belajar!
        </div>
        <div className="w-10" />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-3 sm:px-6 gap-4 sm:gap-6 pb-4">
        {/* Owl — hidden on mobile */}
        <div className="hidden sm:flex flex-col items-end gap-1 flex-shrink-0">
          <div className="relative bg-white rounded-2xl border-2 border-purple-200 px-3 py-2 text-sm font-extrabold text-gray-700 shadow-md mr-1">
            Pilih yang mana ya?
            <div className="absolute -bottom-2 right-5 w-3 h-3 bg-white border-b-2 border-r-2 border-purple-200 rotate-45" />
          </div>
          <Image
            src="/assets/owl/owl_learning_teach.png"
            alt="owl"
            width={130}
            height={130}
            className="object-contain"
            loading="lazy"
          />
        </div>

        {/* Menu grid — 2 cols on mobile, 3 cols on larger */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-[700px]">
          {menuItems.map((item) => {
            const card = (
              <div
                className={`group relative flex flex-col items-center justify-center gap-2 sm:gap-3 text-white font-extrabold p-4 sm:p-5 rounded-2xl transition-all hover:scale-105 active:scale-95 bg-gradient-to-br ${item.color} shadow-xl hover:shadow-2xl border-4 ${item.border} min-h-[130px] sm:min-h-[150px]`}
              >
                <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <span className="text-4xl sm:text-5xl relative z-10">{item.icon}</span>
                <span className="text-xs sm:text-sm text-center leading-tight relative z-10 font-extrabold">{item.label}</span>
                <span className="text-[10px] sm:text-xs text-center leading-tight relative z-10 opacity-80">{item.desc}</span>
              </div>
            );

            if ('action' in item && item.action) {
              return (
                <button key={item.label} onClick={item.action} className="text-left w-full">
                  {card}
                </button>
              );
            }
            return (
              <Link key={item.label} href={(item as { href: string }).href} className="block">
                {card}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
