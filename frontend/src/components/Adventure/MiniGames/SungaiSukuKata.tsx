'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { speakSentence, speakLetter, cancelSpeech } from '@/lib/sound';
import {
  getSungaiLevelConfig,
  getRandomWord,
  generateStones,
  FloatingStone,
  WordData,
  SungaiLevelConfig,
} from '@/lib/adventure/sungaiSukuKata';
import WordImage from '@/components/WordImage';

interface SungaiSukuKataProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

export default function SungaiSukuKata({ levelId, onComplete, onBack }: SungaiSukuKataProps) {
  const config = getSungaiLevelConfig(levelId);
  const [currentWord, setCurrentWord] = useState<WordData | null>(null);
  const [stones, setStones] = useState<FloatingStone[]>([]);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [currentSlot, setCurrentSlot] = useState(0); // next slot to fill
  const [score, setScore] = useState(0);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | 'word-done' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [ready, setReady] = useState(false);
  const animRef = useRef<number>(0);

  // Start game
  useEffect(() => {
    setReady(true);
    startNewWord(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startNewWord(cfg: SungaiLevelConfig, exclude?: string) {
    const word = getRandomWord(cfg, exclude);
    setCurrentWord(word);
    setStones(generateStones(word, cfg.distractorCount));
    setSlots(new Array(word.syllables.length).fill(null));
    setCurrentSlot(0);
    setFeedback(null);
    cancelSpeech();
    speakSentence(`Susun kata ${word.word.toLowerCase()}!`);
  }

  // Floating animation for stones
  useEffect(() => {
    if (gameOver || !ready) return;

    const animate = () => {
      setStones((prev) =>
        prev.map((s) => {
          if (s.placed) return s;
          // Gentle floating movement
          return {
            ...s,
            y: s.y + Math.sin(Date.now() * 0.001 + s.x) * 0.02,
            x: s.x + Math.sin(Date.now() * 0.0008 + s.y) * 0.01,
          };
        })
      );
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [gameOver, ready, wordsCompleted]);

  // Handle stone tap
  const handleStoneTap = (stone: FloatingStone) => {
    if (gameOver || stone.placed || feedback === 'word-done' || !currentWord) return;

    // Speak the syllable
    speakLetter(stone.syllable.toLowerCase());

    // Check if this syllable is correct for current slot
    const expectedSyllable = currentWord.syllables[currentSlot];

    if (stone.syllable === expectedSyllable) {
      // Correct!
      const newSlots = [...slots];
      newSlots[currentSlot] = stone.syllable;
      setSlots(newSlots);
      setCurrentSlot(currentSlot + 1);
      setStones((prev) => prev.map((s) => s.id === stone.id ? { ...s, placed: true } : s));
      setScore((s) => s + 10);
      setFeedback('correct');
      setTimeout(() => setFeedback(null), 300);

      // Check if word is complete
      if (currentSlot + 1 >= currentWord.syllables.length) {
        setFeedback('word-done');
        setWordsCompleted((w) => w + 1);

        setTimeout(() => {
          speakSentence(`${currentWord.word}! Benar!`);
        }, 200);

        setTimeout(() => {
          const newCompleted = wordsCompleted + 1;
          if (newCompleted >= config.goalCount) {
            setGameOver(true);
          } else {
            startNewWord(config, currentWord.word);
          }
        }, 1800);
      }
    } else {
      // Wrong
      setWrongCount((w) => w + 1);
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 600);
    }
  };

  // Game over
  useEffect(() => {
    if (!gameOver) return;
    cancelAnimationFrame(animRef.current);

    const totalAttempts = score / 10 + wrongCount;
    const accuracy = totalAttempts > 0 ? (score / 10) / totalAttempts : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;

    speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!');
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!ready || !currentWord) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  // Game over screen
  if (gameOver) {
    const totalAttempts = score / 10 + wrongCount;
    const accuracy = totalAttempts > 0 ? (score / 10) / totalAttempts : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;

    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-blue-300 p-8 text-center max-w-sm"
        >
          <p className="text-5xl mb-3">🏞️</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-3">Level Selesai!</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <span key={s} className={`text-4xl ${s <= stars ? '' : 'opacity-20'}`}>⭐</span>
            ))}
          </div>
          <p className="font-bold text-gray-600 text-lg">Skor: {score}</p>
          <p className="text-sm text-gray-500 mt-1">{wordsCompleted} kata tersusun!</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative">
      {/* HUD */}
      <div className="flex items-center justify-between px-4 py-2 z-20 relative">
        <button onClick={onBack} className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95 transition-all">
          ←
        </button>

        <div className="flex flex-col items-center">
          <div className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow" style={{ boxShadow: '0 3px 0 #d97706' }}>
            ⭐ {score}
          </div>
          <span className="text-[10px] font-bold text-gray-500 mt-1">{wordsCompleted}/{config.goalCount} kata</span>
        </div>

        {/* Progress */}
        <div className="w-20">
          <div className="w-full h-2.5 bg-white/50 rounded-full overflow-hidden border border-blue-200">
            <div
              className="h-full rounded-full bg-blue-400 transition-all duration-300"
              style={{ width: `${(wordsCompleted / config.goalCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Word target — emoji + slots */}
      <div className="flex flex-col items-center gap-3 px-4 py-3 z-20 relative">
        {/* Gambar benda */}
        <motion.div
          key={currentWord.word}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <WordImage
            query={currentWord.imageQuery}
            emoji={currentWord.emoji}
            size="w-20 h-20 sm:w-24 sm:h-24"
            className="border-blue-200"
          />
        </motion.div>

        {/* Syllable slots */}
        <div className="flex gap-2 sm:gap-3">
          {slots.map((syl, i) => (
            <motion.div
              key={i}
              className={`w-16 h-12 sm:w-20 sm:h-14 rounded-xl flex items-center justify-center font-extrabold text-lg sm:text-xl transition-all ${
                syl
                  ? 'bg-blue-100 border-blue-400 text-blue-700 border-2'
                  : i === currentSlot
                    ? 'bg-white border-blue-400 border-dashed border-2 animate-pulse'
                    : 'bg-white/60 border-gray-300 border-dashed border-2'
              }`}
              animate={feedback === 'wrong' && i === currentSlot ? { x: [-3, 3, -3, 3, 0] } : {}}
              transition={{ duration: 0.3 }}
            >
              {syl ?? ''}
            </motion.div>
          ))}
        </div>
      </div>

      {/* River area with floating stones */}
      <div className="flex-1 relative overflow-hidden z-10">
        {/* Water effect background */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-200/30 via-blue-300/20 to-blue-400/30 rounded-t-3xl" />

        {/* Floating stones */}
        <AnimatePresence>
          {stones.filter((s) => !s.placed).map((stone) => (
            <motion.button
              key={stone.id}
              onClick={() => handleStoneTap(stone)}
              className="absolute flex items-center justify-center font-extrabold text-white rounded-2xl shadow-xl active:scale-90 transition-transform"
              style={{
                left: `${stone.x}%`,
                top: `${stone.y}%`,
                background: stone.color,
                boxShadow: `0 5px 0 ${stone.color}88, 0 8px 20px rgba(0,0,0,0.15)`,
                width: 'clamp(56px, 18vw, 70px)',
                height: 'clamp(44px, 14vw, 56px)',
                fontSize: 'clamp(14px, 4vw, 18px)',
                transform: 'translateX(-50%)',
              }}
              initial={{ scale: 0, y: 20 }}
              animate={{
                scale: 1,
                y: [0, -6, 0, 6, 0],
              }}
              exit={{ scale: 0, opacity: 0, y: -20 }}
              transition={{
                scale: { duration: 0.3 },
                y: { duration: 3 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' },
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.85 }}
            >
              {stone.syllable}
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Owl guide — bottom left */}
        <div className="absolute bottom-2 left-2 z-20 flex items-end gap-2">
          <Image
            src="/assets/owl/owl_learning_teach.png"
            alt="owl"
            width={70}
            height={70}
            className="object-contain drop-shadow-lg w-[50px] h-[50px] sm:w-[70px] sm:h-[70px]"
          />
          {feedback === 'word-done' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-xl border-2 border-green-300 px-3 py-1.5 shadow-lg"
            >
              <p className="font-extrabold text-green-600 text-xs">🎉 Benar!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-xl border-2 border-red-300 px-3 py-1.5 shadow-lg"
            >
              <p className="font-extrabold text-red-600 text-xs">Coba lagi!</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Word complete celebration */}
      <AnimatePresence>
        {feedback === 'word-done' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-white/95 rounded-3xl border-4 border-green-400 px-8 py-5 shadow-2xl text-center"
            >
              <p className="text-4xl mb-1">{currentWord.emoji}</p>
              <p className="font-extrabold text-2xl text-green-700">{currentWord.word}</p>
              <p className="text-sm text-green-600 font-bold mt-1">+{currentWord.syllables.length * 10} poin!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
