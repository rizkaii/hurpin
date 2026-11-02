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
    { icon: '✏️', title: 'Menulis Huruf', desc: 'Tracing interaktif' },
    { icon: '📖', title: 'Membaca Kata', desc: 'Merangkai kata' },
    { icon: '🎮', title: 'Permainan', desc: 'Belajar bermain' },
    { icon: '⭐', title: 'Sistem Bintang', desc: 'Naik level!' },
  ];

  const steps = [
    { num: 1, color: '#7c3aed', label: 'Pilih Mode', text: 'Huruf, menulis, atau bermain' },
    { num: 2, color: '#2563eb', label: 'Ikuti Instruksi', text: 'Burung hantu membimbingmu' },
    { num: 3, color: '#16a34a', label: 'Kumpulkan Bintang', text: 'Jawab dengan benar' },
    { num: 4, color: '#d97706', label: 'Naik Level', text: 'Buka badge baru!' },
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(145deg,#ede9fe 0%,#dbeafe 50%,#bfdbfe 100%)' }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div
          className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl"
          style={{ background: 'linear-gradient(135deg,#2563eb,#3b82f6)', boxShadow: '0 6px 0 #1e40af', fontFamily: '"Fredoka", sans-serif' }}
        >
          ℹ️ Tentang Hurpin
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex-1 min-h-0 px-3 sm:px-5 pb-3 pt-1">

        {/* ════ MOBILE (< lg): compact single-column, no scroll ════════════ */}
        <div className="lg:hidden h-full flex flex-col gap-2">

          {/* Hero row */}
          <motion.div
            initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-3 bg-white/90 rounded-2xl shadow-lg px-4 py-3"
          >
            <Image src="/assets/owl/owl_amazed.png" alt="owl" width={64} height={64}
              className="w-14 h-14 object-contain drop-shadow-lg flex-shrink-0" />
            <div className="flex-1">
              <h1 className="text-lg font-extrabold text-purple-700 leading-tight" style={{ fontFamily: '"Fredoka", sans-serif' }}>Hurpin</h1>
              <p className="text-[11px] font-bold text-purple-500">Huruf Pintar</p>
              <p className="text-[10px] text-gray-600 leading-relaxed mt-0.5">
                Platform edukasi membaca interaktif untuk anak usia 4–7 tahun.
              </p>
            </div>
          </motion.div>

          {/* Features 2×2 */}
          <div className="grid grid-cols-4 gap-1.5">
            {features.map((f, i) => (
              <motion.div key={i} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white/90 rounded-xl py-2 px-1.5 text-center shadow-md border border-purple-100"
              >
                <div className="text-2xl leading-none mb-1">{f.icon}</div>
                <p className="font-extrabold text-[9px] text-gray-700 leading-tight">{f.title}</p>
                <p className="text-[8px] text-gray-500 leading-tight mt-0.5">{f.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Steps + Audio side-by-side */}
          <div className="flex gap-2 flex-1 min-h-0">

            {/* Steps */}
            <div className="bg-white/90 rounded-2xl shadow-lg px-3 py-3 flex-1">
              <h2 className="text-[11px] font-extrabold text-gray-700 mb-2 text-center">📚 Cara Bermain</h2>
              <div className="space-y-1.5">
                {steps.map(s => (
                  <div key={s.num} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full text-white flex items-center justify-center font-extrabold text-[9px] flex-shrink-0"
                      style={{ background: s.color }}>{s.num}</div>
                    <div>
                      <p className="font-bold text-[9px] leading-tight" style={{ color: s.color }}>{s.label}</p>
                      <p className="text-[8px] text-gray-500 leading-tight">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audio */}
            {ready && (
              <div className="bg-white/90 rounded-2xl shadow-lg px-3 py-3 flex-1">
                <h2 className="text-[11px] font-extrabold text-gray-700 mb-2 text-center">🔊 Suara</h2>
                <div className="space-y-3">
                  {[
                    { label: '🎵 Musik', val: musicVol, set: handleMusicChange, color: '#7c3aed', bg: '#ede9fe' },
                    { label: '🗣️ Voice', val: voiceVol, set: handleVoiceChange, color: '#2563eb', bg: '#dbeafe' },
                  ].map(({ label, val, set, color, bg }) => (
                    <div key={label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[9px] font-bold text-gray-700">{label}</span>
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full"
                          style={{ color, background: bg }}>{val}%</span>
                      </div>
                      <input type="range" min={0} max={100} value={val}
                        onChange={e => set(Number(e.target.value))}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{ background: `linear-gradient(to right, ${color} ${val}%, #e5e7eb ${val}%)` }} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="flex gap-2">
            <Link href="/belajar"
              className="flex-1 text-center text-white font-extrabold text-[11px] py-2.5 rounded-2xl shadow-lg transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 4px 0 #4c1d95', fontFamily: '"Fredoka", sans-serif' }}>
              🎓 Mulai Belajar
            </Link>
            <Link href="/permainan"
              className="flex-1 text-center text-white font-extrabold text-[11px] py-2.5 rounded-2xl shadow-lg transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 4px 0 #166534', fontFamily: '"Fredoka", sans-serif' }}>
              🎮 Main Sekarang
            </Link>
          </div>
        </div>

        {/* ════ DESKTOP (≥ lg): 2-column, perfectly fitting ════════════════ */}
        <div className="hidden lg:flex h-full gap-4 xl:gap-5">

          {/* ── Left column ──────────────────────────────────────────────── */}
          <div className="flex flex-col gap-3 xl:gap-4 w-72 xl:w-80 flex-shrink-0">

            {/* Hero card – compact so audio card has room */}
            <motion.div
              initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              className="bg-white/95 rounded-3xl shadow-xl p-4 text-center flex flex-col items-center"
            >
              <Image src="/assets/owl/owl_amazed.png" alt="owl" width={88} height={88}
                className="object-contain drop-shadow-2xl mb-2" />
              <h1 className="text-2xl xl:text-3xl font-extrabold text-purple-700" style={{ fontFamily: '"Fredoka", sans-serif' }}>Hurpin</h1>
              <p className="text-xs font-bold text-purple-500 mb-1">Huruf Pintar</p>
              <p className="text-gray-600 text-xs leading-relaxed text-center mb-3">
                Platform edukasi membaca interaktif untuk anak usia 4–7 tahun.
              </p>
              <div className="flex flex-col gap-2 w-full">
                <Link href="/belajar"
                  className="text-center text-white font-extrabold text-xs py-2 rounded-2xl shadow-lg transition-all active:scale-95 hover:brightness-110"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 4px 0 #4c1d95', fontFamily: '"Fredoka", sans-serif' }}>
                  🎓 Mulai Belajar
                </Link>
                <Link href="/permainan"
                  className="text-center text-white font-extrabold text-xs py-2 rounded-2xl shadow-lg transition-all active:scale-95 hover:brightness-110"
                  style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 4px 0 #166534', fontFamily: '"Fredoka", sans-serif' }}>
                  🎮 Main Sekarang
                </Link>
              </div>
            </motion.div>

            {/* Audio settings */}
            {ready && (
              <motion.div
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 }}
                className="bg-white/95 rounded-3xl shadow-xl p-5 xl:p-6 flex-1"
              >
                <h2 className="text-base xl:text-lg font-extrabold text-gray-800 mb-4 text-center">🔊 Pengaturan Suara</h2>
                <div className="space-y-4 xl:space-y-5">
                  {[
                    { label: '🎵 Musik Latar', val: musicVol, set: handleMusicChange, color: '#7c3aed', bg: '#ede9fe' },
                    { label: '🗣️ Suara Huruf', val: voiceVol, set: handleVoiceChange, color: '#2563eb', bg: '#dbeafe' },
                  ].map(({ label, val, set, color, bg }) => (
                    <div key={label}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-gray-700">{label}</span>
                        <span className="text-sm font-extrabold px-2.5 py-0.5 rounded-full"
                          style={{ color, background: bg }}>{val}%</span>
                      </div>
                      <input type="range" min={0} max={100} value={val}
                        onChange={e => set(Number(e.target.value))}
                        className="w-full h-3 rounded-full appearance-none cursor-pointer"
                        style={{ background: `linear-gradient(to right, ${color} ${val}%, #e5e7eb ${val}%)` }} />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                        <span>Mati</span><span>Maks</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Footer */}
            <div className="text-center text-[10px] xl:text-xs text-gray-500 leading-relaxed pb-1">
              <span className="font-bold text-purple-600">Hurpin</span> · Dibuat dengan ❤️ untuk anak-anak Indonesia
            </div>
          </div>

          {/* ── Right column ─────────────────────────────────────────────── */}
          <div className="flex flex-col gap-3 xl:gap-4 flex-1 min-w-0">

            {/* Features 2×2 */}
            <motion.div
              initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
              className="bg-white/95 rounded-3xl shadow-xl p-5 xl:p-6"
            >
              <h2 className="text-base xl:text-lg font-extrabold text-gray-800 mb-3 text-center">✨ Fitur Pembelajaran</h2>
              <div className="grid grid-cols-4 gap-3">
                {features.map((f, i) => (
                  <motion.div key={i} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.08 }}
                    className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-3 xl:p-4 text-center border-2 border-purple-100 hover:scale-105 transition-transform"
                  >
                    <div className="text-3xl xl:text-4xl mb-2">{f.icon}</div>
                    <h3 className="font-extrabold text-gray-800 text-xs xl:text-sm leading-tight mb-1">{f.title}</h3>
                    <p className="text-[10px] xl:text-xs text-gray-500 leading-snug">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Steps */}
            <motion.div
              initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="bg-white/95 rounded-3xl shadow-xl p-5 xl:p-6 flex-1"
            >
              <h2 className="text-base xl:text-lg font-extrabold text-gray-800 mb-4 text-center">📚 Cara Bermain</h2>
              <div className="grid grid-cols-2 gap-3 xl:gap-4 h-[calc(100%-3rem)]">
                {steps.map((s, i) => (
                  <motion.div key={s.num} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.25 + i * 0.08 }}
                    className="flex gap-3 items-start p-3 xl:p-4 rounded-2xl border-2"
                    style={{ borderColor: s.color + '33', background: s.color + '0d' }}
                  >
                    <div className="w-8 h-8 xl:w-9 xl:h-9 rounded-full text-white flex items-center justify-center font-extrabold text-sm flex-shrink-0 shadow-md"
                      style={{ background: s.color }}>
                      {s.num}
                    </div>
                    <div>
                      <p className="font-extrabold text-sm xl:text-base" style={{ color: s.color }}>{s.label}</p>
                      <p className="text-xs xl:text-sm text-gray-600 leading-snug mt-0.5">{s.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
