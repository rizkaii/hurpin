'use client';

import { useState } from 'react';
import Image from 'next/image';

interface WordImageProps {
  query: string;
  emoji: string;
  itemName?: string; // nama item untuk mapping ke file lokal
  size?: string;
  className?: string;
}

/**
 * Menampilkan gambar dari aset lokal berdasarkan nama item.
 * Fallback ke emoji jika gagal load.
 */
export default function WordImage({ query, emoji, itemName, size = 'w-24 h-24', className = '' }: WordImageProps) {
  const [failed, setFailed] = useState(false);
  
  // Normalize nama file (lowercase, spasi tetap ada sesuai nama file)
  const getImagePath = (name: string): string => {
    // Nama file lowercase sesuai dengan yang ada di folder
    const normalizedName = name.toLowerCase();
    return `/assets/permainan/${normalizedName}.png`;
  };

  const imagePath = itemName ? getImagePath(itemName) : null;

  return (
    <div className={`${size} rounded-2xl overflow-hidden border-2 border-amber-200 shadow-inner relative bg-amber-50 flex items-center justify-center ${className}`}>
      {/* Emoji sebagai fallback jika tidak ada gambar atau gagal load */}
      {(!imagePath || failed) && (
        <span className="text-5xl">{emoji}</span>
      )}
      {/* Gambar dari aset lokal */}
      {imagePath && !failed && (
        <Image
          src={imagePath}
          alt={itemName || query}
          fill
          className="object-contain p-1"
          onError={() => setFailed(true)}
          sizes="200px"
          priority
        />
      )}
    </div>
  );
}
