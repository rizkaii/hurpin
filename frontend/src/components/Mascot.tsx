'use client';

import Image from 'next/image';

interface MascotProps {
  message?: string;
  mood?: 'happy' | 'neutral' | 'sad' | 'amazed' | 'thinking' | 'teaching';
  size?: 'sm' | 'md' | 'lg';
}

const moodImages: Record<string, string> = {
  happy: '/assets/owl/owl_amazed.png',
  neutral: '/assets/owl/owl_looking.png',
  sad: '/assets/owl/owl_thinking.png',
  amazed: '/assets/owl/owl_amazed.png',
  thinking: '/assets/owl/owl_thinking.png',
  teaching: '/assets/owl/owl_learning_teach.png',
};

const sizeMap = {
  sm: 80,
  md: 120,
  lg: 160,
};

export default function Mascot({ message, mood = 'neutral', size = 'md' }: MascotProps) {
  const imgSrc = moodImages[mood] || moodImages.neutral;
  const imgSize = sizeMap[size];

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Speech bubble */}
      {message && (
        <div className="relative bg-white rounded-2xl px-4 py-2 shadow-md border-2 border-purple-200 max-w-[220px]">
          <p className="text-sm text-center font-bold text-purple-700">{message}</p>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-2 border-b-2 border-purple-200 rotate-45" />
        </div>
      )}
      {/* Owl mascot image */}
      <div className="float drop-shadow-lg">
        <Image
          src={imgSrc}
          alt="Hurpin Owl Mascot"
          width={imgSize}
          height={imgSize}
          className="object-contain"
          priority
        />
      </div>
    </div>
  );
}
