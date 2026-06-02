'use client';

import { motion } from 'framer-motion';

interface GameOverProps {
  emoji: string;
  score: number;
  stars: number;
  subtitle?: string;
  accentColor?: string; // border color e.g. 'border-green-300'
}

export default function GameOver({ emoji, score, stars, subtitle, accentColor = 'border-purple-300' }: GameOverProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className={`bg-white/95 rounded-3xl shadow-2xl border-4 ${accentColor} p-8 text-center max-w-sm w-full`}
      >
        <p className="text-5xl mb-3">{emoji}</p>
        <p className="font-extrabold text-2xl text-gray-800 mb-1">Level Selesai!</p>
        <p className="text-sm text-gray-500 mb-4">
          {stars === 3 ? '🌟 Sempurna!' : stars === 2 ? '😊 Bagus sekali!' : stars === 1 ? '👍 Terus berlatih!' : '💪 Coba lagi!'}
        </p>

        {/* Stars */}
        <div className="flex justify-center gap-3 mb-4">
          {[1, 2, 3].map((s) => (
            <motion.span
              key={s}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: s * 0.15, type: 'spring', stiffness: 300 }}
              className={`text-4xl ${s <= stars ? '' : 'opacity-20 grayscale'}`}
            >
              ⭐
            </motion.span>
          ))}
        </div>

        <p className="font-extrabold text-2xl text-gray-700">Skor: {score}</p>
        {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
      </motion.div>
    </div>
  );
}
