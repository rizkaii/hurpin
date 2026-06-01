'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord } from '@/lib/sound';
import { resetUsedWords } from '@/lib/wordBank';
import { getKotaLevelConfig, generateQuestion, KotaKataQuestion } from '@/lib/adventure/kotaKata';

interface KotaKataProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

const BUTTON_COLORS = ['#f472b6', '#60a5fa', '#4ade80', '#fbbf24'];
const BUTTON_SHADOWS = ['#be185d', '#2563eb', '#16a34a', '#d97706'];

export default function KotaKata({ levelId, onComplete, onBack }: KotaKataProps) {
  const config = getKotaLevelConfig(levelId);
  const [question, setQuestion] = useState<KotaKataQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetUsedWords();
    nextQuestion();
    setTimeout(() => speakSentence('Pilih kata yang benar!'), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function nextQuestion(exclude?: string) {
    const q = generateQuestion(config, exclude);
    setQuestion(q);
    setSelected(null);
    setFeedback(null);

    // Speak the word after a short delay
    setTimeout(() => speakWord(q.correct.word.toLowerCase()), 400);
  }

  const handleAnswer = (word: string) => {
    if (feedback || !question || gameOver) return;
    setSelected(word);
    setAnswered((a) => a + 1);

    if (word === question.correct.word) {
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      speakSentence('Benar!');

      setTimeout(() => {
        const newAnswered = answered + 1;
        if (newAnswered >= config.goalCount) {
          setGameOver(true);
        } else {
          nextQuestion(question.correct.word);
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

  if (!question) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (gameOver) {
    const accuracy = answered > 0 ? correctCount / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-amber-300 p-8 text-center max-w-sm">
          <p className="text-5xl mb-3">🏘️</p>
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
    <div className="w-full h-full flex flex-col items-center justify-center gap-5 sm:gap-8 px-4">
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

      {/* Question — emoji + audio */}
      <motion.div
        key={question.correct.word}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/95 rounded-3xl shadow-2xl border-4 border-amber-200 p-6 sm:p-8 flex flex-col items-center gap-4 max-w-sm w-full"
      >
        <p className="font-extrabold text-gray-600 text-sm">Ini gambar apa?</p>

        {/* Emoji besar */}
        <div className="text-7xl sm:text-8xl">{question.correct.emoji}</div>

        {/* Speaker button */}
        <button
          onClick={() => speakWord(question.correct.word.toLowerCase())}
          className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 active:scale-95 px-4 py-2 rounded-full border-2 border-amber-200 transition-all"
        >
          <span className="text-lg">🔊</span>
          <span className="font-bold text-amber-700 text-sm">Dengarkan</span>
        </button>

        {/* Hint */}
        {config.showHint && (
          <p className="text-xs text-gray-400 font-bold">
            Huruf awal: <span className="text-amber-600 text-base">{question.correct.letter}</span>
          </p>
        )}
      </motion.div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-sm w-full">
        {question.options.map((word, idx) => {
          let bg = BUTTON_COLORS[idx % BUTTON_COLORS.length];
          let shadow = BUTTON_SHADOWS[idx % BUTTON_SHADOWS.length];

          if (feedback && selected === word) {
            bg = word === question.correct.word ? '#22c55e' : '#ef4444';
            shadow = word === question.correct.word ? '#15803d' : '#b91c1c';
          } else if (feedback && word === question.correct.word) {
            bg = '#22c55e';
            shadow = '#15803d';
          }

          return (
            <motion.button
              key={word}
              onClick={() => handleAnswer(word)}
              disabled={!!feedback}
              className="py-4 sm:py-5 rounded-2xl font-extrabold text-white text-base sm:text-lg shadow-xl transition-all hover:scale-105 active:scale-95"
              style={{ background: bg, boxShadow: `0 5px 0 ${shadow}` }}
              whileTap={{ scale: 0.9 }}
            >
              {word}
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
            <p className="font-extrabold text-red-600 text-sm">Coba lagi! 😊</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
