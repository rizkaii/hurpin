'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import ReadingGame from '@/components/ReadingGame/ReadingGame';

type View = 'menu' | 'playing';

const LEVELS = [
  { id: 1, title: 'Kata Pendek', desc: '2 suku kata', icon: '/assets/icon/kata_pendek.png', color: '#10b981', shadow: '#059669', words: 5 },
  { id: 2, title: 'Kata Sedang', desc: '2-3 suku kata', icon: '/assets/icon/kata_sedang.png', color: '#0891b2', shadow: '#0e7490', words: 5 },
  { id: 3, title: 'Kata Panjang', desc: '3+ suku kata', icon: '/assets/icon/kata_panjang.png', color: '#7c3aed', shadow: '#5b21b6', words: 5 },
];

export default function BelajarPage() {
  const [view, setView] = useState<View>('menu');
  const [selectedLevel, setSelectedLevel] = useState(1);

  const startLevel = (level: number) => {
    setSelectedLevel(level);
    setView('playing');
  };

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 6px 0 #5b21b6' }}
          >
            <Image src="/assets/icon/journey_icon.png" alt="journey" width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6" />
            Petualangan Belajar
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-start sm:justify-center h-full gap-4 sm:gap-8 px-4 pb-4 overflow-y-auto"
            >
              {/* Intro text */}
              <div className="bg-white/95 rounded-3xl shadow-2xl border-4 border-purple-200 px-6 py-4 text-center max-w-sm flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <Image src="/assets/icon/reading_learn.png" alt="reading" width={32} height={32} className="w-7 h-7 sm:w-8 sm:h-8" />
                  <p className="font-extrabold text-purple-700 text-lg sm:text-xl">
                    Merangkai Suku Kata
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  Belajar membaca dari huruf → suku kata → kata!
                </p>
              </div>

              {/* Level cards */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 w-full max-w-lg justify-center">
                {LEVELS.map((lv, idx) => (
                  <motion.button
                    key={lv.id}
                    onClick={() => startLevel(lv.id)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex-1 rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-2 sm:gap-3 text-white font-extrabold border-4 border-white/30 hover:scale-105 active:scale-95 transition-all shadow-2xl"
                    style={{ background: `linear-gradient(135deg, ${lv.color}, ${lv.shadow})`, boxShadow: `0 8px 0 ${lv.shadow}` }}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Image src={lv.icon} alt={lv.title} width={96} height={96} className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 object-contain" />
                    <div className="text-center">
                      <p className="text-base sm:text-lg">{lv.title}</p>
                      <p className="text-xs sm:text-sm opacity-80">{lv.desc}</p>
                    </div>
                    <div className="bg-white/20 rounded-full px-4 py-1 text-xs sm:text-sm">
                      {lv.words} kata
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <ReadingGame
                level={selectedLevel}
                wordsPerRound={LEVELS.find((l) => l.id === selectedLevel)?.words ?? 5}
                onBack={() => setView('menu')}
                onComplete={() => setView('menu')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
