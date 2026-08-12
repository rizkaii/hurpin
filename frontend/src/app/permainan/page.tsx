'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { TEMA_LIST, Tema, GameMode } from '@/lib/temaData';
import TemaMenu from '@/components/TemaGame/TemaMenu';
import TemaGame from '@/components/TemaGame/TemaGame';
import CocokkanGambar from '@/components/TemaGame/CocokkanGambar';
import EjaKata from '@/components/TemaGame/EjaKata';
import MenulisKata from '@/components/TemaGame/MenulisKata';
import { getChildSession, ChildSession } from '@/lib/auth';

type View = 'select-tema' | 'tema-menu' | 'playing';

export default function PermainanPage() {
  const [view, setView] = useState<View>('select-tema');
  const [selectedTema, setSelectedTema] = useState<Tema | null>(null);
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [childSession, setChildSession] = useState<ChildSession | null>(null);

  useEffect(() => {
    setChildSession(getChildSession());
  }, []);

  const handleSelectTema = (tema: Tema) => {
    setSelectedTema(tema);
    setView('tema-menu');
  };

  const handleSelectGame = (mode: GameMode) => {
    setSelectedMode(mode);
    setView('playing');
  };

  const handleBackFromGame = () => {
    setSelectedMode(null);
    setView('tema-menu');
  };

  const handleBackToSelect = () => {
    setSelectedTema(null);
    setSelectedMode(null);
    setView('select-tema');
  };

  // Header title & back logic
  const headerTitle = view === 'select-tema' ? '🎮 Permainan'
    : view === 'tema-menu' ? selectedTema?.title
    : selectedMode?.title;

  const handleBack = view === 'select-tema' ? undefined
    : view === 'tema-menu' ? handleBackToSelect
    : handleBackFromGame;

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        {view === 'select-tema' ? (
          <Link href="/"
            className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
            style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 5px 0 #14532d' }}>
            ←
          </Link>
        ) : (
          <button onClick={handleBack}
            className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
            style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 5px 0 #14532d' }}>
            ←
          </button>
        )}

        <div className="relative flex items-center justify-center">
          <div className="px-4 sm:px-7 py-2 sm:py-2.5 rounded-2xl font-extrabold text-white text-sm sm:text-lg shadow-xl max-w-[200px] sm:max-w-none text-center flex items-center gap-2 justify-center"
            style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', boxShadow: '0 5px 0 #14532d' }}>
            {view === 'playing' && selectedMode && (
              <Image src={selectedMode.icon} alt={selectedMode.title} width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
            )}
            {headerTitle}
          </div>
        </div>

        {/* Child session indicator */}
        {childSession ? (
          <div className="flex items-center gap-1.5 bg-white/90 rounded-full px-2 sm:px-3 py-1 shadow border border-purple-200 w-10 sm:w-auto justify-center">
            <span className="text-sm">😊</span>
            <span className="font-extrabold text-xs text-purple-800 hidden sm:inline truncate max-w-[80px]">
              {childSession.name}
            </span>
          </div>
        ) : (
          <Link href="/anak/hubungkan"
            className="flex items-center gap-1.5 bg-white/90 rounded-full px-2 sm:px-3 py-1 shadow border border-orange-200 hover:bg-orange-50 transition-all w-10 sm:w-auto justify-center"
            title="Login agar progress tersimpan">
            <span className="text-sm">🔗</span>
            <span className="font-extrabold text-xs text-orange-700 hidden sm:inline">Login</span>
          </Link>
        )}
      </div>

      {/* Banner: belum login */}
      {!childSession && (
        <div className="relative z-10 mx-4 mb-1 flex-shrink-0">
          <Link href="/anak/hubungkan"
            className="flex items-center justify-center gap-2 bg-orange-400/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow text-white font-bold text-xs hover:bg-orange-500/90 transition-all">
            <span>⚠️</span>
            <span>Progress tidak tersimpan. Tap untuk login!</span>
            <span>→</span>
          </Link>
        </div>
      )}

      {/* Main */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {/* Tema selection */}
          {view === 'select-tema' && (
            <motion.div key="select-tema"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center h-full gap-2 px-4 pb-2 overflow-hidden w-full">

              <div className="flex items-center gap-2">
                <Image src="/assets/owl/owl_looking.png" alt="owl" width={60} height={60}
                  className="object-contain drop-shadow-xl w-[45px] h-[45px] sm:w-[60px] sm:h-[60px]" />
                <div className="bg-white/95 rounded-2xl border-2 border-green-200 px-4 py-2.5 shadow-xl">
                  <p className="font-extrabold text-gray-700 text-xs sm:text-sm">
                    Pilih tema yang ingin dimainkan! 🌿
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-4 w-full max-w-md">
                {TEMA_LIST.map((tema, idx) => (
                  <motion.button key={tema.id} onClick={() => handleSelectTema(tema)}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.08, type: 'spring', stiffness: 300 }}
                    className={`group relative rounded-[20px] sm:rounded-3xl p-2 sm:p-5 flex flex-col items-center gap-0.5 sm:gap-2 text-white font-extrabold border-4 ${tema.border} hover:scale-105 active:scale-95 transition-all shadow-xl bg-gradient-to-br ${tema.color} shrink min-h-0`}
                    style={{ boxShadow: `0 5px 0 ${tema.shadow}` }}
                    whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}>
                    <div className="absolute inset-0 bg-white/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Image
                      src={tema.icon}
                      alt={tema.title}
                      width={120}
                      height={120}
                      className="object-contain relative z-10 drop-shadow-md w-[80px] h-[80px] sm:w-[110px] sm:h-[110px]"
                      priority
                    />
                    <p className="text-sm sm:text-base text-center leading-tight">{tema.title}</p>
                    <div className="bg-white/20 rounded-full px-2 py-0.5 text-[10px]">
                      {tema.items.length} jenis · 3 game
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tema game menu */}
          {view === 'tema-menu' && selectedTema && (
            <motion.div key="tema-menu"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="h-full overflow-hidden w-full pb-2">
              <TemaMenu tema={selectedTema} onSelectGame={handleSelectGame} onBack={handleBackToSelect} />
            </motion.div>
          )}

          {/* Playing game */}
          {view === 'playing' && selectedTema && selectedMode && (
            <motion.div key={`playing-${selectedMode.id}`}
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="h-full">
              {selectedMode.id === 'mengenali' && (
                <TemaGame tema={selectedTema} onBack={handleBackFromGame} />
              )}
              {selectedMode.id === 'memahami' && (
                <CocokkanGambar tema={selectedTema} onBack={handleBackFromGame} />
              )}
              {selectedMode.id === 'membaca' && (
                <EjaKata tema={selectedTema} onBack={handleBackFromGame} />
              )}
              {selectedMode.id === 'menulis' && (
                <MenulisKata tema={selectedTema} onBack={handleBackFromGame} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
