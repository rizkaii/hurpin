'use client';

import { useRef } from 'react';

interface LetterTileProps {
  letter: string;
  index: number;
  isUsed: boolean;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  shake?: boolean;
}

export default function LetterTile({ letter, index, isUsed, onDragStart, onDragEnd, shake }: LetterTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);

  const colors = [
    'from-pink-400 to-rose-500',
    'from-yellow-400 to-orange-400',
    'from-green-400 to-emerald-500',
    'from-sky-400 to-blue-500',
    'from-purple-400 to-indigo-500',
    'from-amber-400 to-red-400',
  ];

  const colorClass = colors[index % colors.length];

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
    onDragStart(index);
  };

  const handleTouchStart = () => {
    onDragStart(index);
  };

  if (isUsed) {
    return (
      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl opacity-30 bg-gray-300 border-2 border-dashed border-gray-400" />
    );
  }

  return (
    <div
      ref={tileRef}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      onTouchStart={handleTouchStart}
      className={`w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-extrabold text-2xl sm:text-3xl shadow-lg cursor-grab active:cursor-grabbing active:scale-110 transition-all select-none border-2 border-white/40 ${shake ? 'animate-shake' : ''}`}
      style={{ boxShadow: '0 4px 0 rgba(0,0,0,0.2)' }}
    >
      {letter.toUpperCase()}
    </div>
  );
}
