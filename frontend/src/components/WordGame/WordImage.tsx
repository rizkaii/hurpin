'use client';

interface WordImageProps {
  emoji: string;
  hint: string;
  success: boolean;
}

export default function WordImage({ emoji, hint, success }: WordImageProps) {
  return (
    <div className={`flex flex-col items-center gap-2 transition-all ${success ? 'scale-110' : ''}`}>
      <div
        className={`w-28 h-28 sm:w-36 sm:h-36 rounded-3xl flex items-center justify-center text-6xl sm:text-7xl shadow-xl border-4 transition-all ${
          success
            ? 'border-green-400 bg-green-50 animate-bounce'
            : 'border-amber-300 bg-amber-50'
        }`}
      >
        {emoji}
      </div>
      <p className="text-xs sm:text-sm font-bold text-gray-500 text-center">{hint}</p>
    </div>
  );
}
