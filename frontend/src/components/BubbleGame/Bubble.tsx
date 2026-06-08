'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { BubbleData } from '@/lib/bubbleGame';

interface BubbleProps {
  bubble: BubbleData;
  onPop: (bubble: BubbleData) => void;
}

const NUMBER_COLORS = ['#f43f5e', '#8b5cf6', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#ef4444'];

export default function Bubble({ bubble, onPop }: BubbleProps) {
  const color = NUMBER_COLORS[bubble.number % NUMBER_COLORS.length];
  return (
    <motion.button
      onClick={() => onPop(bubble)}
      className="absolute flex items-center justify-center cursor-pointer"
      style={{
        width: bubble.size,
        height: bubble.size,
        left: `${bubble.x}%`,
        top: `${bubble.y}%`,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        x: [0, 14, -14, 10, -10, 0],
        y: [0, -14, 6, -10, 8, 0],
      }}
      transition={{
        scale: { duration: 0.3 },
        opacity: { duration: 0.3 },
        x: { duration: 4 + Math.random(), repeat: Infinity, ease: 'easeInOut' },
        y: { duration: 3 + Math.random(), repeat: Infinity, ease: 'easeInOut' },
      }}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.85 }}
    >
      {/* Bubble image — next/image for automatic WebP/AVIF and lazy loading */}
      <Image
        src="/assets/games/buble.png"
        alt="bubble"
        fill
        className="absolute inset-0 object-contain pointer-events-none"
      />

      {/* Number inside bubble */}
      <span
        className="relative z-10 font-extrabold drop-shadow-lg"
        style={{ fontSize: bubble.size * 0.35, color, textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
      >
        {bubble.number}
      </span>
    </motion.button>
  );
}
