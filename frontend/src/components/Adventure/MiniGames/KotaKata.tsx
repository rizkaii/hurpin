'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord } from '@/lib/sound';
import { resetUsedWords } from '@/lib/wordBank';
import { getKotaLevelConfig, generateQuestion, KotaKataQuestion } from '@/lib/adventure/kotaKata';
import WordImage from '@/components/WordImage';
import GameHUD from '@/components/Adventure/GameHUD';
import GameOver from '@/components/Adventure/GameOver';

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
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetUsedWords();
    const q = generateQuestion(config);
    setQuestion(q);
    setTimeout(() => { speakSentence('Ini gambar apa?'); setTimeout(() => speakWord(q.correct.word.toLowerCase()), 1200); }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function nextQuestion(exclude?: string) {
    const q = generateQuestion(config, exclude);
    setQuestion(q);
    setSelected(null);
    setFeedback(null);
    setTimeout(() => speakWord(q.correct.word.toLowerCase()), 500);
  }

  const handleAnswer = (word: string) => {
    if (feedback || !question) return;
    setSelected(word);
    setAnswered((a) => a + 1);
    if (word === question.correct.word) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      speakSentence(`${word.toLowerCase()}! Benar!`);
      setTimeout(() => {
        if (answered + 1 >= config.goalCount) setGameOver(true);
        else nextQuestion(question.correct.word);
      }, 1300);
    } else {
      setFeedback('wrong');
      setTimeout(() => { setFeedback(null); setSelected(null); }, 1100);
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

  if (!question) return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-14 h-14 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
    </div>
  );

  if (gameOver) {
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return <GameOver emoji="🏘️" score={score} stars={stars} subtitle={`${correct}/${answered} benar`} accentColor="border-amber-300" />;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <GameHUD
        onBack={onBack}
        score={score}
        progress={{ current: answered, total: config.goalCount, label: 'soal' }}
        accent="bg-amber-400"
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 px-4 pb-4">
        {/* Question card */}
        <motion.div
          key={question.correct.word}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-amber-100 p-5 sm:p-6 flex flex-col items-center gap-3 max-w-xs w-full"
        >
          <p className="font-extrabold text-gray-600 text-sm">Gambar ini namanya apa?</p>

          <WordImage
            query={question.correct.imageQuery}
            emoji={question.correct.emoji}
            size="w-32 h-32 sm:w-40 sm:h-40"
          />

          <div className="flex gap-3 items-center">
            <button
              onClick={() => speakWord(question.correct.word.toLowerCase())}
              className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 active:scale-95 px-3 py-2 rounded-full border-2 border-amber-200 transition-all"
            >
              <span className="text-lg">🔊</span>
              <span className="font-bold text-amber-700 text-xs">Dengarkan</span>
            </button>
            {config.showHint && (
              <span className="text-xs text-gray-400 font-bold">
                Huruf: <span className="text-amber-600 text-base font-extrabold">{question.correct.letter}</span>
              </span>
            )}
          </div>
        </motion.div>

        {/* Answer buttons */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-sm">
          {question.options.map((word, idx) => {
            let bg = BUTTON_COLORS[idx % BUTTON_COLORS.length];
            let shadow = BUTTON_SHADOWS[idx % BUTTON_SHADOWS.length];
            if (feedback && selected === word) { bg = word === question.correct.word ? '#22c55e' : '#ef4444'; shadow = word === question.correct.word ? '#15803d' : '#b91c1c'; }
            else if (feedback && word === question.correct.word) { bg = '#22c55e'; shadow = '#15803d'; }
            return (
              <motion.button key={word} onClick={() => handleAnswer(word)} disabled={!!feedback}
                className="py-4 sm:py-5 rounded-2xl font-extrabold text-white text-base sm:text-lg shadow-xl hover:scale-105 active:scale-95"
                style={{ background: bg, boxShadow: `0 5px 0 ${shadow}` }}
                whileTap={{ scale: 0.9 }}>
                {word}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'wrong' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-lg">
              <p className="font-extrabold text-red-600 text-sm">Coba lagi! 😊</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
