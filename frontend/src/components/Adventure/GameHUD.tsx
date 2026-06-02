'use client';

import { motion } from 'framer-motion';

interface GameHUDProps {
  onBack: () => void;
  score: number;
  progress?: { current: number; total: number; label?: string };
  targetDisplay?: React.ReactNode;
  accent?: string; // tailwind color class for progress bar e.g. 'bg-green-400'
}

export default function GameHUD({ onBack, score, progress, targetDisplay, accent = 'bg-purple-400' }: GameHUDProps) {
  return (
    <div className="flex-shrink-0 z-20 relative px-3 sm:px-5 pt-2 pb-1 flex flex-col gap-1.5">
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95 transition-all flex-shrink-0"
        >
          ←
        </button>

        {/* Target (center) */}
        {targetDisplay && <div className="flex-1 flex justify-center">{targetDisplay}</div>}

        {/* Score + progress */}
        <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
          <motion.div
            key={score}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow"
            style={{ boxShadow: '0 3px 0 #d97706' }}
          >
            ⭐ {score}
          </motion.div>
          {progress && (
            <span className="text-[10px] font-bold text-gray-500">
              {progress.current}/{progress.total} {progress.label ?? ''}
            </span>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {progress && (
        <div className="w-full h-2.5 bg-white/50 rounded-full overflow-hidden border border-white/30">
          <motion.div
            className={`h-full rounded-full ${accent}`}
            initial={false}
            animate={{ width: `${Math.min(100, (progress.current / progress.total) * 100)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      )}
    </div>
  );
}
