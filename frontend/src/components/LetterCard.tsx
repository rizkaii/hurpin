'use client';

import { LetterData } from '@/lib/types';
import { speakLetter } from '@/lib/sound';

interface LetterCardProps {
  data: LetterData;
  onClick?: (data: LetterData) => void;
  isLearned?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function LetterCard({ data, onClick, isLearned, size = 'md' }: LetterCardProps) {
  const sizeClasses = {
    sm: 'w-12 h-12 sm:w-14 sm:h-14 text-lg sm:text-xl',
    md: 'w-16 h-16 sm:w-20 sm:h-20 text-2xl sm:text-3xl',
    lg: 'w-20 h-20 sm:w-24 sm:h-24 text-4xl sm:text-5xl',
  };

  const vowelStyle = 'bg-pink-100 border-pink-400 text-pink-600 hover:bg-pink-200 shadow-pink-200';
  const consonantStyle = 'bg-blue-100 border-blue-400 text-blue-600 hover:bg-blue-200 shadow-blue-200';
  const learnedStyle = 'bg-green-100 border-green-400 text-green-600 hover:bg-green-200 shadow-green-200';

  const colorStyle = isLearned ? learnedStyle : (data.category === 'vowel' ? vowelStyle : consonantStyle);

  return (
    <button
      onClick={() => {
        speakLetter(data.letter);
        onClick?.(data);
      }}
      className={`
        ${sizeClasses[size]} ${colorStyle}
        relative rounded-2xl border-2 border-b-4
        flex items-center justify-center
        font-extrabold
        transition-all duration-200
        hover:scale-110 hover:-translate-y-1
        active:scale-95 active:translate-y-0
        shadow-md hover:shadow-lg
        cursor-pointer select-none
      `}
      aria-label={`Huruf ${data.letter.toUpperCase()}`}
    >
      <span className="uppercase">{data.letter}</span>
      {isLearned && (
        <span className="absolute -top-1.5 -right-1.5 text-xs bg-yellow-400 rounded-full w-4 h-4 flex items-center justify-center shadow-sm">⭐</span>
      )}
    </button>
  );
}
