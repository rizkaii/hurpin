'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getAllLetters } from '@/lib/letters';
import { markLetterLearned, getProgress, toSyncPayload } from '@/lib/progress';
import { triggerSync } from '@/lib/sync';
import { syncProgress } from '@/lib/api';
import { getToken, getActiveChildId } from '@/lib/auth';
import { speakWord, speakSentence, cancelSpeech } from '@/lib/sound';

function speakLetterForWord(letter: string, word: string) {
  speakSentence(`${letter}, untuk ${word}`);
}

function stopSpeech() {
  cancelSpeech();
}

export default function HurufPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const allLetters = getAllLetters();
  const selectedLetter = allLetters[currentIndex];
  const isVowel = selectedLetter.category === 'vowel';
  const totalDots = 7;
  const activeDot = Math.min(Math.floor((currentIndex / allLetters.length) * totalDots), totalDots - 1);

  function pushProgress() {
    const token = getToken();
    const childId = getActiveChildId();
    if (token && childId) {
      syncProgress(token, childId, toSyncPayload(getProgress())).catch(() => {});
    } else {
      triggerSync();
    }
  }

  const goNext = () => {
    stopSpeech();
    const next = (currentIndex + 1) % allLetters.length;
    setCurrentIndex(next);
    markLetterLearned(allLetters[next].letter);
    pushProgress();
    speakLetterForWord(allLetters[next].letter, allLetters[next].word);
  };

  const goPrev = () => {
    stopSpeech();
    const prev = (currentIndex - 1 + allLetters.length) % allLetters.length;
    setCurrentIndex(prev);
    markLetterLearned(allLetters[prev].letter);
    pushProgress();
    speakLetterForWord(allLetters[prev].letter, allLetters[prev].word);
  };

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-center pt-2 pb-1 px-4">
        <Link
          href="/permainan"
          className="absolute left-4 w-10 h-10 bg-pink-500 hover:bg-pink-600 active:scale-95 rounded-full flex items-center justify-center text-white text-lg font-extrabold shadow-lg transition-all"
          style={{ boxShadow: '0 4px 0 #be185d' }}
        >
          ←
        </Link>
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
