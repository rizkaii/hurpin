'use client';

import { motion } from 'framer-motion';
import { Area, LevelNode } from '@/lib/adventure/types';

interface LevelGridProps {
  area: Area;
  onSelectLevel: (level: LevelNode) => void;
  onBack: () => void;
}

export default function LevelGrid({ area, onSelectLevel, onBack }: LevelGridProps) {
  const completedLevels = area.levels.filter((l) => l.status === 'complete').length;
  const totalStars = area.levels.reduce((s, l) => s + l.stars, 0);

  return (
    <div className="flex flex-col gap-3 sm:gap-5 w-full max-w-md mx-auto px-4 py-2">
      {/* Area header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95 transition-all flex-shrink-0"
        >
          ←
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-base sm:text-xl truncate" style={{ color: area.color }}>
            {area.icon} {area.name}
          </p>
          <p className="text-xs text-gray-500 truncate">{area.description}</p>
        </div>
        {/* Stats */}
        <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
          <span className="text-xs font-bold text-gray-500">{completedLevels}/{area.levels.length}</span>
          <span className="text-xs font-bold text-yellow-500">⭐ {totalStars}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: area.color }}
          initial={{ width: 0 }}
          animate={{ width: `${(completedLevels / area.levels.length) * 100}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      {/* Level nodes — responsive grid */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {area.levels.map((level, idx) => {
          const isOpen = level.status === 'open';
          const isComplete = level.status === 'complete';
          const isLocked = level.status === 'locked';

          return (
            <motion.button
              key={level.id}
              onClick={() => !isLocked && onSelectLevel(level)}
              disabled={isLocked}
              className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-0.5 font-extrabold transition-all ${
                isComplete
                  ? 'bg-white/95 shadow-lg border-2'
                  : isOpen
                    ? 'bg-white/95 shadow-xl active:scale-95'
                    : 'bg-gray-200/50 opacity-40'
              }`}
              style={{
                borderColor: isLocked ? '#d1d5db' : area.color,
                borderWidth: isOpen || isComplete ? 3 : 2,
                boxShadow: isOpen ? `0 4px 0 ${area.color}40` : undefined,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.04, type: 'spring', stiffness: 300, damping: 20 }}
              whileHover={!isLocked ? { scale: 1.08, y: -2 } : {}}
            >
              {/* Level number or lock */}
              <span
                className="font-extrabold leading-none"
                style={{
                  fontSize: 'clamp(14px, 4vw, 20px)',
                  color: isLocked ? '#9ca3af' : area.color,
                }}
              >
                {isLocked ? '🔒' : level.id}
              </span>

              {/* Stars for completed */}
              {isComplete && (
                <div className="flex gap-px">
                  {[1, 2, 3].map((s) => (
                    <span key={s} style={{ fontSize: 8 }} className={s <= level.stars ? 'text-yellow-400' : 'text-gray-200'}>
                      ★
                    </span>
                  ))}
                </div>
              )}

              {/* Pulse dot for open levels */}
              {isOpen && !isComplete && (
                <motion.div
                  className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white"
                  style={{ background: area.color }}
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Level title hint */}
      <p className="text-center text-xs text-white/60 font-bold">
        Ketuk level untuk mulai bermain
      </p>
    </div>
  );
}
