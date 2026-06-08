'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Area, PlayerProgress } from '@/lib/adventure/types';

interface WorldMapProps {
  areas: Area[];
  progress: PlayerProgress;
  onSelectArea: (areaId: string) => void;
}

export default function WorldMap({ areas, progress, onSelectArea }: WorldMapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col gap-3">
      {/* Scroll hint on mobile */}
      <p className="text-center text-[10px] sm:text-xs text-white/70 font-bold px-4 sm:hidden">
        ← Geser untuk lihat semua area →
      </p>

      {/* Horizontal scroll container */}
      <div
        ref={scrollRef}
        className="flex gap-3 sm:gap-5 overflow-x-auto pb-3 px-4 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {areas.map((area, idx) => {
          const isUnlocked = progress.unlockedAreas.includes(area.id);
          const completedLevels = area.levels.filter((l) => l.status === 'complete').length;
          const totalLevels = area.levels.length;
          const totalStars = area.levels.reduce((s, l) => s + l.stars, 0);

          return (
            <motion.button
              key={area.id}
              onClick={() => isUnlocked && onSelectArea(area.id)}
              className={`flex-shrink-0 snap-center rounded-3xl flex flex-col items-center gap-2 sm:gap-3 transition-all border-4 ${
                isUnlocked
                  ? 'bg-white/95 shadow-2xl cursor-pointer active:scale-95'
                  : 'bg-gray-200/70 opacity-50 cursor-not-allowed'
              }`}
              style={{
                width: 'clamp(150px, 42vw, 220px)',
                padding: 'clamp(12px, 3vw, 24px)',
                borderColor: isUnlocked ? area.color : '#d1d5db',
                boxShadow: isUnlocked ? `0 6px 0 ${area.color}50` : 'none',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={isUnlocked ? { y: -4 } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
            >
              {/* Area icon */}
              <div
                className="rounded-2xl flex items-center justify-center"
                style={{
                  width: 'clamp(48px, 12vw, 72px)',
                  height: 'clamp(48px, 12vw, 72px)',
                  fontSize: 'clamp(24px, 7vw, 40px)',
                  background: isUnlocked ? `${area.color}20` : '#e5e7eb',
                }}
              >
                {isUnlocked ? area.icon : '🔒'}
              </div>

              {/* Area name */}
              <p
                className="font-extrabold text-center leading-tight"
                style={{
                  color: isUnlocked ? area.color : '#9ca3af',
                  fontSize: 'clamp(11px, 3vw, 15px)',
                }}
              >
                {area.name}
              </p>

              {/* Progress */}
              {isUnlocked ? (
                <div className="w-full">
                  <div className="flex justify-between mb-1" style={{ fontSize: 10 }}>
                    <span className="font-bold text-gray-500">{completedLevels}/{totalLevels}</span>
                    <span className="font-bold text-gray-500">⭐{totalStars}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(completedLevels / totalLevels) * 100}%`, background: area.color }}
                    />
                  </div>
                </div>
              ) : (
                <p className="font-bold text-gray-400" style={{ fontSize: 11 }}>
                  🔮 {area.requiredCrystals} kristal
                </p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Dot indicators for mobile */}
      <div className="flex justify-center gap-1.5 sm:hidden">
        {areas.map((area, i) => (
          <div
            key={area.id}
            className="w-1.5 h-1.5 rounded-full transition-all"
            style={{ background: progress.unlockedAreas.includes(area.id) ? area.color : '#d1d5db' }}
          />
        ))}
      </div>
    </div>
  );
}
