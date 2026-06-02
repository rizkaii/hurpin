'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';
import GameHUD from '@/components/Adventure/GameHUD';
import GameOver from '@/components/Adventure/GameOver';

interface HitungBuahProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

interface Question {
  emoji: string;
  count: number;
  options: number[];
}

const EMOJIS = ['🍎', '🍌', '🍊', '🍇', '🍓', '🫐', '🍑', '🍒', '🥝', '🍉', '🥭', '🍋'];
const OPTION_COLORS = ['#f87171', '#60a5fa', '#4ade80', '#fbbf24'];
const OPTION_SHADOWS = ['#dc2626', '#2563eb', '#16a34a', '#d97706'];

function getConfig(levelId: number) {
  if (levelId <= 26) return { maxCount: 5, goal: 6 };
  if (levelId <= 29) return { maxCount: 10, goal: 8 };
  return { maxCount: 15, goal: 10 };
}

function generateQuestion(maxCount: number, prevEmoji?: string): Question {
  let emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  while (emoji === prevEmoji) emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

  const count = Math.floor(Math.random() * maxCount) + 1;
  const options = new Set<number>([count]);

  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 5) - 2;
    const wrong = count + (offset === 0 ? 1 : offset);
    if (wrong > 0 && wrong <= maxCount + 3 && wrong !== count) options.add(wrong);
  }

  return { emoji, count, options: [...options].sort(() => Math.random() - 0.5) };
}

export default function HitungBuah({ levelId, onComplete, onBack }: HitungBuahProps) {
  const config = getConfig(levelId);
  const [question, setQuestion] = useState<Question | null>(null);
  const [prevEmoji, setPrevEmoji] = useState<string | undefined>(undefined);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [counted, setCounted] = useState(false); // user manually counted
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const q = generateQuestion(config.maxCount);
    setQuestion(q);
    setTimeout(() => speakSentence(`Ada berapa ${q.emoji}? Hitung dengan teliti!`), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function nextQuestion() {
    const q = generateQuestion(config.maxCount, prevEmoji);
    setPrevEmoji(q.emoji);
    setQuestion(q);
    setSelected(null);
    setFeedback(null);
    setCounted(false);
    setTimeout(() => speakSentence(`Sekarang hitung ${q.emoji}!`), 300);
  }

  const handleAnswer = (num: number) => {
    if (feedback || !question) return;
    setSelected(num);
    setAnswered((a) => a + 1);

    if (num === question.count) {
      setCorrect((c) => c + 1);
      setScore((s) => s + (counted ? 15 : 10)); // bonus if manually counted
      setFeedback('correct');
      speakSentence(`${question.count}! Benar!`);
      setTimeout(() => {
        if (answered + 1 >= config.goal) setGameOver(true);
        else nextQuestion();
      }, 1400);
    } else {
      setFeedback('wrong');
      speakSentence(`Coba hitung lagi!`);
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
    return <GameOver emoji="🍎" score={score} stars={stars} subtitle={`${correct}/${answered} benar`} accentColor="border-red-300" />;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <GameHUD
        onBack={onBack}
        score={score}
        progress={{ current: answered, total: config.goal, label: 'soal' }}
        accent="bg-red-400"
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 px-4 pb-4">
        {/* Instruction */}
        <p className="font-extrabold text-gray-700 text-base sm:text-lg text-center">
          Ada berapa <span className="text-2xl">{question.emoji}</span>? Hitung dulu!
        </p>

        {/* Fruit grid */}
        <motion.div
          key={question.count + question.emoji}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-red-100 p-5 sm:p-6 w-full max-w-xs"
        >
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {Array.from({ length: question.count }).map((_, i) => (
              <motion.button
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 400 }}
                onClick={() => setCounted(true)}
                className="text-3xl sm:text-4xl active:scale-90 transition-transform select-none"
                title="Tap untuk menghitung"
              >
                {question.emoji}
              </motion.button>
            ))}
          </div>
          {!counted && (
            <p className="text-center text-xs text-gray-400 mt-3 font-bold">👆 Tap buahnya sambil menghitung!</p>
          )}
        </motion.div>

        {/* Answer buttons */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-xs">
          {question.options.map((num, idx) => {
            let bg = OPTION_COLORS[idx];
            let shadow = OPTION_SHADOWS[idx];
            if (feedback && selected === num) { bg = num === question.count ? '#22c55e' : '#ef4444'; shadow = num === question.count ? '#15803d' : '#b91c1c'; }
            else if (feedback && num === question.count) { bg = '#22c55e'; shadow = '#15803d'; }

            return (
              <motion.button
                key={num}
                onClick={() => handleAnswer(num)}
                disabled={!!feedback}
                className="aspect-square rounded-2xl font-extrabold text-white text-2xl sm:text-3xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-95"
                style={{ background: bg, boxShadow: `0 5px 0 ${shadow}` }}
                whileTap={{ scale: 0.9 }}
              >
                {num}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'wrong' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-lg text-center">
              <p className="font-extrabold text-red-600 text-sm">Hitung lagi ya! 😊 Jawaban: {question.count}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
