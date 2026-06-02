'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';
import { getIstanaLevelConfig, getRandomSentence, resetSentences, SentenceQuestion } from '@/lib/adventure/istanaCerita';
import GameHUD from '@/components/Adventure/GameHUD';
import GameOver from '@/components/Adventure/GameOver';

interface IstanaCeritaProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

const OPTION_COLORS = ['#a78bfa', '#f472b6', '#60a5fa', '#4ade80'];
const OPTION_SHADOWS = ['#6d28d9', '#be185d', '#2563eb', '#16a34a'];

export default function IstanaCerita({ levelId, onComplete, onBack }: IstanaCeritaProps) {
  const config = getIstanaLevelConfig(levelId);
  const [question, setQuestion] = useState<SentenceQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetSentences();
    const q = getRandomSentence(config);
    setQuestion(q);
    setTimeout(() => { speakSentence('Lengkapi kalimatnya!'); setTimeout(() => readSentence(q), 1000); }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function readSentence(q: SentenceQuestion) {
    const preview = q.sentence.replace('___', '...');
    speakSentence(preview);
  }

  function nextQuestion() {
    const q = getRandomSentence(config);
    setQuestion(q);
    setSelected(null);
    setFeedback(null);
    setTimeout(() => readSentence(q), 400);
  }

  const handleAnswer = (word: string) => {
    if (feedback || !question) return;
    setSelected(word);
    setAnswered((a) => a + 1);
    if (word === question.answer) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      const full = question.sentence.replace('___', question.answer.toLowerCase());
      setTimeout(() => speakSentence(full), 300);
      setTimeout(() => {
        if (answered + 1 >= config.goalCount) setGameOver(true);
        else nextQuestion();
      }, 2200);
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

  if (!question) return null;
  if (gameOver) {
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return <GameOver emoji="🏰" score={score} stars={stars} subtitle={`${correct}/${answered} benar`} accentColor="border-purple-300" />;
  }

  const parts = question.sentence.split('___');

  return (
    <div className="w-full h-full flex flex-col">
      <GameHUD
        onBack={onBack}
        score={score}
        progress={{ current: answered, total: config.goalCount, label: 'soal' }}
        accent="bg-purple-400"
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-5 sm:gap-7 px-4 pb-4">
        {/* Sentence card */}
        <motion.div
          key={question.sentence}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-purple-100 p-6 sm:p-8 w-full max-w-md"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="text-4xl">{question.emoji}</div>
            <button
              onClick={() => readSentence(question)}
              className="flex items-center gap-1 bg-purple-50 hover:bg-purple-100 active:scale-95 px-3 py-1.5 rounded-full border border-purple-200 transition-all"
            >
              <span className="text-sm">🔊</span>
              <span className="font-bold text-purple-600 text-xs">Dengar</span>
            </button>
          </div>

          <p className="font-extrabold text-lg sm:text-xl text-gray-800 leading-relaxed text-center">
            {parts[0]}
            <span className={`inline-block mx-1 px-3 py-1 border-2 border-dashed rounded-xl min-w-[70px] text-center transition-all ${
              feedback === 'correct'
                ? 'bg-green-100 border-green-400 text-green-700'
                : 'bg-purple-100 border-purple-400 text-purple-600'
            }`}>
              {feedback === 'correct' ? question.answer : '___'}
            </span>
            {parts[1]}
          </p>
        </motion.div>

        {/* Options */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-sm">
          {question.options.map((word, idx) => {
            let bg = OPTION_COLORS[idx % OPTION_COLORS.length];
            let shadow = OPTION_SHADOWS[idx % OPTION_SHADOWS.length];
            if (feedback && selected === word) { bg = word === question.answer ? '#22c55e' : '#ef4444'; shadow = word === question.answer ? '#15803d' : '#b91c1c'; }
            else if (feedback && word === question.answer) { bg = '#22c55e'; shadow = '#15803d'; }
            return (
              <motion.button key={word} onClick={() => handleAnswer(word)} disabled={!!feedback}
                className="py-4 sm:py-5 rounded-2xl font-extrabold text-white text-sm sm:text-base shadow-xl hover:scale-105 active:scale-95"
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
