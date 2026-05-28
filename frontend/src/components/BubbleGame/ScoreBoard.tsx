'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface ScoreBoardProps {
  score: number;
  streak: number;
  level: number;
  comboText: string | null;
}

export default function ScoreBoard({ score, streak, level, comboText }: ScoreBoardProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      {/* Score */}
      <motion.div
        key={score}
        initial={{ scale: 1.3 }}
        animate={{ scale: 1 }}
        className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-sm sm:text-base px-4 py-2 rounded-full shadow-lg"
        style={{ boxShadow: '0 4px 0 #d97706' }}
      >
        ⭐ {score}
      </motion.div>

      {/* Level */}
      <div className="flex items-center gap-1 bg-purple-500 text-white font-extrabold text-xs sm:text-sm px-3 py-1.5 rounded-full shadow-lg"
        style={{ boxShadow: '0 3px 0 #6b21a8' }}>
        Lv.{level}
      </div>

      {/* Streak */}
      {streak >= 2 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1 bg-orange-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow"
        >
          🔥 {streak}x
        </motion.div>
      )}

      {/* Combo text */}
      <AnimatePresence>
        {comboText && (
          <motion.div
            initial={{ scale: 0, y: -20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="font-extrabold text-lg text-pink-600 drop-shadow-lg"
          >
            {comboText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
