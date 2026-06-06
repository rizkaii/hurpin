'use client';

import { motion } from 'framer-motion';

interface SyllableCardProps {
  syllable: string;
  onPress?: (syllable: string) => void;
  pressed?: boolean;
  glow?: boolean;
  color?: string;
  shadow?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

const SIZES = {
  sm: 'px-4 py-3 text-xl sm:text-2xl',
  md: 'px-5 py-4 text-2xl sm:text-3xl',
  lg: 'px-8 py-5 text-3xl sm:text-4xl',
};

export default function SyllableCard({
  syllable,
  onPress,
  pressed = false,
  glow = false,
  color = '#0891b2',
  shadow = '#0e7490',
  size = 'md',
  disabled = false,
}: SyllableCardProps) {
  return (
    <motion.button
      onClick={() => onPress && !disabled && !pressed && onPress(syllable)}
      disabled={disabled}
      className={`${SIZES[size]} rounded-2xl font-extrabold text-white relative select-none`}
      style={{
        background: pressed ? '#22c55e' : color,
        boxShadow: pressed ? `0 5px 0 #15803d` : `0 6px 0 ${shadow}`,
        filter: glow ? `drop-shadow(0 0 12px ${color})` : undefined,
      }}
      animate={
        glow
          ? { scale: [1, 1.05, 1] }
          : pressed
            ? { scale: [1, 1.15, 0.95, 1] }
            : {}
      }
      transition={glow ? { duration: 1.2, repeat: Infinity } : { duration: 0.3 }}
      whileHover={!disabled && !pressed ? { scale: 1.06, y: -2 } : {}}
      whileTap={!disabled && !pressed ? { scale: 0.92 } : {}}
    >
      {/* Shine */}
      <div className="absolute top-1 left-2 w-6 h-2 bg-white/25 rounded-full pointer-events-none" />
      {syllable}
    </motion.button>
  );
}
