'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getProgress } from '@/lib/progress';

export default function ProgressPage() {
  const progress = getProgress();
  const total = 26;
  const learned = progress.lettersLearned.length;
  const pct = Math.round((learned / total) * 100);

  const achievements = [
    { icon: '⭐', label: 'Rajin Belajar', unlocked: learned >= 5 },
    { icon: '📖', label: 'Pintar Huruf', unlocked: learned >= 13 },
    { icon: '🏆', label: 'Hebat!', unlocked: learned >= 26 },
  ];

  const stickers = ['🦉', '⭐', '✏️', '🎓', '❓'];

  // Donut ring via SVG
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg,#7c3aed 0%,#9333ea 60%,#a855f7 100%)' }}
    >
      {/* Confetti decoration */}
      {['🎊', '🎉', '✨', '🌟', '🎊'].map((c, i) => (
        <span key={i} className="absolute text-xl pointer-events-none opacity-60" style={{ top: `${10 + i * 15}%`, left: `${5 + i * 20}%` }}>{c}</span>
      ))}

      {/* ── Purple header ── */}
      <div
        className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#5b21b6,#7c3aed)', boxShadow: '0 4px 0 #4c1d95' }}
      >
        <Link
          href="/"
          className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-sm sm:text-lg">
          Hebat! Kamu semakin pintar!
        </span>
        <Link
          href="/"
          className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all"
        >
          🏠
        </Link>
      </div>

      {/* ── Main ── */}
      <div className="relative z-10 flex-1 flex items-center px-4 sm:px-8 gap-4 sm:gap-8 pb-4">
        {/* Left: progress + achievements */}
        <div className="flex flex-col gap-4 flex-1">
          {/* Progress donut */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xl">
            <p className="text-purple-700 font-extrabold text-sm sm:text-base mb-3">Progress Belajar</p>
            <div className="flex items-center gap-4">
              {/* SVG donut */}
              <svg width={100} height={100} viewBox="0 0 100 100" className="flex-shrink-0">
                <circle cx={50} cy={50} r={r} fill="none" stroke="#e9d5ff" strokeWidth={14} />
                <circle
                  cx={50} cy={50} r={r} fill="none"
                  stroke="#7c3aed" strokeWidth={14}
                  strokeDasharray={`${dash} ${circ}`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <text x={50} y={54} textAnchor="middle" fontSize={18} fontWeight={800} fill="#7c3aed">{pct}%</text>
              </svg>
              <div>
                <p className="text-gray-600 text-xs sm:text-sm font-bold leading-relaxed">
                  Kamu sudah belajar<br />
                  <span className="text-purple-700 font-extrabold">{learned} dari {total} materi</span>
                </p>
              </div>
            </div>
          </div>

          {/* Sticker collection */}
          <div className="bg-white rounded-3xl p-4 shadow-xl">
            <p className="text-purple-700 font-extrabold text-sm mb-3">Koleksi Stiker</p>
            <div className="flex gap-3">
              {stickers.map((s, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-2xl border-2 transition-all ${i < learned / 6 ? 'bg-yellow-50 border-yellow-300 shadow-md' : 'bg-gray-100 border-gray-200 opacity-40 grayscale'}`}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: achievements + owl */}
        <div className="flex flex-col gap-3 items-center flex-shrink-0">
          {/* Achievements */}
          <div className="bg-white rounded-3xl p-4 shadow-xl w-full max-w-[200px]">
            <p className="text-purple-700 font-extrabold text-sm mb-3 text-center">Pencapaian</p>
            <div className="flex justify-around gap-2">
              {achievements.map((a) => (
                <div key={a.label} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-2xl border-2 transition-all ${a.unlocked ? 'bg-yellow-50 border-yellow-300 shadow-md' : 'bg-gray-100 border-gray-200 opacity-40 grayscale'}`}
                  >
                    {a.icon}
                  </div>
                  <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold text-center">{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Owl trophy */}
          <div className="relative">
            <Image
              src="/assets/owl/owl_amazed.png"
              alt="owl"
              width={130}
              height={130}
              className="object-contain float"
              loading="lazy"
            />
            <span className="absolute bottom-2 right-0 text-3xl">🏆</span>
          </div>
        </div>
      </div>
    </div>
  );
}
