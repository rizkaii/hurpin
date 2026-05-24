'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Letter, QuizQuestion } from '@/lib/types';
import { generateQuizQuestion, getAllLetters } from '@/lib/letters';
import { recordQuizAnswer } from '@/lib/progress';
import { speakWord, speakLetter } from '@/lib/sound';

type GameView = 'menu' | 'tebak';

// ── Game cards ──────────────────────────────────
const gameCards = [
  {
    id: 'tebak', label: 'Tebak Huruf', desc: 'Pilih huruf yang tepat!',
    icon: '🔤', color: 'from-pink-400 to-rose-500', border: 'border-pink-200',
  },
  {
    id: 'pasang', label: 'Pasangkan Gambar', desc: 'Cocokkan gambar & huruf',
    icon: '🧩', color: 'from-yellow-400 to-orange-400', border: 'border-yellow-200',
  },
  {
    id: 'isi', label: 'Isi Huruf', desc: 'Lengkapi huruf yang hilang',
    icon: '✍️', color: 'from-green-400 to-emerald-500', border: 'border-green-200',
  },
  {
    id: 'urut', label: 'Urutkan Huruf', desc: 'Susun huruf sesuai urutan',
    icon: '🔢', color: 'from-sky-400 to-blue-500', border: 'border-sky-200',
  },
  {
    id: 'balon', label: 'Balon Huruf', desc: 'Pecahkan balon yang benar',
    icon: '🎈', color: 'from-purple-400 to-indigo-500', border: 'border-purple-200',
  },
  {
    id: 'memori', label: 'Memori Huruf', desc: 'Temukan pasangan huruf',
    icon: '🧠', color: 'from-amber-400 to-red-400', border: 'border-amber-200',
  },
];

const optionColors = [
  { circle: '#4ade80', shadow: '#16a34a', text: 'white' },
  { circle: '#60a5fa', shadow: '#2563eb', text: 'white' },
  { circle: '#f87171', shadow: '#dc2626', text: 'white' },
  { circle: '#fb923c', shadow: '#c2410c', text: 'white' },
];

export default function TebakPage() {
  const [gameView, setGameView] = useState<GameView>('menu');
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [selected, setSelected] = useState<Letter | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const newQuestion = () => {
    const letters = getAllLetters();
    const rnd = letters[Math.floor(Math.random() * letters.length)].letter;
    setQuestion(generateQuizQuestion(rnd));
    setSelected(null);
    setShowResult(false);
  };

  const startTebak = () => { newQuestion(); setGameView('tebak'); };

  const handleAnswer = (ans: Letter) => {
    if (showResult || !question) return;
    setSelected(ans);
    setShowResult(true);
    const ok = ans === question.correctAnswer;
    recordQuizAnswer(ok);
    setScore((p) => ({ correct: p.correct + (ok ? 1 : 0), total: p.total + 1 }));
    setTimeout(newQuestion, 1600);
  };

  // ═══════════════════════════════════════════════════════════════
  // PANEL — Tebak Huruf game
  // ═══════════════════════════════════════════════════════════════
  if (gameView === 'tebak' && question) {
    const pct = score.total > 0 ? (score.correct / score.total) * 100 : 0;

    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
            <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
          </video>
        </div>

        {/* ── Header bar ── */}
        <div
          className="relative z-10 flex items-center gap-2 px-4 py-3"
          style={{ background: 'linear-gradient(90deg,#0891b2,#06b6d4)', boxShadow: '0 4px 0 #0e7490' }}
        >
          <button
            onClick={() => setGameView('menu')}
            className="w-10 h-10 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all flex-shrink-0"
          >
            ←
          </button>
          <span className="flex-1 text-center text-white font-extrabold text-sm sm:text-lg">
            Ayo, pilih huruf yang sesuai!
          </span>
          <div
            className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full flex-shrink-0"
            style={{ boxShadow: '0 3px 0 #d97706' }}
          >
            ⭐ {score.correct}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 gap-4 sm:gap-8 pb-4">
          {/* Word image card */}
          <div className="bg-white rounded-3xl shadow-xl border-2 border-blue-100 p-4 sm:p-6 flex flex-col items-center gap-3 w-full max-w-xs sm:max-w-sm">
            <p className="text-sm sm:text-lg font-extrabold text-blue-900 text-center">
              Huruf awal dari gambar ini adalah...
            </p>
            <div className="w-32 h-32 sm:w-44 sm:h-44 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-center justify-center shadow-inner text-7xl sm:text-8xl">
              🖼️
            </div>
            <button
              onClick={() => speakWord(question.word)}
              className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 active:scale-95 text-blue-700 font-extrabold px-5 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all border-b-2 border-blue-300 text-sm sm:text-base"
            >
              🔊 {question.word}
            </button>
          </div>

          {/* Letter options */}
          <div className="flex flex-col items-center gap-4">
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              {question.options.map((opt, idx) => {
                const col = optionColors[idx % optionColors.length];
                let bg = col.circle;
                let shadow = col.shadow;
                let scale = '';

                if (showResult) {
                  if (opt === question.correctAnswer) { bg = '#22c55e'; shadow = '#15803d'; scale = 'scale-110'; }
                  else if (opt === selected) { bg = '#ef4444'; shadow = '#b91c1c'; }
                  else { bg = '#d1d5db'; shadow = '#9ca3af'; }
                }

                return (
                  <div key={opt} className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => handleAnswer(opt)}
                      disabled={showResult}
                      className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full font-extrabold uppercase transition-all text-4xl sm:text-6xl text-white flex items-center justify-center shadow-lg ${!showResult ? 'hover:scale-105 active:scale-95' : ''} ${scale}`}
                      style={{ background: bg, boxShadow: `0 6px 0 ${shadow}` }}
                    >
                      {opt}
                    </button>
                    <button
                      onClick={() => speakLetter(opt)}
                      className="w-8 h-8 sm:w-9 sm:h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-blue-600 text-sm shadow border border-blue-200 transition-all"
                    >
                      🔊
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-xs sm:max-w-sm">
              <div className="w-full h-4 sm:h-5 bg-white/60 rounded-full overflow-hidden border border-blue-200 relative">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#38bdf8,#0ea5e9)' }}
                />
                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-base sm:text-lg">🎁</span>
              </div>
            </div>

            {/* Feedback */}
            {showResult && (
              <div
                className={`font-extrabold px-5 py-2.5 rounded-2xl text-center border-2 border-b-4 text-sm sm:text-lg ${
                  selected === question.correctAnswer
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-red-100 text-red-600 border-red-300'
                }`}
              >
                {selected === question.correctAnswer ? '🎉 Benar! Hebat!' : `😊 Jawabannya: ${question.correctAnswer.toUpperCase()}`}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // PANEL — Permainan menu (grid cards)
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* ── Header banner ── */}
      <div
        className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#16a34a,#15803d)', boxShadow: '0 4px 0 #14532d' }}
      >
        <Link
          href="/"
          className="w-10 h-10 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all flex-shrink-0"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-base sm:text-xl">
          🎮 Ayo main sambil belajar!
        </span>
        <div className="w-10 flex-shrink-0" />
      </div>

      {/* ── Main ── */}
      <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 sm:px-8 gap-4 sm:gap-8 pb-4">
        {/* Owl — hidden on mobile */}
        <div className="hidden sm:flex flex-col items-center flex-shrink-0 gap-2">
          <div className="bg-white rounded-2xl border-2 border-green-200 px-4 py-2 text-sm font-extrabold text-gray-700 shadow-md">
            Mau main apa?
          </div>
          <Image
            src="/assets/owl/owl_looking.png"
            alt="owl"
            width={160}
            height={160}
            className="object-contain drop-shadow-xl"
            loading="lazy"
          />
        </div>

        {/* Game grid — 2 cols on mobile, 3 cols on tablet/landscape */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 max-w-[700px]">
          {gameCards.map((card) => (
            <button
              key={card.id}
              onClick={card.id === 'tebak' ? startTebak : undefined}
              className={`group relative flex flex-col items-center justify-center gap-2 sm:gap-3 text-white font-extrabold p-5 sm:p-6 rounded-2xl transition-all hover:scale-105 active:scale-95 bg-gradient-to-br ${card.color} shadow-xl hover:shadow-2xl border-4 ${card.border} min-h-[140px] sm:min-h-[170px]`}
            >
              <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="text-4xl sm:text-5xl relative z-10">{card.icon}</span>
              <span className="text-sm sm:text-base text-center leading-tight relative z-10 font-extrabold">{card.label}</span>
              <span className="text-[10px] sm:text-xs text-center leading-tight relative z-10 opacity-80">{card.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
