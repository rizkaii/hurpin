'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { getAllLetters, type LetterData } from '@/lib/letters';
import { speakLetter } from '@/lib/sound';
import { Bee } from '@/components/Bee';

type View = 'menu' | 'learning';
type LetterDataWithExample = LetterData & { example?: string };

export default function MembacaPage() {
  const [view, setView] = useState<View>('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLetterPicker, setShowLetterPicker] = useState(false);

  const allLetters = getAllLetters();
  const currentLetter = allLetters[currentIndex] as LetterDataWithExample;

  useEffect(() => {
    if (view === 'learning' && currentLetter) {
      speakLetter(currentLetter.letter);
    }
  }, [view, currentLetter, currentIndex]);

  const handleStart = () => {
    setCurrentIndex(0);
    setView('learning');
  };

  const handleContinue = () => {
    // Load saved progress from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('hurpin_membaca_index');
      if (saved) {
        const idx = parseInt(saved, 10);
        setCurrentIndex(isNaN(idx) ? 0 : Math.min(idx, allLetters.length - 1));
      }
    }
    setView('learning');
  };

  const handleSelectLetter = (index: number) => {
    setCurrentIndex(index);
    setShowLetterPicker(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hurpin_membaca_index', index.toString());
    }
  };

  const handleNext = () => {
    if (currentIndex < allLetters.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      if (typeof window !== 'undefined') {
        localStorage.setItem('hurpin_membaca_index', nextIndex.toString());
      }
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      if (typeof window !== 'undefined') {
        localStorage.setItem('hurpin_membaca_index', prevIndex.toString());
      }
    }
  };

  const handlePlaySound = () => {
    if (currentLetter) {
      speakLetter(currentLetter.letter);
    }
  };

  const handleBack = () => {
    setView('menu');
    setShowLetterPicker(false);
  };

  if (view === 'menu') {
    // Check if there's saved progress
    const hasSavedProgress = typeof window !== 'undefined' && localStorage.getItem('hurpin_membaca_index');
    const savedIndex = hasSavedProgress ? parseInt(localStorage.getItem('hurpin_membaca_index') || '0', 10) : 0;

    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
        </div>

        {/* Bees */}
        <Bee seed={0} size={52} />
        <Bee seed={1} size={52} />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
          <Link
            href="/memahami-huruf"
            className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
            style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 5px 0 #b45309' }}
          >
            ←
          </Link>

          <div className="relative flex items-center justify-center">
            <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <div
              className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg,#fb923c,#f97316)', boxShadow: '0 6px 0 #ea580c' }}
            >
              <Image src="/assets/icon/membaca_huruf.png" alt="membaca" width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6" />
              Belajar Membaca
            </div>
          </div>

          <div className="w-10 sm:w-[52px]" />
        </div>

        {/* Main content */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 pb-8">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 w-full max-w-4xl">
            
            {/* Owl mascot */}
            <div className="flex-shrink-0 pointer-events-none">
              <Image
                src="/assets/owl/owl_teach_reading.png"
                alt="Hurpin Owl"
                width={320}
                height={320}
                className="object-contain drop-shadow-2xl w-[110px] h-[110px] sm:w-[260px] sm:h-[260px] lg:w-[320px] lg:h-[320px]"
                priority
                style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.18))' }}
              />
            </div>

            {/* Menu cards */}
            <div className="flex flex-col gap-5 w-full max-w-sm">
              <motion.button
                onClick={handleStart}
                className="group relative flex items-center gap-4 sm:gap-5 bg-gradient-to-br from-green-400 to-emerald-500 text-white font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl border-4 border-green-200 p-5 sm:p-6"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
                  🆕
                </div>
                <div className="relative z-10 flex-1 text-left">
                  <h2 className="text-xl sm:text-2xl mb-1">Mulai dari Awal</h2>
                  <p className="text-sm sm:text-base opacity-90">Belajar dari huruf a</p>
                </div>
                <div className="relative z-10 text-2xl sm:text-3xl">→</div>
              </motion.button>

              {hasSavedProgress && savedIndex > 0 && (
                <motion.button
                  onClick={handleContinue}
                  className="group relative flex items-center gap-4 sm:gap-5 bg-gradient-to-br from-blue-400 to-indigo-500 text-white font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl border-4 border-blue-200 p-5 sm:p-6"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 bg-white/30 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl">
                    ▶️
                  </div>
                  <div className="relative z-10 flex-1 text-left">
                    <h2 className="text-xl sm:text-2xl mb-1">Lanjutkan</h2>
                    <p className="text-sm sm:text-base opacity-90">Dari huruf {allLetters[savedIndex]?.letter} ({savedIndex + 1}/{allLetters.length})</p>
                  </div>
                  <div className="relative z-10 text-2xl sm:text-3xl">→</div>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Learning view
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* Bees */}
      <Bee seed={0} size={52} />
      <Bee seed={1} size={52} />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <button
          onClick={handleBack}
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 5px 0 #b45309' }}
        >
          ←
        </button>

        <div className="relative flex items-center justify-center">
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fb923c,#f97316)', boxShadow: '0 6px 0 #ea580c' }}
          >
            Belajar Huruf A - Z
          </div>
        </div>

        <button
          onClick={() => setShowLetterPicker(!showLetterPicker)}
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 5px 0 #6d28d9' }}
          title="Pilih huruf"
        >
          ⋮
        </button>
      </div>

      {/* Letter picker overlay */}
      <AnimatePresence>
        {showLetterPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowLetterPicker(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-extrabold text-gray-800">Pilih Huruf</h3>
                <button
                  onClick={() => setShowLetterPicker(false)}
                  className="text-3xl text-gray-400 hover:text-gray-600 w-10 h-10 flex items-center justify-center"
                >
                  ×
                </button>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 sm:gap-3">
                {allLetters.map((letter, idx) => (
                  <button
                    key={letter.letter}
                    onClick={() => handleSelectLetter(idx)}
                    className={`aspect-square rounded-xl font-extrabold text-2xl sm:text-3xl transition-all hover:scale-110 active:scale-95 ${
                      idx === currentIndex
                        ? 'bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg'
                        : idx < currentIndex
                        ? 'bg-green-100 text-green-700 border-2 border-green-300'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {letter.letter}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main learning area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-8 gap-6">
        {/* Progress indicator */}
        <div className="flex items-center gap-2 overflow-x-auto max-w-full px-4">
          {allLetters.slice(Math.max(0, currentIndex - 3), Math.min(allLetters.length, currentIndex + 4)).map((letter, relIdx) => {
            const idx = Math.max(0, currentIndex - 3) + relIdx;
            return (
              <div
                key={letter.letter}
                className={`flex-shrink-0 w-2 h-2 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'bg-orange-500 w-3 h-3'
                    : idx < currentIndex
                    ? 'bg-orange-300'
                    : 'bg-white/50'
                }`}
              />
            );
          })}
        </div>

        {/* Letter display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white/95 rounded-3xl shadow-2xl border-4 border-orange-200 p-8 sm:p-12 flex flex-col items-center gap-6 min-w-[280px] sm:min-w-[400px]"
          >
            {/* Letter - huruf kecil */}
            <div className="text-[120px] sm:text-[180px] font-extrabold text-orange-500 leading-none">
              {currentLetter?.letter}
            </div>

            {/* Sound button */}
            <button
              onClick={handlePlaySound}
              className="bg-gradient-to-br from-orange-400 to-red-500 text-white font-extrabold px-8 py-4 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-3 text-xl"
            >
              🔊 Dengar Suara
            </button>

            {/* Example word - only shown if example field exists in data */}
            {currentLetter?.example && (
              <div className="text-center">
                <p className="text-gray-600 text-sm mb-1">Contoh kata:</p>
                <p className="text-2xl font-extrabold text-orange-600">{currentLetter.example}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="bg-gradient-to-br from-gray-400 to-gray-500 text-white font-extrabold px-6 py-3 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            ← Sebelumnya
          </button>

          <span className="text-white font-extrabold text-lg bg-orange-500/80 px-4 py-2 rounded-full">
            {currentIndex + 1} / {allLetters.length}
          </span>

          <button
            onClick={handleNext}
            disabled={currentIndex === allLetters.length - 1}
            className="bg-gradient-to-br from-orange-400 to-red-500 text-white font-extrabold px-6 py-3 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Selanjutnya →
          </button>
        </div>
      </div>
    </div>
  );
}

