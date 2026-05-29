'use client';

interface LevelProgressProps {
  score: number;
  level: number;
}

export default function LevelProgress({ score, level }: LevelProgressProps) {
  // Progress within current level
  const levelThresholds = [0, 40, 100, 999];
  const currentMin = levelThresholds[level - 1];
  const currentMax = levelThresholds[level];
  const progress = Math.min(100, ((score - currentMin) / (currentMax - currentMin)) * 100);

  return (
    <div className="w-full max-w-xs">
      <div className="w-full h-4 bg-white/50 rounded-full overflow-hidden border-2 border-white/60 relative">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            background: level === 1
              ? 'linear-gradient(90deg, #4ade80, #22c55e)'
              : level === 2
                ? 'linear-gradient(90deg, #60a5fa, #3b82f6)'
                : 'linear-gradient(90deg, #f472b6, #ec4899)',
          }}
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-600">
          {level < 3 ? `Lv.${level + 1}` : '🏆'}
        </span>
      </div>
    </div>
  );
}
