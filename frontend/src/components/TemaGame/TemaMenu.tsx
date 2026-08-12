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
    menulis: 'menulis',
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 sm:gap-3 px-2 sm:px-4 py-1 sm:py-2 overflow-hidden">
      {/* Tema header */}
      <div className="flex flex-col items-center gap-0.5 mt-0.5 shrink-0">
        <Image src={tema.icon} alt={tema.title} width={70} height={70} className="object-contain drop-shadow-md w-[50px] h-[50px] sm:w-[70px] sm:h-[70px]" priority />
        <h2 className="font-extrabold text-white text-base sm:text-lg leading-tight mt-0.5">{tema.title}</h2>
        <div className="flex gap-1 flex-wrap justify-center mt-0.5">
          {tema.items.map((item) => (
            <span key={item.name} className="bg-white/20 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full">
              {item.emoji} {item.name}
            </span>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="w-full max-w-xs h-px bg-white/20 my-1 shrink-0" />

      {/* Game mode cards */}
      <div className="flex flex-col gap-1.5 w-full max-w-[280px] sm:max-w-md shrink min-h-0">
        <p className="text-center text-white/80 font-bold text-[10px] sm:text-xs shrink-0">Pilih jenis permainan:</p>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full shrink min-h-0">
          {GAME_MODES.map((mode, idx) => {
            const temaMode = modeMap[mode.id];
            const saved = temaMode ? loadTemaGameState(tema.id, temaMode) : null;
            const bestScore = saved?.score ?? 0;
            return (
              <motion.button
                key={mode.id}
                onClick={() => onSelectGame(mode)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center justify-center gap-1 px-2 py-2.5 sm:p-4 rounded-2xl sm:rounded-3xl text-white font-extrabold shadow-md sm:shadow-lg hover:scale-105 active:scale-95 transition-all text-center relative shrink min-h-0"
                style={{ background: mode.color, boxShadow: `0 4px 0 ${mode.shadow}` }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
              >
                {bestScore > 0 && (
                  <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/25 rounded-full px-1.5 py-0.5 text-[8px] sm:text-[10px] font-bold leading-none">
                    ⭐ {bestScore}
                  </div>
                )}
                <Image 
                  src={mode.icon} 
                  alt={mode.title}
                  width={64}
                  height={64}
                  className="w-12 h-12 sm:w-16 sm:h-16 object-contain mb-0.5 shrink-0"
                />
                <p className="text-[10px] sm:text-xs leading-tight px-1 shrink-0">{mode.title}</p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
