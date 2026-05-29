'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AREAS, loadProgress, saveProgress } from '@/lib/adventure/data';
import { Area, AreaId, LevelNode, PlayerProgress } from '@/lib/adventure/types';
import WorldMap from '@/components/Adventure/WorldMap';
import LevelGrid from '@/components/Adventure/LevelGrid';

type View = 'map' | 'area' | 'level-intro';

export default function BelajarPage() {
  const [view, setView] = useState<View>('map');
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
    setReady(true);
  }, []);

  const handleSelectArea = (areaId: string) => {
    const area = AREAS.find((a) => a.id === areaId);
    if (area) {
      setSelectedArea(area);
      setView('area');
    }
  };

  const handleSelectLevel = (level: LevelNode) => {
    // For now, show a "coming soon" alert — mini-games will be implemented per area
    // In future: navigate to the specific mini-game
  };

  const handleBack = () => {
    setView('map');
    setSelectedArea(null);
  };

  if (!ready || !progress) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin" />
          <p className="font-extrabold text-gray-600">Memuat petualangan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          🏠
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 6px 0 #5b21b6', fontFamily: '"Nunito", sans-serif' }}
          >
            🗺️ Petualangan Literasi
          </div>
        </div>

        {/* Crystal counter */}
        <div className="flex items-center gap-1 bg-white/90 rounded-full px-3 py-1.5 shadow-lg border-2 border-purple-200">
          <span className="text-base">🔮</span>
          <span className="font-extrabold text-sm text-purple-700">{progress.totalCrystals}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'map' && (
            <motion.div
              key="map"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col justify-center gap-6 sm:gap-8"
            >
              {/* Story intro */}
              <div className="flex items-center justify-center gap-4 px-4">
                <Image
                  src="/assets/owl/owl_learning_teach.png"
                  alt="owl"
                  width={100}
                  height={100}
                  className="object-contain drop-shadow-xl w-[70px] h-[70px] sm:w-[100px] sm:h-[100px]"
                />
                <div className="bg-white/95 rounded-2xl border-2 border-purple-200 px-4 py-3 shadow-xl max-w-xs">
                  <p className="font-extrabold text-gray-700 text-xs sm:text-sm leading-relaxed">
                    Selamat datang, Penjelajah! 🌟<br />
                    Bantu pulihkan Pulau Huruf dari Si Kabut Lupa!
                  </p>
                </div>
              </div>

              {/* World map — horizontal scroll */}
              <WorldMap
                areas={AREAS}
                progress={progress}
                onSelectArea={handleSelectArea}
              />

              {/* Stats bar */}
              <div className="flex justify-center gap-3 px-4">
                <div className="flex items-center gap-1.5 bg-white/90 rounded-full px-4 py-2 shadow-md border border-yellow-200">
                  <span className="text-sm">⭐</span>
                  <span className="font-extrabold text-xs text-gray-700">{progress.totalStars} Bintang</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/90 rounded-full px-4 py-2 shadow-md border border-amber-200">
                  <span className="text-sm">🪙</span>
                  <span className="font-extrabold text-xs text-gray-700">{progress.totalCoins} Koin</span>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'area' && selectedArea && (
            <motion.div
              key="area"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex items-center justify-center overflow-y-auto py-4"
            >
              <LevelGrid
                area={selectedArea}
                onSelectLevel={handleSelectLevel}
                onBack={handleBack}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
