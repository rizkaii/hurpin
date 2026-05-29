'use client';

import { motion } from 'framer-motion';
import { Area, PlayerProgress } from '@/lib/adventure/types';

interface WorldMapProps {
  areas: Area[];
  progress: PlayerProgress;
  onSelectArea: (areaId: string) => void;
}

export default function WorldMap({ areas, progress, onSelectArea }: WorldMapProps) {
  return (
    <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 px-4 snap-x snap-mandatory scrollbar-hide">
      {areas.map((area) => {
        const isUnlocked = progress.unlockedAreas.includes(area.id);
        const completedLevels = area.levels.filter((l) => l.status === 'complete').length;
        const totalLevels = area.levels.length;

        return (
          <motion.button
            key={area.id}
            onClick={() => isUnlocked && onSelectArea(area.id)}
            className={`flex-shrink-0 snap-center w-[200px] sm:w-[240px] rounded-3xl p-5 sm:p-6 flex flex-col items-center gap-3 transition-all border-4 ${
              isUnlocked
                ? 'bg-white/95 shadow-2xl hover:scale-105 active:scale-95 cursor-pointer'
                : 'bg-gray-200/80 opacity-60 cursor-not-allowed'
            }`}
            style={{
              borderColor: isUnlocked ? area.color : '#d1d5db',
              boxShadow: isUnlocked ? `0 8px 0 ${area.color}40` : 'none',
            }}
            whileHover={isUnlocked ? { y: -4 } : {}}
            whileTap={isUnlocked ? { scale: 0.95 } : {}}
          >
            {/* Area icon */}
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl"
              style={{ background: isUnlocked ? `${area.color}20` : '#e5e7eb' }}
            >
              {isUnlocked ? area.icon : '🔒'}
            </div>

            {/* Area name */}
            <p className="font-extrabold text-sm sm:text-base text-center leading-tight"
              style={{ color: isUnlocked ? area.color : '#9ca3af' }}>
              {area.name}
            </p>

            {/* Progress or lock info */}
            {isUnlocked ? (
              <div className="w-full">
                <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                  <span>{completedLevels}/{totalLevels}</span>
                  <span>⭐ {area.levels.reduce((s, l) => s + l.stars, 0)}</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(completedLevels / totalLevels) * 100}%`, background: area.color }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs font-bold text-gray-400">
                🔮 {area.requiredCrystals} kristal
              </p>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
