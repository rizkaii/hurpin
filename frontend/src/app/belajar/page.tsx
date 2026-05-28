'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getAllLetters } from '@/lib/letters';
import { markLetterLearned } from '@/lib/progress';
import { speakWord } from '@/lib/sound';
import { triggerSync } from '@/lib/sync';

// Speak "{huruf} untuk {kata}" — cancel previous speech first
function speakLetterForWord(letter: string, word: string) {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const text = `${letter}, untuk ${word}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.75;
    utterance.pitch = 1.2;
    speechSynthesis.speak(utterance);
  }
}

// Cancel any ongoing speech
function stopSpeech() {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

export default function BelajarPage() {
  const [view, setView] = useState<'menu' | 'huruf'>('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const allLetters = getAllLetters();
  const selectedLetter = allLetters[currentIndex];

  const openHuruf = (idx = 0) => {
    setCurrentIndex(idx);
    markLetterLearned(allLetters[idx].letter);
    speakLetterForWord(allLetters[idx].letter, allLetters[idx].word);
    setView('huruf');
    triggerSync();
  };

  const goNext = () => {
    stopSpeech();
    const next = (currentIndex + 1) % allLetters.length;
    setCurrentIndex(next);
    markLetterLearned(allLetters[next].letter);
    speakLetterForWord(allLetters[next].letter, allLetters[next].word);
    triggerSync();
  };

  const goPrev = () => {
    stopSpeech();
    const prev = (currentIndex - 1 + allLetters.length) % allLetters.length;
    setCurrentIndex(prev);
    markLetterLearned(allLetters[prev].letter);
    speakLetterForWord(allLetters[prev].letter, allLetters[prev].word);
    triggerSync();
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

          {/* Progress dots */}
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
                onClick={() => speakLetterForWord(selectedLetter.letter, selectedLetter.word)}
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
                onClick={() => { stopSpeech(); speakWord(selectedLetter.word); }}
                className="font-extrabold text-red-500 text-lg sm:text-2xl hover:scale-105 active:scale-95 transition-all"
              >
                <span className="text-red-600">{selectedLetter.letter}</span>
                {selectedLetter.word.slice(1)}
              </button>
            </div>
          </div>

          {/* Right: Owl — hidden on mobile */}
          <div className="hidden lg:flex flex-col items-start gap-0 flex-shrink-0">
            <div className="relative bg-white rounded-2xl border-2 border-purple-200 px-3 py-2 text-xs font-extrabold text-gray-700 shadow-md ml-2 mb-1">
              Ayo ulangi<br />bersama-sama!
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
  // PANEL — Menu Belajar (2 pilihan)
  // ═══════════════════════════════════════════════
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2">
        <Link
          href="/"
          className="w-10 h-10 bg-white/80 hover:bg-white active:scale-95 rounded-full flex items-center justify-center text-purple-700 font-extrabold shadow-md transition-all text-lg"
        >
          🏠
        </Link>
        <div
          className="font-extrabold text-gray-900 text-sm sm:text-lg px-6 py-2 rounded-full shadow-lg"
          style={{ background: 'linear-gradient(135deg,#fde68a,#fbbf24)', boxShadow: '0 4px 0 #d97706' }}
        >
          Yuk, pilih menu belajar!
        </div>
        <div className="w-10" />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 sm:px-8 gap-6 sm:gap-10 pb-6">
        {/* Owl */}
        <div className="hidden sm:flex flex-col items-center gap-2 flex-shrink-0">
          <div className="bg-white rounded-2xl border-2 border-purple-200 px-4 py-2 text-sm font-extrabold text-gray-700 shadow-md">
            Mau belajar apa?
          </div>
          <Image
            src="/assets/owl/owl_learning_teach.png"
            alt="owl"
            width={200}
            height={200}
            className="object-contain drop-shadow-xl"
            loading="lazy"
          />
        </div>

        {/* 3 Menu Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {/* Belajar Huruf */}
          <button
            onClick={() => openHuruf(0)}
            className="group bg-gradient-to-br from-pink-400 to-rose-500 rounded-3xl shadow-2xl border-4 border-pink-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3 min-w-[140px]"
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
          </button>

          {/* Lengkapi Kata */}
          <Link
            href="/belajar/lengkapi"
            className="group bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl shadow-2xl border-4 border-green-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3 min-w-[140px]"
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
            className="group bg-gradient-to-br from-sky-400 to-blue-500 rounded-3xl shadow-2xl border-4 border-sky-200 transition-all hover:scale-105 active:scale-95 p-5 sm:p-6 flex flex-col items-center gap-3 min-w-[140px]"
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
        </div>
      </div>
    </div>
  );
}
