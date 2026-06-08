'use client';

import { motion } from 'framer-motion';

interface LetterCardProps {
  letter: string;
  onPress: (letter: string) => void;
  pressed?: boolean;
  color?: string;
  shadow?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = {
  sm: 'w-12 h-14 sm:w-14 sm:h-16 text-2xl sm:text-3xl',
  md: 'w-16 h-18 sm:w-20 sm:h-22 text-3xl sm:text-4xl',
  lg: 'w-20 h-22 sm:w-24 sm:h-26 text-4xl sm:text-5xl',
};

export default function LetterCard({
  letter,
  onPress,
  pressed = false,
  color = '#7c3aed',
  shadow = '#5b21b6',
  size = 'md',
}: LetterCardProps) {
  return (
    <motion.button
      onClick={() => !pressed && onPress(letter)}
      className={`${SIZES[size]} rounded-2xl flex items-center justify-center font-extrabold text-white transition-all relative select-none`}
      style={{
        background: pressed ? '#22c55e' : color,
        boxShadow: pressed ? `0 4px 0 #15803d` : `0 6px 0 ${shadow}`,
        opacity: pressed ? 0.8 : 1,
      }}
      animate={pressed ? { scale: [1, 1.2, 0.95, 1] } : {}}
      transition={{ duration: 0.3 }}
      whileHover={!pressed ? { scale: 1.08, y: -2 } : {}}
      whileTap={!pressed ? { scale: 0.9 } : {}}
    >
      {/* Shine */}
      <div className="absolute top-1.5 left-2 w-4 h-2 bg-white/30 rounded-full pointer-events-none" />
      {letter}
    </motion.button>
  );
}
