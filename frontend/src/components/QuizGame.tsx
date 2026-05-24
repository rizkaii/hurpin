'use client';

import { useState, useEffect } from 'react';
import { Letter, QuizQuestion } from '@/lib/types';
import { generateQuizQuestion, getAllLetters } from '@/lib/letters';
import { recordQuizAnswer, updateStars } from '@/lib/progress';
import { speakWord, speakLetter } from '@/lib/sound';
import { getToken, getActiveChildId } from '@/lib/auth';
import { recordQuiz } from '@/lib/api';

interface QuizGameProps {
  onComplete?: (correct: boolean) => void;
}

// Each option gets a distinct color
const optionStyles = [
  { base: 'bg-pink-400 border-pink-600 shadow-pink-200',   text: 'text-white' },
  { base: 'bg-blue-400 border-blue-600 shadow-blue-200',   text: 'text-white' },
  { base: 'bg-green-400 border-green-600 shadow-green-200', text: 'text-white' },
];

export default function QuizGame({ onComplete }: QuizGameProps) {
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [selected, setSelected] = useState<Letter | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const generateNewQuestion = () => {
    const letters = getAllLetters();
    const randomLetter = letters[Math.floor(Math.random() * letters.length)].letter;
    setQuestion(generateQuizQuestion(randomLetter));
    setSelected(null);
    setShowResult(false);
  };

  useEffect(() => { generateNewQuestion(); }, []);

  const handleAnswer = (answer: Letter) => {
    if (showResult || !question) return;
    setSelected(answer);
    setShowResult(true);
    const isCorrect = answer === question.correctAnswer;

    // Always save locally first
    recordQuizAnswer(isCorrect);

    // Fire-and-forget backend sync if authenticated
    const token = getToken();
    const childId = getActiveChildId();
    if (token && childId) {
      recordQuiz(token, childId, question.correctAnswer, isCorrect)
        .then((result) => {
          updateStars(result.total_stars);
        })
        .catch(() => {
          // Silent failure - local save already succeeded
        });
    }

    // Score update and transition happen immediately regardless of API result
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    setTimeout(() => {
      onComplete?.(isCorrect);
      generateNewQuestion();
    }, 1500);
  };

  if (!question) return null;

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* ── Score ── */}
      <div className="bg-white/70 rounded-2xl px-4 py-2.5 flex items-center justify-between border-2 border-purple-100 shadow-sm">
        <span className="text-sm font-extrabold text-purple-700">Skor kamu</span>
        <div className="flex items-center gap-1.5">
          <span className="text-yellow-500 font-extrabold text-lg">⭐ {score.correct}</span>
          <span className="text-gray-400 text-sm font-bold">/ {score.total}</span>
        </div>
      </div>

      {/* ── Word image card ── */}
      <div className="bg-white rounded-3xl shadow-xl border-2 border-purple-100 flex flex-col items-center gap-3 py-5 px-4">
        {/* Image placeholder */}
        <div className="w-28 h-28 sm:w-36 sm:h-36 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border-2 border-yellow-200 flex items-center justify-center shadow-inner">
          <span className="text-6xl sm:text-7xl">🖼️</span>
        </div>
        {/* Word + sound */}
        <button
          onClick={() => speakWord(question.word)}
          className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-700 font-extrabold px-5 py-2 rounded-full transition-all text-base border-b-2 border-purple-300"
        >
          🔊 {question.word}
        </button>
      </div>

      {/* ── Options ── */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {question.options.map((option, idx) => {
          const style = optionStyles[idx % optionStyles.length];
          let cls = `${style.base} ${style.text}`;

          if (showResult) {
            if (option === question.correctAnswer) {
              cls = 'bg-green-400 border-green-600 text-white shadow-green-200 scale-105';
            } else if (option === selected) {
              cls = 'bg-red-400 border-red-600 text-white shadow-red-200 shake';
            } else {
              cls = 'bg-gray-200 border-gray-300 text-gray-400';
            }
          }

          return (
            <div key={option} className="flex flex-col gap-1.5">
              <button
                onClick={() => handleAnswer(option)}
                disabled={showResult}
                className={`
                  w-full aspect-square rounded-2xl border-2 border-b-4
                  flex items-center justify-center
                  font-extrabold uppercase shadow-lg
                  transition-all duration-200
                  ${cls}
                  ${!showResult ? 'hover:scale-105 active:scale-95 cursor-pointer' : 'cursor-default'}
                `}
                style={{ fontSize: 'clamp(1.8rem, 8vw, 2.5rem)' }}
              >
                {option}
              </button>
              {/* Sound button per option */}
              <button
                onClick={() => speakLetter(option)}
                className="w-full py-1 bg-white/60 text-purple-600 text-xs font-extrabold rounded-xl border border-purple-200 hover:bg-white transition-all"
              >
                🔊
              </button>
            </div>
          );
        })}
      </div>

      {/* ── Progress bar ── */}
      <div className="w-full h-3 bg-white/50 rounded-full overflow-hidden border border-purple-200">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${score.total > 0 ? (score.correct / score.total) * 100 : 0}%`,
            background: 'linear-gradient(90deg, #7C3AED, #A78BFA)',
          }}
        />
      </div>

      {/* ── Feedback ── */}
      {showResult && (
        <div
          className={`text-base font-extrabold px-5 py-3 rounded-2xl text-center bounce-in border-2 border-b-4 ${
            selected === question.correctAnswer
              ? 'bg-green-100 text-green-700 border-green-300'
              : 'bg-red-100 text-red-600 border-red-300'
          }`}
        >
          {selected === question.correctAnswer
            ? '🎉 Benar! Hebat!'
            : `😊 Jawabannya: ${question.correctAnswer.toUpperCase()}`}
        </div>
      )}
    </div>
  );
}
