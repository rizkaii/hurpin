'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Letter, QuizQuestion } from '@/lib/types';
import { generateQuizQuestion, getAllLetters } from '@/lib/letters';
import { recordQuizAnswer } from '@/lib/progress';
import { speakWord, speakLetter } from '@/lib/sound';

type GameView = 'menu' | 'tebak';

// ── 3-column game cards matching reference panel 5 ──────────────────────────
const gameCards = [
  {
    id: 'tebak', label: 'Tebak Huruf',
    preview: (
      <div className="flex gap-1.5 mt-1.5 justify-start">
        {[{ l: 'a', c: '#f87171' }, { l: 'b', c: '#60a5fa' }, { l: 'c', c: '#4ade80' }].map((b) => (
          <span key={b.l} className="w-7 h-7 rounded-full text-white font-extrabold text-xs flex items-center justify-center" style={{ background: b.c }}>{b.l}</span>
        ))}
      </div>
    ),
  },
  {
    id: 'pasang', label: 'Pasangkan Gambar',
    preview: (
      <div className="flex gap-2 mt-1.5">
        <span className="w-9 h-9 border-2 border-dashed border-red-300 rounded-lg flex items-center justify-center text-xl">🍎</span>
        <span className="w-9 h-9 border-2 border-gray-200 bg-white rounded-lg flex items-center justify-center font-extrabold text-gray-700">a</span>
      </div>
    ),
  },
  {
    id: 'isi', label: 'Isi Huruf',
    preview: (
      <div className="flex gap-1 mt-1.5">
        {['b', '', 'l', 'a'].map((c, i) =>
          c ? (
            <span key={i} className="w-7 h-7 border-2 border-gray-300 rounded-md flex items-center justify-center font-extrabold text-gray-800 text-xs">{c}</span>
          ) : (
            <span key={i} className="w-7 h-7 border-2 border-dashed border-blue-400 rounded-md bg-blue-50" />
          )
        )}
      </div>
    ),
  },
  {
    id: 'urut', label: 'Urutkan Huruf',
    preview: (
      <div className="flex gap-1.5 mt-1.5">
        {[{ l: 'c', c: '#fb923c' }, { l: 'b', c: '#60a5fa' }, { l: 'a', c: '#34d399' }].map((b) => (
          <span key={b.l} className="w-7 h-7 rounded-lg text-white font-extrabold text-xs flex items-center justify-center" style={{ background: b.c }}>{b.l}</span>
        ))}
      </div>
    ),
  },
  {
    id: 'balon', label: 'Balon Huruf',
    preview: (
      <div className="flex gap-2 mt-1.5">
        {[{ l: 'a', c: '#f87171' }, { l: 'b', c: '#60a5fa' }, { l: 'c', c: '#4ade80' }].map((b) => (
          <div key={b.l} className="flex flex-col items-center">
            <span className="w-7 h-7 rounded-full text-white font-extrabold text-xs flex items-center justify-center" style={{ background: b.c }}>{b.l}</span>
            <span className="w-px h-3 bg-gray-400" />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'memori', label: 'Memori Huruf',
    preview: (
      <div className="flex gap-2 mt-1.5">
        <span className="w-9 h-9 rounded-xl bg-red-400 text-white font-extrabold text-lg flex items-center justify-center">a</span>
        <span className="w-9 h-9 rounded-xl bg-purple-400 text-white font-extrabold text-2xl flex items-center justify-center">?</span>
      </div>
    ),
  },
];

const optionColors = [
  { circle: '#4ade80', shadow: '#16a34a', text: 'white' },   // green
  { circle: '#60a5fa', shadow: '#2563eb', text: 'white' },   // blue
  { circle: '#f87171', shadow: '#dc2626', text: 'white' },   // red
  { circle: '#fb923c', shadow: '#c2410c', text: 'white' },   // orange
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
  // PANEL 4 — Tebak Huruf game
  // ═══════════════════════════════════════════════════════════════
  if (gameView === 'tebak' && question) {
    const pct = score.total > 0 ? (score.correct / score.total) * 100 : 0;

    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
        </div>

        {/* ── Teal header bar ── */}
        <div
          className="relative z-10 flex items-center gap-2 px-4 py-3"
          style={{ background: 'linear-gradient(90deg,#0891b2,#06b6d4)', boxShadow: '0 4px 0 #0e7490' }}
        >
          <button
            onClick={() => setGameView('menu')}
            className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all flex-shrink-0"
          >
            ←
          </button>
          <span className="flex-1 text-center text-white font-extrabold text-sm sm:text-base">
            Ayo, pilih huruf yang sesuai!
          </span>
          <div
            className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full flex-shrink-0"
            style={{ boxShadow: '0 3px 0 #d97706' }}
          >
            ⭐ {score.correct}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 gap-3 pb-3">
          <p className="text-sm sm:text-base font-extrabold text-blue-900 text-center">
            Huruf awal dari gambar di bawah ini adalah...
          </p>

          {/* Word image card */}
          <div className="bg-white rounded-3xl shadow-xl border-2 border-blue-100 p-4 flex flex-col items-center gap-2 w-full max-w-xs">
            <div className="w-28 h-28 sm:w-36 sm:h-36 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-center justify-center shadow-inner text-7xl">
              🖼️
            </div>
            <button
              onClick={() => speakWord(question.word)}
              className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 active:scale-95 text-blue-700 font-extrabold px-5 py-2 rounded-full transition-all border-b-2 border-blue-300 text-sm"
            >
              🔊 {question.word}
            </button>
          </div>

          {/* Letter options — 3 large circles */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-sm">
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
                    className={`w-full aspect-square rounded-full font-extrabold uppercase transition-all text-5xl sm:text-6xl text-white flex items-center justify-center shadow-lg ${!showResult ? 'hover:scale-105 active:scale-95' : ''} ${scale}`}
                    style={{ background: bg, boxShadow: `0 6px 0 ${shadow}` }}
                  >
                    {opt}
                  </button>
                  <button
                    onClick={() => speakLetter(opt)}
                    className="w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-blue-600 text-sm shadow border border-blue-200 transition-all"
                  >
                    🔊
                  </button>
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="w-full max-w-sm">
            <div className="w-full h-4 bg-white/60 rounded-full overflow-hidden border border-blue-200 relative">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#38bdf8,#0ea5e9)' }}
              />
              <span className="absolute right-1 top-1/2 -translate-y-1/2 text-base">🎁</span>
            </div>
          </div>

          {/* Feedback */}
          {showResult && (
            <div
              className={`font-extrabold px-5 py-2.5 rounded-2xl text-center border-2 border-b-4 text-sm sm:text-base ${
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
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // PANEL 5 — Permainan menu (3-column grid)
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* ── Green header banner ── */}
      <div
        className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#16a34a,#15803d)', boxShadow: '0 4px 0 #14532d' }}
      >
        <Link
          href="/"
          className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all flex-shrink-0"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-sm sm:text-lg">
          Ayo main sambil belajar!
        </span>
        <div className="w-9 flex-shrink-0" />
      </div>

      {/* ── Main ── */}
      <div className="relative z-10 flex-1 flex items-center px-3 sm:px-5 gap-3 sm:gap-5 pb-3">
        {/* Owl left */}
        <div className="hidden sm:flex flex-col items-center flex-shrink-0">
          <Image
            src="/assets/owl/owl_looking.png"
            alt="owl"
            width={130}
            height={130}
            className="object-contain float"
            loading="lazy"
          />
        </div>

        {/* 3-col game grid */}
        <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-3">
          {gameCards.map((card) => (
            <button
              key={card.id}
              onClick={card.id === 'tebak' ? startTebak : undefined}
              className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-2 sm:p-3 text-left shadow-md hover:shadow-lg hover:scale-[1.03] active:scale-95 transition-all relative"
              style={{ borderBottom: '4px solid #fde68a' }}
            >
              <p className="font-extrabold text-orange-500 text-[10px] sm:text-xs leading-tight">{card.label}</p>
              {card.preview}
              <span className="absolute bottom-1.5 right-1.5 text-green-700 text-xs">🎮</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
