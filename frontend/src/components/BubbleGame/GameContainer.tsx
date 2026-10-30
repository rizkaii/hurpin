'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  BubbleData,
  generateRandomTarget,
  generateBubbleData,
  validateAnswer,
  calculateScore,
  getLevelFromScore,
} from '@/lib/bubbleGame';
import { speakSentence } from '@/lib/sound';
import { recordQuizAnswer } from '@/lib/progress';
import { triggerSync, recordGameResult } from '@/lib/sync';
import Bubble from './Bubble';
import LevelProgress from './LevelProgress';

type GameState = 'idle' | 'correct' | 'wrong';

const BUBBLE_GAME_KEY = 'hurpin_bubble_game';

function loadGameState() {
  if (typeof window === 'undefined') return { score: 0, level: 1 };
  const stored = localStorage.getItem(BUBBLE_GAME_KEY);
  if (!stored) return { score: 0, level: 1 };
  try {
    return JSON.parse(stored) as { score: number; level: number };
  } catch {
    return { score: 0, level: 1 };
  }
}

function saveGameState(score: number, level: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(BUBBLE_GAME_KEY, JSON.stringify({ score, level }));
}

export default function BubbleGameContainer() {
  const saved = loadGameState();
  const [score, setScore] = useState(saved.score);
  const [level, setLevel] = useState(saved.level);
  const [target, setTarget] = useState(0);
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [streak, setStreak] = useState(0);
  const [comboText, setComboText] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [confetti, setConfetti] = useState(false);
  const [ready, setReady] = useState(false);
  const [popped, setPopped] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const animFrameRef = useRef<number>(0);

  // Start new round
  const newRound = useCallback((currentLevel: number) => {
    const t = generateRandomTarget(currentLevel);
    const b = generateBubbleData(t, currentLevel);
    setTarget(t);
    setBubbles(b);
    setGameState('idle');
    setPopped(null);

    // Speak the target
    setTimeout(() => {
      speakSentence(`Pecahkan gelembung dengan isi ${t}`);
    }, 400);
  }, []);

  // Initialize
  useEffect(() => {
    setReady(true);
    newRound(saved.level);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newRound]);

  // Animate bubbles floating up
  useEffect(() => {
    if (!ready) return;
    const animate = () => {
      setBubbles((prev) => prev.map((b) => ({ ...b, y: b.y - b.speed * 0.15 })));
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [ready]);

  // If all bubbles floated away → reset streak, new round
  useEffect(() => {
    if (!ready || bubbles.length === 0) return;
    const allGone = bubbles.every((b) => b.y < -30);
    if (allGone) {
      setStreak(0);
      newRound(level);
    }
  }, [bubbles, ready, level, newRound]);

  const handlePop = (bubble: BubbleData) => {
    if (gameState !== 'idle') return;
    setPopped(bubble.id);

    if (validateAnswer(bubble, target)) {
      const newStreak = streak + 1;
      const points = calculateScore(newStreak);
      const newScore = score + points;
      const newLevel = getLevelFromScore(newScore);

      setScore(newScore);
      setStreak(newStreak);
      setLevel(newLevel);
      setGameState('correct');
      setConfetti(true);
      setShowPopup(true);

      // Save progress to localStorage and sync to server
      recordQuizAnswer(true);
      saveGameState(newScore, newLevel);
      recordGameResult('gelembung', true, newScore);
      triggerSync();

      if (newStreak >= 5) setComboText('🌟 Amazing!');
      else if (newStreak >= 3) setComboText('🔥 Hebat!');
      else setComboText(null);

      setTimeout(() => {
        const msg = newStreak >= 3 ? 'Luar biasa!' : 'Bagus sekali!';
        speakSentence(msg);
      }, 200);

      setTimeout(() => {
        setConfetti(false);
        setComboText(null);
        setShowPopup(false);
        newRound(newLevel);
      }, 1800);
    } else {
      setGameState('wrong');
      setStreak(0);
      setPopped(null);

      // Record wrong answer
      recordQuizAnswer(false);
      recordGameResult('gelembung', false, score);

      setTimeout(() => setGameState('idle'), 1200);
    }
  };

  // Owl image based on state
  const owlSrc = gameState === 'correct'
    ? '/assets/owl/owl_amazed.png'
    : gameState === 'wrong'
      ? '/assets/owl/owl_thinking.png'
      : '/assets/owl/owl_looking.png';

  const owlMessage = gameState === 'correct'
    ? '🎉 Hebat!'
    : gameState === 'wrong'
      ? '😅 Coba lagi!'
      : null; // will render custom JSX for idle state

  const bubbleColor = gameState === 'correct'
    ? 'border-green-400 text-green-700'
    : gameState === 'wrong'
      ? 'border-red-400 text-red-600'
      : 'border-cyan-300 text-gray-700';

  if (!ready) {
    return (
      <div className="flex flex-col items-center gap-4 justify-center h-full">
        <div className="w-16 h-16 border-4 border-cyan-300 border-t-cyan-600 rounded-full animate-spin" />
        <p className="font-extrabold text-gray-600">Memuat permainan...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Top stats bar — centered */}
      <div className="relative z-20 flex flex-col items-center gap-2 px-3 sm:px-6 pt-2 pb-2">
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {/* Score */}
          <motion.div
            key={score}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-lg"
            style={{ boxShadow: '0 4px 0 #d97706' }}
          >
            ⭐ {score}
          </motion.div>

          {/* Level */}
          <div className="flex items-center gap-1 bg-purple-500 text-white font-extrabold text-xs sm:text-sm px-3 py-1.5 sm:py-2 rounded-full shadow-lg"
            style={{ boxShadow: '0 4px 0 #6b21a8' }}>
            Lv.{level}
          </div>

          {/* Streak */}
          {streak >= 2 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-orange-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow-lg"
              style={{ boxShadow: '0 4px 0 #c2410c' }}
            >
              🔥 {streak}x
            </motion.div>
          )}
        </div>

        <LevelProgress score={score} level={level} />
      </div>

      {/* Main game area */}
      <div className="relative z-10 flex-1 flex items-center overflow-hidden">

        {/* LEFT: Owl + speech bubble — desktop: kiri tengah */}
        <div className="hidden md:flex flex-col items-center gap-3 flex-shrink-0 px-4 z-20 relative">
          <div
            className={`relative bg-white rounded-3xl border-2 px-5 py-3 shadow-2xl font-extrabold text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
            style={{ maxWidth: 200, fontFamily: '"Fredoka", sans-serif' }}
          >
            {owlMessage ?? (
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm text-gray-600">Cari angka</span>
                <span className="text-5xl font-extrabold text-purple-600" style={{ textShadow: '0 2px 4px rgba(124,58,237,0.3)' }}>{target}</span>
              </div>
            )}
          </div>
          <Image
            src={owlSrc}
            alt="owl"
            width={240}
            height={240}
            className="object-contain drop-shadow-2xl transition-all duration-300 w-[160px] h-[160px] lg:w-[240px] lg:h-[240px]"
            style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
            priority
          />
        </div>

        {/* CENTER: Bubbles area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          {/* Bubble play area */}
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence>
              {bubbles.map((bubble) => {
                if (popped === bubble.id) {
                  return (
                    <motion.div
                      key={bubble.id}
                      className="absolute"
                      style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}
                      initial={{ scale: 1 }}
                      animate={{ scale: 2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                    >
                      <span className="text-5xl">💥</span>
                    </motion.div>
                  );
                }
                return <Bubble key={bubble.id} bubble={bubble} onPop={handlePop} />;
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* MOBILE: Owl + instruksi di kiri bawah */}
      <div className="md:hidden absolute bottom-4 left-3 z-20 flex items-end gap-2">
        <Image
          src={owlSrc}
          alt="owl"
          width={80}
          height={80}
          className="object-contain drop-shadow-xl transition-all duration-300"
          priority
        />
        <div
          className={`bg-white rounded-2xl border-2 px-3 py-2 shadow-xl font-extrabold text-center transition-all ${bubbleColor}`}
          style={{ fontFamily: '"Fredoka", sans-serif' }}
        >
          {owlMessage ?? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-600">Cari</span>
              <span className="text-3xl font-extrabold text-purple-600">{target}</span>
            </div>
          )}
        </div>
      </div>

      {/* Wrong feedback overlay */}
      <AnimatePresence>
        {gameState === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="md:hidden absolute bottom-20 left-0 right-0 z-30 flex justify-center pointer-events-none px-4"
          >
            <div className="bg-red-100 border-2 border-red-400 rounded-2xl px-5 py-2.5 shadow-xl">
              <p className="font-extrabold text-red-600 text-sm">😅 Coba lagi ya!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success popup — center overlay */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl border-4 border-green-400 px-8 py-6 text-center"
            >
              <p className="font-extrabold text-green-700 text-2xl sm:text-3xl">
                {comboText ?? '🎉 Benar! Hebat!'}
              </p>
              <p className="text-base sm:text-lg text-green-600 font-bold mt-1">
                +{calculateScore(streak)} poin
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti */}
      {confetti && (
        <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-2xl"
              initial={{
                x: `${30 + Math.random() * 40}%`,
                y: '50%',
                scale: 0,
              }}
              animate={{
                x: `${Math.random() * 100}%`,
                y: `${Math.random() * 100}%`,
                scale: [0, 1.5, 0],
                rotate: Math.random() * 360,
              }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            >
              {['🎉', '⭐', '✨', '🌟', '💫', '🎊'][i % 6]}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
