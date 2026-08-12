'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getMusicVolume, setMusicVolume, getVoiceVolume, setVoiceVolume } from '@/lib/audioSettings';
import { motion } from 'framer-motion';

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

  const features = [
    { icon: '/assets/icon/menulis_kata.png', title: 'Menulis Huruf', desc: 'Belajar menulis huruf dengan tracing interaktif' },
    { icon: '/assets/icon/reading_learn.png', title: 'Membaca Kata', desc: 'Merangkai huruf menjadi kata-kata sederhana' },
    { icon: '/assets/icon/games.png', title: 'Permainan', desc: 'Belajar sambil bermain dengan tema menarik' },
    { icon: '/assets/icon/journey_icon.png', title: 'Sistem Bintang', desc: 'Kumpulkan bintang dan naik level!' },
  ];

  const themes = [
    { icon: '/assets/icon/buah_buahan.png', name: 'Buah-buahan' },
    { icon: '/assets/icon/tanaman_hias.png', name: 'Tanaman Hias' },
    { icon: '/assets/icon/sayur_sayuran.png', name: 'Tanaman Sayur' },
    { icon: '/assets/icon/tanaman_pohon.png', name: 'Tanaman Obat' },
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%)' }}
    >
      {/* Header - Same style as other pages */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#2563eb,#3b82f6)', boxShadow: '0 6px 0 #1e40af' }}
          >
            ℹ️ Tentang Hurpin
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* Content - Mobile: Vertical Scroll, Desktop: Grid Horizontal No Scroll */}
      <div className="relative z-10 flex-1 overflow-y-auto lg:overflow-hidden px-3 sm:px-4 py-4 sm:py-6 min-h-0">
        
        {/* Mobile Layout (< lg) - Scrollable Vertical */}
        <div className="lg:hidden space-y-4">
          
          {/* Hero Mobile */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white/95 rounded-2xl shadow-xl p-4 text-center"
          >
            <div className="flex justify-center mb-3">
              <Image src="/assets/owl/owl_amazed.png" alt="owl" width={120} height={120} 
                className="w-20 h-20 object-contain drop-shadow-xl" />
            </div>
            <h1 className="text-2xl font-extrabold text-purple-700 mb-2">Hurpin</h1>
            <p className="text-sm text-purple-600 font-bold mb-2">Huruf Pintar</p>
            <p className="text-gray-700 text-xs leading-relaxed mb-4">
              Platform edukasi membaca interaktif untuk anak usia 4–7 tahun. 
              Belajar mengenal, memahami, membaca, dan menulis huruf dengan cara yang menyenangkan!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/belajar"
                className="bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold px-4 py-2 rounded-full shadow transition-all text-xs">
                🎓 Mulai Belajar
              </Link>
              <Link href="/permainan"
                className="bg-green-600 hover:bg-green-700 active:scale-95 text-white font-extrabold px-4 py-2 rounded-full shadow transition-all text-xs">
                🎮 Main Sekarang
              </Link>
            </div>
          </motion.div>

          {/* Features Mobile */}
          <div className="bg-white/95 rounded-2xl shadow-xl p-4">
            <h2 className="text-base font-extrabold text-gray-800 mb-3 text-center">✨ Fitur Pembelajaran</h2>
            <div className="grid grid-cols-2 gap-2">
              {features.map((feature, idx) => (
                <motion.div key={idx} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-3 text-center border-2 border-purple-100">
                  <div className="flex justify-center mb-1">
                    <Image src={feature.icon} alt={feature.title} width={48} height={48} className="object-contain" />
                  </div>
                  <h3 className="font-extrabold text-gray-800 text-xs mb-1">{feature.title}</h3>
                  <p className="text-[10px] text-gray-600 leading-snug">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Themes Mobile */}
          <div className="bg-white/95 rounded-2xl shadow-xl p-4">
            <h2 className="text-base font-extrabold text-gray-800 mb-3 text-center">🎨 Tema Permainan</h2>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((theme, idx) => (
                <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                  className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-3 text-center border-2 border-green-100">
                  <div className="flex justify-center mb-1">
                    <Image src={theme.icon} alt={theme.name} width={56} height={56} className="object-contain" />
                  </div>
                  <p className="font-bold text-gray-800 text-[10px] leading-tight">{theme.name}</p>
                </motion.div>
              ))}
            </div>
            <p className="text-center text-[10px] text-gray-500 mt-3 leading-relaxed">
              Setiap tema memiliki 4 mode: Mengenali, Memahami, Membaca, dan Menulis
            </p>
          </div>

          {/* How to Play Mobile */}
          <div className="bg-white/95 rounded-2xl shadow-xl p-4">
            <h2 className="text-base font-extrabold text-gray-800 mb-3 text-center">📚 Cara Bermain</h2>
            <div className="space-y-2">
              {[
                { num: 1, color: 'bg-purple-500', label: 'Pilih Mode:', text: 'Belajar huruf, menulis, atau bermain', textColor: 'text-purple-700' },
                { num: 2, color: 'bg-blue-500', label: 'Ikuti Instruksi:', text: 'Burung hantu akan membimbing kamu', textColor: 'text-blue-700' },
                { num: 3, color: 'bg-green-500', label: 'Kumpulkan Bintang:', text: 'Semakin bagus jawabanmu, semakin banyak bintang!', textColor: 'text-green-700' },
                { num: 4, color: 'bg-yellow-500', label: 'Naik Level:', text: 'Kumpulkan bintang untuk naik level dan buka badge!', textColor: 'text-yellow-700' }
              ].map((step) => (
                <div key={step.num} className="flex gap-2 items-start">
                  <div className={`w-6 h-6 rounded-full ${step.color} text-white flex items-center justify-center font-extrabold text-xs flex-shrink-0`}>{step.num}</div>
                  <p className="text-xs text-gray-700 leading-relaxed flex-1">
                    <span className={`font-bold ${step.textColor}`}>{step.label}</span> {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Audio Settings Mobile */}
          {ready && (
            <div className="bg-white/95 rounded-2xl shadow-xl p-4">
              <h2 className="text-base font-extrabold text-gray-800 mb-3 text-center">🔊 Pengaturan Suara</h2>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-gray-700 flex items-center gap-2">🎵 Musik Latar</span>
                  <span className="font-extrabold text-xs text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">{musicVol}%</span>
                </div>
                <input type="range" min={0} max={100} value={musicVol} onChange={(e) => handleMusicChange(Number(e.target.value))}
                  className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #7c3aed ${musicVol}%, #e5e7eb ${musicVol}%)` }} />
                <div className="flex justify-between text-[9px] text-gray-400 mt-1">
                  <span>Mati</span><span>Maks</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-gray-700 flex items-center gap-2">🗣️ Suara Huruf</span>
                  <span className="font-extrabold text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">{voiceVol}%</span>
                </div>
                <input type="range" min={0} max={100} value={voiceVol} onChange={(e) => handleVoiceChange(Number(e.target.value))}
                  className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                  style={{ background: `linear-gradient(to right, #2563eb ${voiceVol}%, #e5e7eb ${voiceVol}%)` }} />
                <div className="flex justify-between text-[9px] text-gray-400 mt-1">
                  <span>Mati</span><span>Maks</span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Mobile */}
          <div className="bg-white/80 rounded-2xl shadow-lg p-3 text-center">
            <p className="text-[10px] text-gray-600 leading-relaxed">
              <span className="font-bold text-purple-700">Hurpin</span> - Platform Edukasi Membaca<br />
              Dibuat dengan ❤️ untuk anak-anak Indonesia
            </p>
          </div>

        </div>

        {/* Desktop Layout (>= lg) - 3 Column Grid, No Scroll */}
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4 xl:gap-5 h-full max-w-7xl mx-auto">
          
          {/* Left Column */}
          <div className="flex flex-col gap-4 xl:gap-5 overflow-y-auto pr-2 scrollbar-thin">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="bg-white/95 rounded-2xl xl:rounded-3xl shadow-xl p-5 xl:p-6 text-center">
              <div className="flex justify-center mb-4">
                <Image src="/assets/owl/owl_amazed.png" alt="owl" width={140} height={140} 
                  className="object-contain drop-shadow-xl" />
              </div>
              <h1 className="text-3xl xl:text-4xl font-extrabold text-purple-700 mb-2">Hurpin</h1>
              <p className="text-base xl:text-lg text-purple-600 font-bold mb-3">Huruf Pintar</p>
              <p className="text-gray-700 text-sm xl:text-base leading-relaxed mb-5">
                Platform edukasi membaca interaktif untuk anak usia 4–7 tahun. 
                Belajar mengenal, memahami, membaca, dan menulis huruf dengan cara yang menyenangkan!
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/belajar"
                  className="bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold px-6 py-3 rounded-full shadow transition-all text-sm xl:text-base">
                  🎓 Mulai Belajar
                </Link>
                <Link href="/permainan"
                  className="bg-green-600 hover:bg-green-700 active:scale-95 text-white font-extrabold px-6 py-3 rounded-full shadow transition-all text-sm xl:text-base">
                  🎮 Main Sekarang
                </Link>
              </div>
            </motion.div>

            <div className="bg-white/80 rounded-2xl shadow-lg p-4 text-center mt-auto">
              <p className="text-xs xl:text-sm text-gray-600 leading-relaxed">
                <span className="font-bold text-purple-700">Hurpin</span> - Platform Edukasi Membaca<br />
                Dibuat dengan ❤️ untuk anak-anak Indonesia
              </p>
            </div>
          </div>

          {/* Middle Column */}
          <div className="flex flex-col gap-4 xl:gap-5 overflow-y-auto pr-2 scrollbar-thin">
            <div className="bg-white/95 rounded-2xl xl:rounded-3xl shadow-xl p-5 xl:p-6">
              <h2 className="text-lg xl:text-xl font-extrabold text-gray-800 mb-4 text-center">✨ Fitur Pembelajaran</h2>
              <div className="grid grid-cols-2 gap-3 xl:gap-4">
                {features.map((feature, idx) => (
                  <motion.div key={idx} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl xl:rounded-2xl p-4 xl:p-5 text-center border-2 border-purple-100">
                    <div className="flex justify-center mb-2">
                      <Image src={feature.icon} alt={feature.title} width={72} height={72} className="object-contain" />
                    </div>
                    <h3 className="font-extrabold text-gray-800 text-sm xl:text-base mb-1">{feature.title}</h3>
                    <p className="text-xs xl:text-sm text-gray-600 leading-snug">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="bg-white/95 rounded-2xl xl:rounded-3xl shadow-xl p-5 xl:p-6">
              <h2 className="text-lg xl:text-xl font-extrabold text-gray-800 mb-4 text-center">🎨 Tema Permainan</h2>
              <div className="grid grid-cols-2 gap-3 xl:gap-4">
                {themes.map((theme, idx) => (
                  <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4 + idx * 0.1 }}
                    className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl xl:rounded-2xl p-4 xl:p-5 text-center border-2 border-green-100">
                    <div className="flex justify-center mb-2">
                      <Image src={theme.icon} alt={theme.name} width={80} height={80} className="object-contain" />
                    </div>
                    <p className="font-bold text-gray-800 text-xs xl:text-sm leading-tight">{theme.name}</p>
                  </motion.div>
                ))}
              </div>
              <p className="text-center text-xs xl:text-sm text-gray-500 mt-4 leading-relaxed">
                Setiap tema memiliki 4 mode: Mengenali, Memahami, Membaca, dan Menulis
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 xl:gap-5 overflow-y-auto pr-2 scrollbar-thin">
            <div className="bg-white/95 rounded-2xl xl:rounded-3xl shadow-xl p-5 xl:p-6">
              <h2 className="text-lg xl:text-xl font-extrabold text-gray-800 mb-4 text-center">📚 Cara Bermain</h2>
              <div className="space-y-3 xl:space-y-4">
                {[
                  { num: 1, color: 'bg-purple-500', label: 'Pilih Mode:', text: 'Belajar huruf, menulis, atau bermain', textColor: 'text-purple-700' },
                  { num: 2, color: 'bg-blue-500', label: 'Ikuti Instruksi:', text: 'Burung hantu akan membimbing kamu', textColor: 'text-blue-700' },
                  { num: 3, color: 'bg-green-500', label: 'Kumpulkan Bintang:', text: 'Semakin bagus jawabanmu, semakin banyak bintang!', textColor: 'text-green-700' },
                  { num: 4, color: 'bg-yellow-500', label: 'Naik Level:', text: 'Kumpulkan bintang untuk naik level dan buka badge!', textColor: 'text-yellow-700' }
                ].map((step) => (
                  <div key={step.num} className="flex gap-3 items-start">
                    <div className={`w-8 h-8 rounded-full ${step.color} text-white flex items-center justify-center font-extrabold text-sm flex-shrink-0`}>{step.num}</div>
                    <p className="text-sm xl:text-base text-gray-700 leading-relaxed flex-1">
                      <span className={`font-bold ${step.textColor}`}>{step.label}</span> {step.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {ready && (
              <div className="bg-white/95 rounded-2xl xl:rounded-3xl shadow-xl p-5 xl:p-6">
                <h2 className="text-lg xl:text-xl font-extrabold text-gray-800 mb-4 text-center">🔊 Pengaturan Suara</h2>
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm xl:text-base text-gray-700 flex items-center gap-2">🎵 Musik Latar</span>
                    <span className="font-extrabold text-sm xl:text-base text-purple-600 bg-purple-100 px-3 py-1 rounded-full">{musicVol}%</span>
                  </div>
                  <input type="range" min={0} max={100} value={musicVol} onChange={(e) => handleMusicChange(Number(e.target.value))}
                    className="w-full h-3 rounded-full appearance-none cursor-pointer"
                    style={{ background: `linear-gradient(to right, #7c3aed ${musicVol}%, #e5e7eb ${musicVol}%)` }} />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Mati</span><span>Maks</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm xl:text-base text-gray-700 flex items-center gap-2">🗣️ Suara Huruf</span>
                    <span className="font-extrabold text-sm xl:text-base text-blue-600 bg-blue-100 px-3 py-1 rounded-full">{voiceVol}%</span>
                  </div>
                  <input type="range" min={0} max={100} value={voiceVol} onChange={(e) => handleVoiceChange(Number(e.target.value))}
                    className="w-full h-3 rounded-full appearance-none cursor-pointer"
                    style={{ background: `linear-gradient(to right, #2563eb ${voiceVol}%, #e5e7eb ${voiceVol}%)` }} />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Mati</span><span>Maks</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
