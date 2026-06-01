'use client';

import { useState } from 'react';

interface WordImageProps {
  query: string;
  emoji: string;
  size?: string;
  className?: string;
}

/**
 * Menampilkan gambar dari URL berdasarkan query.
 * Fallback ke emoji jika gagal load.
 * Menggunakan loremflickr.com untuk gambar relevan.
 */
export default function WordImage({ query, emoji, size = 'w-24 h-24', className = '' }: WordImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imageUrl = `https://loremflickr.com/200/200/${encodeURIComponent(query)}`;

  return (
    <div className={`${size} rounded-2xl overflow-hidden border-2 border-amber-200 shadow-inner relative bg-amber-50 flex items-center justify-center ${className}`}>
      {/* Emoji sebagai fallback / placeholder saat loading */}
      {(!loaded || failed) && (
        <span className="text-5xl">{emoji}</span>
      )}
      {/* Gambar dari URL */}
      {!failed && (
        <img
          src={imageUrl}
          alt={query}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          loading="lazy"
        />
      )}
    </div>
  );
}
