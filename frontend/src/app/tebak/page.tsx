'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Letter, QuizQuestion } from '@/lib/types';
import { generateQuizQuestion, getAllLetters } from '@/lib/letters';
import { recordQuizAnswer } from '@/lib/progress';
import { triggerSync, recordGameResult } from '@/lib/sync';
import { speakWord, speakLetter, speakSentence } from '@/lib/sound';

const optionColors = ['#f472b6', '#60a5fa', '#4ade80', '#fb923c'];
const optionShadows = ['#be185d', '#2563eb', '#16a34a', '#c2410c'];

const TEBAK_GAME_KEY = 'hurpin_tebak_game';

function loadGameScore(): number {
  if (typeof window === 'undefined') return 0;
  const stored = localStorage.getItem(TEBAK_GAME_KEY);
  if (!stored) return 0;
  try {
    return (JSON.parse(stored) as { score: number }).score ?? 0;
  } catch {
    return 0;
  }
}

function saveGameScore(score: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TEBAK_GAME_KEY, JSON.stringify({ score }));
}

export default function TebakPage() {
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [selected, setSelected] = useState<Letter | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const newQuestion = () => {
    const letters = getAllLetters();
    const rnd = letters[Math.floor(Math.random() * letters.length)].letter;
    setQuestion(generateQuizQuestion(rnd));
    setSelected(null);
    setShowResult(false);
  };

  useEffect(() => {
    newQuestion();
    setScore(loadGameScore());
  }, []);

  const handleAnswer = (ans: Letter) => {
    if (showResult || !question) return;
    setSelected(ans);
    setShowResult(true);
    const ok = ans === question.correctAnswer;
    recordQuizAnswer(ok);
    triggerSync();
    if (ok) {
      const newScore = score + 10;
      setScore(newScore);
      saveGameScore(newScore);
      recordGameResult('tebak', true, newScore);
      speakSentence('Benar!');
    } else {
      recordGameResult('tebak', false, score);
    }
    setTimeout(newQuestion, 1800);
  };

  if (!question) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-pink-300 border-t-pink-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">

      {/* Header — selaras dengan halaman lain */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/permainan"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 6px 0 #5b21b6', fontFamily: '"Fredoka", sans-serif' }}
          >
            🔤 Tebak Huruf
          </div>
        </div>

        <div className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-xs sm:text-sm px-3 py-1.5 sm:py-2 rounded-full shadow-lg"
          style={{ boxShadow: '0 3px 0 #d97706' }}>
          ⭐ {score}
        </div>
      </div>

      {/* Main content — clean layout */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 gap-5 sm:gap-8 pb-4">
        {/* Question card */}
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl border-4 border-purple-200 p-5 sm:p-8 flex flex-col items-center gap-4 max-w-md w-full">
          <p className="font-extrabold text-gray-700 text-sm sm:text-lg text-center">
            Huruf awal dari kata ini adalah?
          </p>

          {/* Word with speaker */}
          <button
            onClick={() => speakWord(question.word)}
            className="flex items-center gap-3 bg-purple-50 hover:bg-purple-100 active:scale-95 px-6 sm:px-8 py-3 sm:py-4 rounded-2xl transition-all border-2 border-purple-200"
          >
            <span className="text-2xl">🔊</span>
            <span className="font-extrabold text-purple-700 text-2xl sm:text-4xl" style={{ fontFamily: '"Fredoka", sans-serif' }}>
              {question.word}
            </span>
          </button>
        </div>

        {/* Letter options — big buttons */}
        <div className="flex gap-4 sm:gap-6 justify-center flex-wrap">
          {question.options.map((opt, idx) => {
            let bg = optionColors[idx % optionColors.length];
            let shadow = optionShadows[idx % optionShadows.length];

            if (showResult) {
              if (opt === question.correctAnswer) { bg = '#22c55e'; shadow = '#15803d'; }
              else if (opt === selected) { bg = '#ef4444'; shadow = '#b91c1c'; }
              else { bg = '#d1d5db'; shadow = '#9ca3af'; }
            }

            return (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                disabled={showResult}
                className={`w-20 h-20 sm:w-28 sm:h-28 rounded-2xl font-extrabold uppercase transition-all text-3xl sm:text-5xl text-white flex items-center justify-center ${!showResult ? 'hover:scale-110 active:scale-95' : ''} ${showResult && opt === question.correctAnswer ? 'scale-110' : ''}`}
                style={{ background: bg, boxShadow: `0 6px 0 ${shadow}` }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {showResult && (
          <div
            className={`font-extrabold px-6 py-3 rounded-2xl text-center text-base sm:text-xl ${
              selected === question.correctAnswer
                ? 'bg-green-100 text-green-700 border-2 border-green-300'
                : 'bg-red-100 text-red-600 border-2 border-red-300'
            }`}
          >
            {selected === question.correctAnswer ? '🎉 Benar! Hebat!' : `Jawabannya: ${question.correctAnswer.toUpperCase()}`}
          </div>
        )}
      </div>
    </div>
  );
}
