'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';
import { getGunungLevelConfig, generateMathQuestion, MathQuestion } from '@/lib/adventure/gunungAngka';

interface GunungAngkaProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

const OPTION_COLORS = ['#f87171', '#60a5fa', '#4ade80', '#fbbf24'];
const OPTION_SHADOWS = ['#dc2626', '#2563eb', '#16a34a', '#d97706'];

export default function GunungAngka({ levelId, onComplete, onBack }: GunungAngkaProps) {
  const config = getGunungLevelConfig(levelId);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    nextQuestion();
    setTimeout(() => speakSentence('Hitung dan pilih jawaban yang benar!'), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function nextQuestion() {
    setQuestion(generateMathQuestion(config));
    setSelected(null);
    setFeedback(null);
  }

  const handleAnswer = (num: number) => {
    if (feedback || !question || gameOver) return;
    setSelected(num);
    setAnswered((a) => a + 1);

    if (num === question.answer) {
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      speakSentence(`${question.answer}! Benar!`);

      setTimeout(() => {
        const newAnswered = answered + 1;
        if (newAnswered >= config.goalCount) {
          setGameOver(true);
        } else {
          nextQuestion();
        }
      }, 1200);
    } else {
      setFeedback('wrong');
      setTimeout(() => {
        setFeedback(null);
        setSelected(null);
      }, 1000);
    }
  };

  // Game over
  useEffect(() => {
    if (!gameOver) return;
    const accuracy = answered > 0 ? correctCount / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!question) return null;

  if (gameOver) {
    const accuracy = answered > 0 ? correctCount / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-red-300 p-8 text-center max-w-sm">
          <p className="text-5xl mb-3">⛰️</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-3">Level Selesai!</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <span key={s} className={`text-4xl ${s <= stars ? '' : 'opacity-20'}`}>⭐</span>
            ))}
          </div>
          <p className="font-bold text-gray-600 text-lg">Skor: {score}</p>
          <p className="text-sm text-gray-500 mt-1">{correctCount}/{answered} benar</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-6 sm:gap-8 px-4">
      {/* HUD */}
      <div className="flex items-center justify-between w-full max-w-md">
        <button onClick={onBack} className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95">
          ←
        </button>
        <span className="text-xs font-bold text-gray-500">{answered + 1}/{config.goalCount}</span>
        <div className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow" style={{ boxShadow: '0 3px 0 #d97706' }}>
          ⭐ {score}
        </div>
      </div>

      {/* Math question card */}
      <motion.div
        key={`${question.num1}${question.operator}${question.num2}`}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/95 rounded-3xl shadow-2xl border-4 border-red-200 p-8 sm:p-10 text-center max-w-sm w-full"
      >
        <p className="font-extrabold text-5xl sm:text-6xl text-gray-800" style={{ fontFamily: '"Fredoka", sans-serif' }}>
          {question.num1} {question.operator === '+' ? '+' : '−'} {question.num2} = ?
        </p>
      </motion.div>

      {/* Options */}
      <div className="flex gap-3 sm:gap-4 justify-center flex-wrap">
        {question.options.map((num, idx) => {
          let bg = OPTION_COLORS[idx % OPTION_COLORS.length];
          let shadow = OPTION_SHADOWS[idx % OPTION_SHADOWS.length];

          if (feedback && selected === num) {
            bg = num === question.answer ? '#22c55e' : '#ef4444';
            shadow = num === question.answer ? '#15803d' : '#b91c1c';
          } else if (feedback && num === question.answer) {
            bg = '#22c55e';
            shadow = '#15803d';
          }

          return (
            <motion.button
              key={num}
              onClick={() => handleAnswer(num)}
              disabled={!!feedback}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl font-extrabold text-white text-3xl sm:text-4xl shadow-xl transition-all hover:scale-110 active:scale-95 flex items-center justify-center"
              style={{ background: bg, boxShadow: `0 6px 0 ${shadow}` }}
              whileTap={{ scale: 0.9 }}
            >
              {num}
            </motion.button>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-xl"
          >
            <p className="font-extrabold text-red-600 text-sm">Coba lagi! Jawabannya bukan {selected} 😊</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
