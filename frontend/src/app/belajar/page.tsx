'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AREAS, loadProgress, syncProgressToServer, restoreProgressFromServer } from '@/lib/adventure/data';
import { Area, LevelNode, PlayerProgress } from '@/lib/adventure/types';
import WorldMap from '@/components/Adventure/WorldMap';
import LevelGrid from '@/components/Adventure/LevelGrid';
import TangkapHuruf from '@/components/Adventure/MiniGames/TangkapHuruf';
import SungaiSukuKata from '@/components/Adventure/MiniGames/SungaiSukuKata';
import KotaKata from '@/components/Adventure/MiniGames/KotaKata';
import PuzzleKata from '@/components/Adventure/MiniGames/PuzzleKata';
import GunungAngka from '@/components/Adventure/MiniGames/GunungAngka';
import TambangAngka from '@/components/Adventure/MiniGames/TambangAngka';
import HitungBuah from '@/components/Adventure/MiniGames/HitungBuah';
import IstanaCerita from '@/components/Adventure/MiniGames/IstanaCerita';
import BacaCerita from '@/components/Adventure/MiniGames/BacaCerita';

type View = 'map' | 'area' | 'playing';

export default function BelajarPage() {
  const [view, setView] = useState<View>('map');
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<LevelNode | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Show local progress immediately, then reconcile with the server so the
    // child resumes their saved adventure even after a logout/login wipe.
    const local = loadProgress();
    setProgress(local);
    setReady(true);

    (async () => {
      const remote = await restoreProgressFromServer();
      if (!cancelled && remote) {
        setProgress(remote);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectArea = (areaId: string) => {
    const area = AREAS.find((a) => a.id === areaId);
    if (area) {
      setSelectedArea(area);
      setView('area');
    }
  };

  const handleSelectLevel = (level: LevelNode) => {
    if (level.status === 'locked') return;
    setSelectedLevel(level);
    setView('playing');
  };

  const handleLevelComplete = (stars: number, score: number) => {
    if (!progress || !selectedArea || !selectedLevel) return;

    // Update progress
    const newProgress = { ...progress };
    newProgress.totalStars += stars;
    newProgress.totalCrystals += stars; // 1 crystal per star

    // Mark level complete and unlock next
    const areaIdx = AREAS.findIndex((a) => a.id === selectedArea.id);
    if (areaIdx >= 0) {
      const levelIdx = AREAS[areaIdx].levels.findIndex((l) => l.id === selectedLevel.id);
      if (levelIdx >= 0) {
        AREAS[areaIdx].levels[levelIdx].stars = Math.max(AREAS[areaIdx].levels[levelIdx].stars, stars);
        AREAS[areaIdx].levels[levelIdx].status = 'complete';
        // Unlock next level
        if (levelIdx + 1 < AREAS[areaIdx].levels.length) {
          AREAS[areaIdx].levels[levelIdx + 1].status = 'open';
        }
        // Check if area complete → unlock next area
        if (AREAS[areaIdx].levels.every((l) => l.status === 'complete')) {
          if (areaIdx + 1 < AREAS.length) {
            const nextArea = AREAS[areaIdx + 1];
            if (!newProgress.unlockedAreas.includes(nextArea.id)) {
              newProgress.unlockedAreas.push(nextArea.id);
            }
          }
        }
      }
    }

    setProgress(newProgress);
    syncProgressToServer(newProgress);
    setView('area');
    setSelectedLevel(null);
  };

  const handleBackFromGame = () => {
    setView('area');
    setSelectedLevel(null);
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
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 6px 0 #5b21b6', fontFamily: '"Fredoka", sans-serif' }}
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

          {view === 'playing' && selectedLevel && selectedArea && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 overflow-hidden"
            >
              {selectedArea.id === 'hutan-huruf' && (
                <TangkapHuruf
                  levelId={selectedLevel.id}
                  onComplete={handleLevelComplete}
                  onBack={handleBackFromGame}
                />
              )}
              {selectedArea.id === 'sungai-suku-kata' && (
                <SungaiSukuKata
                  levelId={selectedLevel.id}
                  onComplete={handleLevelComplete}
                  onBack={handleBackFromGame}
                />
              )}
              {selectedArea.id === 'kota-kata' && selectedLevel.miniGameType === 'puzzle-kata' && (
                <PuzzleKata
                  levelId={selectedLevel.id}
                  onComplete={handleLevelComplete}
                  onBack={handleBackFromGame}
                />
              )}
              {selectedArea.id === 'kota-kata' && selectedLevel.miniGameType !== 'puzzle-kata' && (
                <KotaKata
                  levelId={selectedLevel.id}
                  onComplete={handleLevelComplete}
                  onBack={handleBackFromGame}
                />
              )}
              {selectedArea.id === 'gunung-angka' && selectedLevel.miniGameType === 'tambang-angka' && (
                <TambangAngka levelId={selectedLevel.id} onComplete={handleLevelComplete} onBack={handleBackFromGame} />
              )}
              {selectedArea.id === 'gunung-angka' && selectedLevel.miniGameType === 'hitung-buah' && (
                <HitungBuah levelId={selectedLevel.id} onComplete={handleLevelComplete} onBack={handleBackFromGame} />
              )}
              {selectedArea.id === 'gunung-angka' && selectedLevel.miniGameType === 'monster-matematika' && (
                <GunungAngka levelId={selectedLevel.id} onComplete={handleLevelComplete} onBack={handleBackFromGame} />
              )}
              {selectedArea.id === 'istana-cerita' && selectedLevel.miniGameType === 'baca-cerita' && (
                <BacaCerita levelId={selectedLevel.id} onComplete={handleLevelComplete} onBack={handleBackFromGame} />
              )}
              {selectedArea.id === 'istana-cerita' && (selectedLevel.miniGameType === 'lengkapi-kalimat' || selectedLevel.miniGameType === 'pilih-jawaban') && (
                <IstanaCerita levelId={selectedLevel.id} onComplete={handleLevelComplete} onBack={handleBackFromGame} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
