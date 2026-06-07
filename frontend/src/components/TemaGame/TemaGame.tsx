'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord, cancelSpeech, playSuccessSound } from '@/lib/sound';
import Image from 'next/image';
import { Tema, TemaItem, getWrongOptions } from '@/lib/temaData';
import WordImage from '@/components/WordImage';
import { recordGameResult, triggerSync, recordGameSessionOver } from '@/lib/sync';
import { loadTemaGameState, saveTemaGameState } from '@/lib/temaGameStorage';

interface TemaGameProps {
  tema: Tema;
  onBack: () => void;
}

interface Question {
  item: TemaItem;
  options: string[];
}

const BUTTON_COLORS = ['#f472b6', '#60a5fa', '#4ade80', '#fbbf24'];
const BUTTON_SHADOWS = ['#be185d', '#2563eb', '#16a34a', '#d97706'];

const OWL_MESSAGES = {
  start: 'Huruf depannya apa ya? 🤔',
  correct: ['Hebat! Betul sekali! 🎉', 'Wah, pintar! ⭐', 'Yeay! Benar! 🌟', 'Kamu luar biasa! 🦉'],
  wrong: ['Coba lagi ya! 😊', 'Hampir, ayo coba! 💪', 'Jangan menyerah! 🌈'],
  halfway: 'Sudah separuh jalan! Semangat! 🚀',
  almost: 'Hampir selesai, kamu hebat! 🔥',
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateQuestion(tema: Tema, exclude?: string): Question {
  const pool = tema.items.filter((i) => i.name !== exclude);
  const item = pool[Math.floor(Math.random() * pool.length)];
  
  const correctLetter = item.name.charAt(0).toUpperCase();
  const allLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const wrongLetters = allLetters.filter(l => l !== correctLetter).sort(() => Math.random() - 0.5).slice(0, 3);
  
  const options = [correctLetter, ...wrongLetters].sort(() => Math.random() - 0.5);
  return { item, options };
}

function calcStars(correct: number, total: number): number {
  const acc = total > 0 ? correct / total : 0;
  return acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
}

export default function TemaGame({ tema, onBack }: TemaGameProps) {
  const goalCount = 15;
  const [question, setQuestion] = useState<Question | null>(null);

  // Load skor tersimpan dari localStorage
  const saved = loadTemaGameState(tema.id, 'mengenali');
  const [score, setScore] = useState(saved.score);
  const [answered, setAnswered] = useState(saved.progress);
  const [correct, setCorrect] = useState(saved.correct);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(saved.progress >= goalCount);
  const [owlMsg, setOwlMsg] = useState(OWL_MESSAGES.start);
  const [owlBounce, setOwlBounce] = useState(false);

  // Refs to capture the latest values when gameOver fires (avoids stale closure)
  const scoreRef = useRef(saved.score);
  const answeredRef = useRef(saved.progress);
  const correctRef = useRef(saved.correct);

  useEffect(() => {
    const q = generateQuestion(tema);
    setQuestion(q);
    cancelSpeech();
    speakSentence('Diawali huruf apa?');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function triggerOwlBounce() {
    setOwlBounce(true);
    setTimeout(() => setOwlBounce(false), 700);
  }

  function nextQuestion(exclude?: string) {
    const q = generateQuestion(tema, exclude);
    setQuestion(q);
    setSelected(null);
    setFeedback(null);
    setOwlMsg(OWL_MESSAGES.start);
    cancelSpeech();
    speakWord(q.item.name.toLowerCase());
  }

  const handleAnswer = (name: string) => {
    if (feedback || !question) return;
    setSelected(name);
    const nextAnswered = answered + 1;
    setAnswered(nextAnswered);
    answeredRef.current = nextAnswered;

    if (name === question.item.name.charAt(0).toUpperCase()) {
      playSuccessSound();
      const nextCorrect = correct + 1;
      setCorrect(nextCorrect);
      correctRef.current = nextCorrect;
      const nextScore = score + 10;
      setScore(nextScore);
      scoreRef.current = nextScore;
      setFeedback('correct');

      // Simpan ke localStorage setiap jawaban benar
      saveTemaGameState(tema.id, 'mengenali', {
        score: nextScore,
        correct: nextCorrect,
        total: saved.total + 1,
        progress: nextAnswered,
      });
      recordGameResult(`tema-${tema.id}-mengenali` as Parameters<typeof recordGameResult>[0], true, nextScore, nextAnswered);
      triggerSync();
      const msg =
        nextAnswered === Math.floor(goalCount / 2)
          ? OWL_MESSAGES.halfway
          : nextAnswered >= goalCount - 2
          ? OWL_MESSAGES.almost
          : pickRandom(OWL_MESSAGES.correct);
      setOwlMsg(msg);
      triggerOwlBounce();
      cancelSpeech();
      setTimeout(() => {
        if (nextAnswered >= goalCount) setGameOver(true);
        else nextQuestion(question.item.name);
      }, 1000);
    } else {
      setFeedback('wrong');
      setOwlMsg(pickRandom(OWL_MESSAGES.wrong));
      triggerOwlBounce();
      cancelSpeech();
      speakSentence('Coba lagi!');
      // Simpan jawaban salah juga
      saveTemaGameState(tema.id, 'mengenali', {
        score: scoreRef.current,
        correct: correctRef.current,
        total: saved.total + 1,
        progress: nextAnswered,
      });
      recordGameResult(`tema-${tema.id}-mengenali` as Parameters<typeof recordGameResult>[0], false, scoreRef.current, nextAnswered);
      setTimeout(() => {
        setFeedback(null);
        setSelected(null);
        setOwlMsg(OWL_MESSAGES.start);
      }, 1400);
    }
  };

  useEffect(() => {
    if (!gameOver) return;
    cancelSpeech();
    playSuccessSound();
    // Reset progress di localStorage supaya next sesi mulai dari 0
    saveTemaGameState(tema.id, 'mengenali', { score: scoreRef.current, correct: correctRef.current, total: saved.total, progress: 0 });
    // Catat sesi selesai: plays++ dan wins++ kalau dapat ≥1 bintang
    const sessionStars = calcStars(correctRef.current, answeredRef.current);
    recordGameSessionOver(`tema-${tema.id}-mengenali` as Parameters<typeof recordGameSessionOver>[0], scoreRef.current, sessionStars >= 1);
    triggerSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!question) return null;

  // ── Game over ──
  if (gameOver) {
    const stars = calcStars(correct, answered);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-5 px-4 pb-12 sm:pb-16">
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="bg-white rounded-3xl shadow-2xl border-4 border-yellow-300 p-6 text-center max-w-sm w-full"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ repeat: 3, duration: 0.5 }}
            className="flex justify-center mb-3"
          >
            <Image
              src="/assets/owl/owl_draw_teach.png"
              alt="owl"
              width={100}
              height={100}
              className="object-contain drop-shadow-md"
              priority
            />
          </motion.div>
          <p className="font-extrabold text-2xl text-gray-800 mb-1">Selesai! 🎉</p>
          <div className="flex justify-center gap-3 my-4">
            {[1, 2, 3].map((s) => (
              <motion.span
                key={s}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: s * 0.18, type: 'spring' }}
                className={`text-5xl ${s <= stars ? '' : 'opacity-20 grayscale'}`}
              >
                ⭐
              </motion.span>
            ))}
          </div>
          <p className="font-extrabold text-3xl text-yellow-500 mb-1">
            {score} <span className="text-lg text-gray-500">poin</span>
          </p>
          <p className="text-sm text-gray-400 mb-5">
            {correct} dari {answered} soal benar
          </p>
          <button
            onClick={onBack}
            className="px-8 py-4 rounded-2xl text-white font-extrabold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all w-full"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
          >
            Main Lagi!
          </button>
        </motion.div>
      </div>
    );
  }

  // ── Playing ──
  return (
    <div className="w-full h-full flex flex-col">
      {/* HUD */}
      <div className="flex-shrink-0 px-4 pt-2 pb-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-white/90 rounded-full px-3 py-1.5 shadow-md border border-yellow-100">
            <Image src={tema.icon} alt={tema.title} width={22} height={22} className="object-contain" priority />
            <span className="font-bold text-xs text-gray-700">{tema.title}</span>
          </div>
          <motion.div
            key={score}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="bg-yellow-400 text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow flex-shrink-0"
            style={{ boxShadow: '0 3px 0 #d97706' }}
          >
            ⭐ {score}
          </motion.div>
        </div>
        <div className="w-full h-3 bg-white/30 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
            animate={{ width: `${(answered / goalCount) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-center text-[10px] text-white/70 font-bold">
          {answered} / {goalCount}
        </p>
      </div>

      {/* Game area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10 sm:pb-14 overflow-y-auto">
        <div className="flex flex-col md:flex-row items-center justify-center gap-5 md:gap-12 w-full max-w-4xl">
          {/* LEFT: owl + image card */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            {/* Owl + speech bubble */}
            <div className="flex items-end gap-2">
              <motion.div
                animate={owlBounce ? { y: [-10, 0] } : {}}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <Image
                  src={
                    feedback === 'correct'
                      ? '/assets/owl/owl_draw_teach.png'
                      : '/assets/owl/owl_looking.png'
                  }
                  alt="owl"
                  width={64}
                  height={64}
                  className="object-contain drop-shadow-md"
                  priority
                />
              </motion.div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={owlMsg}
                  initial={{ opacity: 0, scale: 0.8, x: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-white rounded-2xl rounded-bl-none px-3 py-2 shadow-lg border-2 border-purple-100 max-w-[160px]"
                >
                  <p className="text-xs font-bold text-gray-700 leading-snug">{owlMsg}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Image card */}
            <motion.div
              key={question.item.name}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="bg-white rounded-[2rem] shadow-2xl p-5 sm:p-7 flex flex-col items-center gap-3 max-w-[260px] sm:max-w-xs w-full relative"
            >
              <div className="absolute top-0 right-0 w-28 h-28 bg-yellow-300/10 rounded-bl-full pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-blue-300/10 rounded-tr-full pointer-events-none" />

              <WordImage
                query={question.item.imageQuery}
                emoji={question.item.emoji}
                size="w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 drop-shadow-lg"
              />

              <button
                onClick={() => {
                  cancelSpeech();
                  speakWord(question.item.name.toLowerCase());
                }}
                className="flex items-center gap-2 bg-yellow-50 hover:bg-yellow-100 active:scale-95 px-5 py-2 rounded-full border-2 border-yellow-200 transition-all"
              >
                <span className="text-xl">🔊</span>
                <span className="font-extrabold text-sm text-yellow-700">Dengarkan</span>
              </button>
            </motion.div>
          </div>

          {/* RIGHT: answer buttons */}
          <div className="flex flex-col items-center w-full max-w-sm gap-3">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
              {question.options.map((name, idx) => {
                let bg = BUTTON_COLORS[idx % BUTTON_COLORS.length];
                let shadow = BUTTON_SHADOWS[idx % BUTTON_SHADOWS.length];
                const isCorrect = name === question.item.name.charAt(0).toUpperCase();

                if (feedback && selected === name) {
                  bg = isCorrect ? '#22c55e' : '#ef4444';
                  shadow = isCorrect ? '#15803d' : '#b91c1c';
                } else if (feedback && isCorrect) {
                  bg = '#22c55e';
                  shadow = '#15803d';
                }
                return (
                  <motion.button
                    key={name}
                    onClick={() => handleAnswer(name)}
                    disabled={!!feedback}
                    className="py-4 sm:py-5 rounded-2xl font-extrabold text-white text-3xl sm:text-4xl shadow-lg hover:scale-105 active:scale-95 leading-tight text-center"
                    style={{ background: bg, boxShadow: `0 5px 0 ${shadow}` }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {name}
                  </motion.button>
                );
              })}
            </div>

            {/* Correct feedback */}
            <div className="h-10 flex items-center justify-center">
              <AnimatePresence>
                {feedback === 'correct' && (
                  <motion.div
                    initial={{ scale: 0, y: 10 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0 }}
                    className="bg-green-500 rounded-full px-6 py-2 shadow-lg"
                  >
                    <p className="font-extrabold text-white text-base">🎉 Benar!</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
