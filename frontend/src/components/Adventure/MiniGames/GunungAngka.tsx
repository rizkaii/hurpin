'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';
import { getGunungLevelConfig, generateMathQuestion, MathQuestion } from '@/lib/adventure/gunungAngka';
import GameHUD from '@/components/Adventure/GameHUD';
import GameOver from '@/components/Adventure/GameOver';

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
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const q = generateMathQuestion(config);
    setQuestion(q);
    setTimeout(() => speakSentence('Hitung dan pilih jawaban yang benar!'), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function nextQuestion() {
    setQuestion(generateMathQuestion(config));
    setSelected(null);
    setFeedback(null);
  }

  const handleAnswer = (num: number) => {
    if (feedback || !question) return;
    setSelected(num);
    setAnswered((a) => a + 1);
    if (num === question.answer) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      speakSentence(`${question.answer}. Benar!`);
      setTimeout(() => {
        if (answered + 1 >= config.goalCount) setGameOver(true);
        else nextQuestion();
      }, 1300);
    } else {
      setFeedback('wrong');
      speakSentence(`Coba lagi!`);
      setTimeout(() => { setFeedback(null); setSelected(null); }, 1200);
    }
  };

  useEffect(() => {
    if (!gameOver) return;
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!question) return null;
  if (gameOver) {
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return <GameOver emoji="⛰️" score={score} stars={stars} subtitle={`${correct}/${answered} benar`} accentColor="border-red-300" />;
  }

  // Visual aid: show dots for numbers (level 1-2 only)
  const showVisualAid = config.maxNumber <= 5;

  return (
    <div className="w-full h-full flex flex-col">
      <GameHUD
        onBack={onBack}
        score={score}
        progress={{ current: answered, total: config.goalCount, label: 'soal' }}
        accent="bg-red-400"
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-5 sm:gap-7 px-4 pb-4">
        {/* Question card */}
        <motion.div
          key={`${question.num1}${question.operator}${question.num2}`}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-red-100 p-6 sm:p-8 w-full max-w-sm text-center"
        >
          {/* Visual aid for small numbers */}
          {showVisualAid && (
            <div className="flex justify-center gap-4 mb-4">
              <div className="flex flex-wrap gap-1 justify-center max-w-[120px]">
                {Array.from({ length: question.num1 }).map((_, i) => (
                  <span key={i} className="text-xl">⭐</span>
                ))}
              </div>
              <span className="text-3xl font-extrabold text-gray-600 self-center">
                {question.operator === '+' ? '+' : '−'}
              </span>
              <div className="flex flex-wrap gap-1 justify-center max-w-[120px]">
                {Array.from({ length: question.num2 }).map((_, i) => (
                  <span key={i} className={`text-xl ${question.operator === '-' ? 'opacity-40 line-through' : ''}`}>⭐</span>
                ))}
              </div>
            </div>
          )}

          <p className="font-extrabold text-5xl sm:text-6xl text-gray-800">
            {question.num1} {question.operator === '+' ? '+' : '−'} {question.num2} <span className="text-red-400">=</span> <span className="text-purple-600">?</span>
          </p>

          <p className="text-sm text-gray-500 mt-3 font-bold">
            {question.operator === '+' ? 'Berapa hasilnya kalau dijumlah?' : 'Berapa sisanya?'}
          </p>
        </motion.div>

        {/* Answer buttons */}
        <div className="flex gap-3 sm:gap-4 justify-center flex-wrap">
          {question.options.map((num, idx) => {
            let bg = OPTION_COLORS[idx % OPTION_COLORS.length];
            let shadow = OPTION_SHADOWS[idx % OPTION_SHADOWS.length];
            if (feedback && selected === num) { bg = num === question.answer ? '#22c55e' : '#ef4444'; shadow = num === question.answer ? '#15803d' : '#b91c1c'; }
            else if (feedback && num === question.answer) { bg = '#22c55e'; shadow = '#15803d'; }
            return (
              <motion.button key={num} onClick={() => handleAnswer(num)} disabled={!!feedback}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl font-extrabold text-white text-3xl sm:text-4xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-95"
                style={{ background: bg, boxShadow: `0 6px 0 ${shadow}` }}
                whileTap={{ scale: 0.9 }}>
                {num}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'wrong' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-lg text-center">
              <p className="font-extrabold text-red-600 text-sm">Coba lagi! Jawaban bukan {selected} 😊</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
