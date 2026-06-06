'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Tema, GAME_MODES, GameMode } from '@/lib/temaData';
import { loadTemaGameState, TemaMode } from '@/lib/temaGameStorage';

interface TemaMenuProps {
  tema: Tema;
  onSelectGame: (mode: GameMode) => void;
  onBack: () => void;
}

export default function TemaMenu({ tema, onSelectGame, onBack }: TemaMenuProps) {
  const modeMap: Record<string, TemaMode> = {
    mengenali: 'mengenali',
    memahami: 'memahami',
    membaca: 'membaca',
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 sm:gap-6 px-4 pb-10 sm:pb-12 overflow-y-auto">
      {/* Tema header */}
      <div className="flex flex-col items-center gap-1.5 mt-2">
        <Image src={tema.icon} alt={tema.title} width={120} height={120} className="object-contain drop-shadow-md" priority />
        <h2 className="font-extrabold text-white text-lg sm:text-xl leading-tight mt-1">{tema.title}</h2>
        <div className="flex gap-1.5 flex-wrap justify-center mt-1">
          {tema.items.map((item) => (
            <span key={item.name} className="bg-white/20 text-white text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full">
              {item.emoji} {item.name}
            </span>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="w-full max-w-sm h-px bg-white/20" />

      {/* Game mode cards */}
      <div className="flex flex-col gap-2.5 sm:gap-4 w-full max-w-sm mt-1">
        <p className="text-center text-white/80 font-bold text-xs sm:text-sm">Pilih jenis permainan:</p>
        {GAME_MODES.map((mode, idx) => {
          const temaMode = modeMap[mode.id];
          const saved = temaMode ? loadTemaGameState(tema.id, temaMode) : null;
          const bestScore = saved?.score ?? 0;
          return (
            <motion.button
              key={mode.id}
              onClick={() => onSelectGame(mode)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-3 p-3 sm:p-5 rounded-2xl text-white font-extrabold shadow-lg hover:scale-105 active:scale-95 transition-all text-left"
              style={{ background: mode.color, boxShadow: `0 4px 0 ${mode.shadow}` }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="text-3xl sm:text-4xl flex-shrink-0">{mode.icon}</span>
              <div className="flex-1">
                <p className="text-sm sm:text-base leading-tight">{mode.title}</p>
                <p className="text-[10px] sm:text-xs opacity-90 font-medium leading-snug line-clamp-2 mt-0.5">{mode.desc}</p>
              </div>
              {bestScore > 0 ? (
                <span className="text-xs bg-white/25 rounded-full px-2 py-0.5 font-bold shrink-0">⭐ {bestScore}</span>
              ) : (
                <span className="ml-auto text-lg opacity-60">→</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
