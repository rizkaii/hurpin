'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getMusicVolume, setMusicVolume, getVoiceVolume, setVoiceVolume } from '@/lib/audioSettings';

export default function TentangPage() {
  const [musicVol, setMusicVol] = useState(30);
  const [voiceVol, setVoiceVol] = useState(80);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMusicVol(getMusicVolume());
    setVoiceVol(getVoiceVolume());
    setReady(true);
  }, []);

  const handleMusicChange = (val: number) => {
    setMusicVol(val);
    setMusicVolume(val);
  };

  const handleVoiceChange = (val: number) => {
    setVoiceVol(val);
    setVoiceVolume(val);
  };

  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%)' }}
    >
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#2563eb,#3b82f6)', boxShadow: '0 4px 0 #1d4ed8' }}>
        <Link
          href="/"
          className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-base sm:text-lg">Tentang Hurpin</span>
        <div className="w-9" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 gap-5 pb-6 overflow-y-auto">
        <Image src="/assets/owl/owl_amazed.png" alt="owl" width={120} height={120} className="object-contain drop-shadow-xl" />

        {/* Info Card */}
        <div className="bg-white/95 rounded-3xl shadow-2xl p-6 max-w-sm w-full text-center">
          <h1 className="text-2xl font-extrabold text-purple-700 mb-2">Hurpin</h1>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            Platform belajar huruf interaktif untuk anak usia 4–7 tahun. Belajar sambil bermain dengan Hurpin!
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/belajar"
              className="bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold px-5 py-2.5 rounded-full shadow transition-all text-sm"
            >
              Mulai Belajar
            </Link>
            <Link
              href="/"
              className="bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 font-extrabold px-5 py-2.5 rounded-full shadow transition-all text-sm"
            >
              Beranda
            </Link>
          </div>
        </div>

        {/* Audio Settings Card */}
        {ready && (
          <div className="bg-white/95 rounded-3xl shadow-2xl p-6 max-w-sm w-full">
            <h2 className="text-lg font-extrabold text-gray-800 mb-4 text-center">🔊 Pengaturan Suara</h2>

            {/* Music Volume */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-gray-700 flex items-center gap-2">
                  🎵 Musik Latar
                </span>
                <span className="font-extrabold text-sm text-purple-600 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  {musicVol}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={musicVol}
                onChange={(e) => handleMusicChange(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #7c3aed ${musicVol}%, #e5e7eb ${musicVol}%)`,
                }}
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>Mati</span>
                <span>Maks</span>
              </div>
            </div>

            {/* Voice Volume */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-gray-700 flex items-center gap-2">
                  🗣️ Suara Huruf
                </span>
                <span className="font-extrabold text-sm text-blue-600 bg-blue-100 px-2.5 py-0.5 rounded-full">
                  {voiceVol}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={voiceVol}
                onChange={(e) => handleVoiceChange(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #2563eb ${voiceVol}%, #e5e7eb ${voiceVol}%)`,
                }}
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>Mati</span>
                <span>Maks</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
