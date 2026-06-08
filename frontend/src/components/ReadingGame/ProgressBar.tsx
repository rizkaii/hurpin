'use client';

import { motion } from 'framer-motion';

interface ProgressBarProps {
  current: number;
  total: number;
  stars: number;
}

export default function ProgressBar({ current, total, stars }: ProgressBarProps) {
  const pct = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="flex items-center gap-3 w-full">
      {/* Stars */}
      <div className="flex gap-0.5 flex-shrink-0">
        {Array.from({ length: stars }).map((_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 400 }}
            className="text-base sm:text-lg"
          >
            ⭐
          </motion.span>
        ))}
        {Array.from({ length: Math.max(0, 5 - stars) }).map((_, i) => (
          <span key={i} className="text-base sm:text-lg opacity-25">⭐</span>
        ))}
      </div>

      {/* Progress bar */}
      <div className="flex-1 h-3 bg-white/40 rounded-full overflow-hidden border border-white/30">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #fbbf24, #f59e0b)' }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Count */}
      <span className="text-xs font-extrabold text-white/80 flex-shrink-0">
        {current}/{total}
      </span>
    </div>
  );
}
