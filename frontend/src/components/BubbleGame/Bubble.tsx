'use client';

import { motion } from 'framer-motion';
import { BubbleData } from '@/lib/bubbleGame';

interface BubbleProps {
  bubble: BubbleData;
  onPop: (bubble: BubbleData) => void;
}

export default function Bubble({ bubble, onPop }: BubbleProps) {
  const items = Array.from({ length: bubble.count }, (_, i) => (
    <span key={i} className="text-base sm:text-lg leading-none">
      {bubble.emoji}
    </span>
  ));

  return (
    <motion.button
      onClick={() => onPop(bubble)}
      className={`absolute rounded-full bg-gradient-to-br ${bubble.color} backdrop-blur-md border-4 border-white/70 shadow-2xl flex items-center justify-center cursor-pointer`}
      style={{
        width: bubble.size,
        height: bubble.size,
        left: `${bubble.x}%`,
        top: `${bubble.y}%`,
        boxShadow: '0 8px 20px rgba(0,0,0,0.15), inset 0 -4px 8px rgba(0,0,0,0.08), inset 0 4px 8px rgba(255,255,255,0.4)',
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
      {/* Shine effect — top left */}
      <div className="absolute top-3 left-4 w-5 h-5 bg-white/60 rounded-full blur-md pointer-events-none" />
      {/* Smaller shine */}
      <div className="absolute top-2 right-5 w-2 h-2 bg-white/50 rounded-full pointer-events-none" />

      {/* Items inside bubble */}
      <div className="flex flex-wrap items-center justify-center gap-0.5 relative z-10 px-2"
        style={{ maxWidth: '85%' }}>
        {items}
      </div>
    </motion.button>
  );
}
