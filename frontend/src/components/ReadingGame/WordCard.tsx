'use client';

import { motion } from 'framer-motion';
import WordImage from '@/components/WordImage';

interface WordCardProps {
  word: string;
  emoji: string;
  imageQuery: string;
  syllables: string[];
}

export default function WordCard({ word, emoji, imageQuery, syllables }: WordCardProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 250, damping: 18 }}
      className="flex flex-col items-center gap-4"
    >
      {/* Image */}
      <WordImage
        query={imageQuery}
        emoji={emoji}
        size="w-28 h-28 sm:w-36 sm:h-36"
        className="border-yellow-300 shadow-2xl"
      />

      {/* Syllables combining into word */}
      <div className="flex items-center gap-2">
        {syllables.map((syl, i) => (
          <motion.div key={i} className="flex items-center gap-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.15, type: 'spring', stiffness: 300 }}
              className="px-4 py-2 rounded-xl bg-green-100 border-2 border-green-400 font-extrabold text-green-700 text-xl sm:text-2xl shadow-md"
            >
              {syl}
            </motion.div>
            {i < syllables.length - 1 && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.15 + 0.1 }}
                className="text-green-500 font-extrabold text-xl"
              >
                +
              </motion.span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Full word */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: syllables.length * 0.15 + 0.1, type: 'spring', stiffness: 200 }}
        className="relative"
      >
        {/* Glow effect */}
        <div
          className="absolute inset-0 rounded-2xl blur-lg opacity-40"
          style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)' }}
        />
        <div
          className="relative px-8 py-3 rounded-2xl font-extrabold text-white text-3xl sm:text-4xl shadow-2xl"
          style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            boxShadow: '0 6px 0 #92400e',
          }}
        >
          {word}
        </div>
      </motion.div>
    </motion.div>
  );
}
