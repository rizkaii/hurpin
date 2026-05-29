'use client';

import { motion } from 'framer-motion';
import { Area, LevelNode } from '@/lib/adventure/types';

interface LevelGridProps {
  area: Area;
  onSelectLevel: (level: LevelNode) => void;
  onBack: () => void;
}

export default function LevelGrid({ area, onSelectLevel, onBack }: LevelGridProps) {
  return (
    <div className="flex flex-col items-center gap-4 sm:gap-6 w-full max-w-lg mx-auto px-4">
      {/* Area header */}
      <div className="flex items-center gap-3 w-full">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95 transition-all"
        >
          ←
        </button>
        <div className="flex-1 text-center">
          <p className="font-extrabold text-lg sm:text-xl" style={{ color: area.color }}>
            {area.icon} {area.name}
          </p>
          <p className="text-xs text-gray-500">{area.description}</p>
        </div>
        <div className="w-10" />
      </div>

      {/* Level nodes grid */}
      <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full">
        {area.levels.map((level, idx) => {
          const isOpen = level.status === 'open';
          const isComplete = level.status === 'complete';
          const isLocked = level.status === 'locked';

          return (
            <motion.button
              key={level.id}
              onClick={() => !isLocked && onSelectLevel(level)}
              disabled={isLocked}
              className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 font-extrabold transition-all ${
                isComplete
                  ? 'bg-white shadow-lg border-2'
                  : isOpen
                    ? 'bg-white shadow-xl border-3 hover:scale-110 active:scale-95'
                    : 'bg-gray-200/60 opacity-50'
              }`}
              style={{
                borderColor: isLocked ? '#d1d5db' : area.color,
                borderWidth: isOpen ? 3 : 2,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={!isLocked ? { scale: 1.1 } : {}}
            >
              {/* Level number */}
              <span className={`text-lg sm:text-xl font-extrabold ${isLocked ? 'text-gray-400' : ''}`}
                style={{ color: isLocked ? undefined : area.color }}>
                {isLocked ? '🔒' : level.id}
              </span>

              {/* Stars */}
              {isComplete && (
                <div className="flex gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <span key={s} className={`text-[10px] ${s <= level.stars ? 'text-yellow-400' : 'text-gray-300'}`}>
                      ⭐
                    </span>
                  ))}
                </div>
              )}

              {/* Current level indicator */}
              {isOpen && !isComplete && (
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full"
                  style={{ background: area.color }}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
