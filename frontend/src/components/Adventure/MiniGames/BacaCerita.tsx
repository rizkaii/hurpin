'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';
import { getRandomCerita, resetCerita, CeritaData, CeritaQuestion } from '@/lib/adventure/bacaCerita';

interface BacaCeritaProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

type Phase = 'reading' | 'question';

function getConfig(levelId: number) {
  const questionsPerStory = levelId <= 35 ? 2 : 3;
  const storiesGoal = levelId <= 34 ? 2 : levelId <= 37 ? 3 : 4;
  return { questionsPerStory, storiesGoal };
}

const OPTION_COLORS = ['#a78bfa', '#f472b6', '#60a5fa', '#4ade80'];
const OPTION_SHADOWS = ['#6d28d9', '#be185d', '#2563eb', '#16a34a'];

export default function BacaCerita({ levelId, onComplete, onBack }: BacaCeritaProps) {
  const config = getConfig(levelId);
  const [cerita, setCerita] = useState<CeritaData | null>(null);
  const [phase, setPhase] = useState<Phase>('reading');
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [storiesDone, setStoriesDone] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetCerita();
    const c = getRandomCerita();
    setCerita(c);
    // Read the story aloud
    setTimeout(() => speakSentence(c.text), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartQuestions = () => {
    setPhase('question');
    setCurrentQ(0);
    setSelected(null);
    setFeedback(null);
    if (cerita) setTimeout(() => speakSentence(cerita.questions[0].question), 400);
  };

  const handleAnswer = (answer: string) => {
    if (!cerita || feedback) return;
    setSelected(answer);
    setAnswered((a) => a + 1);

    if (answer === cerita.questions[currentQ].answer) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
      setFeedback('correct');
      speakSentence('Benar!');

      setTimeout(() => {
        const nextQ = currentQ + 1;
        const questionsToAsk = Math.min(config.questionsPerStory, cerita.questions.length);

        if (nextQ >= questionsToAsk) {
          // Story done
          const newStoriesDone = storiesDone + 1;
          setStoriesDone(newStoriesDone);

          if (newStoriesDone >= config.storiesGoal) {
            setGameOver(true);
          } else {
            // Next story
            const next = getRandomCerita();
            setCerita(next);
            setPhase('reading');
            setCurrentQ(0);
            setSelected(null);
            setFeedback(null);
            setTimeout(() => speakSentence(next.text), 400);
          }
        } else {
          setCurrentQ(nextQ);
          setSelected(null);
          setFeedback(null);
          setTimeout(() => speakSentence(cerita.questions[nextQ].question), 400);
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

  useEffect(() => {
    if (!gameOver) return;
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!cerita) return null;

  if (gameOver) {
    const accuracy = answered > 0 ? correct / answered : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-purple-300 p-8 text-center max-w-sm">
          <p className="text-5xl mb-3">📚</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-3">Level Selesai!</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (<span key={s} className={`text-4xl ${s <= stars ? '' : 'opacity-20'}`}>⭐</span>))}
          </div>
          <p className="font-bold text-gray-600 text-lg">Skor: {score}</p>
          <p className="text-sm text-gray-500 mt-1">{storiesDone} cerita selesai</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 sm:gap-6 px-4">
      {/* HUD */}
      <div className="flex items-center justify-between w-full max-w-md">
        <button onClick={onBack} className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95">←</button>
        <span className="text-xs font-bold text-gray-500">{storiesDone + 1}/{config.storiesGoal} cerita</span>
        <div className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow" style={{ boxShadow: '0 3px 0 #d97706' }}>⭐ {score}</div>
      </div>

      {/* Reading phase */}
      {phase === 'reading' && (
        <motion.div key={cerita.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-4 max-w-md w-full">
          <div className="text-6xl">{cerita.emoji}</div>
          <h2 className="font-extrabold text-xl text-purple-700">{cerita.title}</h2>

          <div className="bg-white/95 rounded-3xl shadow-xl border-4 border-purple-200 p-5 sm:p-6 w-full">
            <p className="font-bold text-gray-800 text-sm sm:text-base leading-relaxed text-center">
              {cerita.text}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => speakSentence(cerita.text)}
              className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 active:scale-95 px-4 py-2.5 rounded-full border-2 border-purple-200 font-bold text-purple-700 text-sm transition-all"
            >
              🔊 Baca Ulang
            </button>
            <button
              onClick={handleStartQuestions}
              className="flex items-center gap-2 text-white font-extrabold px-6 py-2.5 rounded-full shadow-lg transition-all active:scale-95 hover:brightness-110"
              style={{ background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', boxShadow: '0 5px 0 #5b21b6' }}
            >
              Jawab Pertanyaan →
            </button>
          </div>
        </motion.div>
      )}

      {/* Question phase */}
      {phase === 'question' && (
        <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="flex flex-col items-center gap-4 sm:gap-5 max-w-md w-full">

          <div className="bg-white/95 rounded-3xl shadow-xl border-4 border-purple-200 p-5 sm:p-6 w-full text-center">
            <p className="font-bold text-xs text-gray-500 mb-1">Pertanyaan {currentQ + 1}/{Math.min(config.questionsPerStory, cerita.questions.length)}</p>
            <p className="font-extrabold text-gray-800 text-base sm:text-lg leading-snug">
              {cerita.questions[currentQ].question}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
            {cerita.questions[currentQ].options.map((opt, idx) => {
              let bg = OPTION_COLORS[idx % OPTION_COLORS.length];
              let shadow = OPTION_SHADOWS[idx % OPTION_SHADOWS.length];
              if (feedback && selected === opt) { bg = opt === cerita.questions[currentQ].answer ? '#22c55e' : '#ef4444'; shadow = opt === cerita.questions[currentQ].answer ? '#15803d' : '#b91c1c'; }
              else if (feedback && opt === cerita.questions[currentQ].answer) { bg = '#22c55e'; shadow = '#15803d'; }
              return (
                <motion.button key={opt} onClick={() => handleAnswer(opt)} disabled={!!feedback}
                  className="py-3 sm:py-4 px-3 rounded-2xl font-extrabold text-white text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95"
                  style={{ background: bg, boxShadow: `0 5px 0 ${shadow}` }} whileTap={{ scale: 0.9 }}>
                  {opt}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {feedback === 'wrong' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-xl">
                <p className="font-extrabold text-red-600 text-sm">Coba lagi! 😊</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
