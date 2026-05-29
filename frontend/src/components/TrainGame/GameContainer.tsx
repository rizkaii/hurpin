'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  WordData,
  getRandomWord,
  shuffleSyllables,
  validateSyllableOrder,
  calculateScore,
  getLevelFromScore,
} from '@/lib/syllableGame';
import { speakSentence, speakLetter } from '@/lib/sound';
import { recordQuizAnswer } from '@/lib/progress';
import { triggerSync } from '@/lib/sync';

type GameState = 'playing' | 'correct' | 'wrong';

const TRAIN_GAME_KEY = 'hurpin_train_game';

function loadGameState() {
  if (typeof window === 'undefined') return { score: 0, level: 1 };
  const stored = localStorage.getItem(TRAIN_GAME_KEY);
  if (!stored) return { score: 0, level: 1 };
  try {
    return JSON.parse(stored) as { score: number; level: number };
  } catch {
    return { score: 0, level: 1 };
  }
}

function saveGameState(score: number, level: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TRAIN_GAME_KEY, JSON.stringify({ score, level }));
}

export default function TrainGameContainer() {
  const saved = loadGameState();
  const [currentWord, setCurrentWord] = useState<WordData | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [carriages, setCarriages] = useState<(string | null)[]>([]);
  const [score, setScore] = useState(saved.score);
  const [level, setLevel] = useState(saved.level);
  const [streak, setStreak] = useState(0);
  const [gameState, setGameState] = useState<GameState>('playing');
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [showPopup, setShowPopup] = useState(false);
  const [trainProgress, setTrainProgress] = useState(0);
  const [ready, setReady] = useState(false);

  const newRound = useCallback((currentLevel: number, exclude?: string) => {
    const word = getRandomWord(currentLevel, exclude);
    const shuffled = shuffleSyllables(word.syllables, currentLevel);
    setCurrentWord(word);
    setOptions(shuffled);
    setCarriages(new Array(word.syllables.length).fill(null));
    setUsedIndices(new Set());
    setSelectedBlock(null);
    setGameState('playing');

    // Speak the word
    setTimeout(() => {
      speakSentence(`Susun kata ${word.word.toLowerCase()}`);
    }, 400);
  }, []);

  useEffect(() => {
    setReady(true);
    newRound(saved.level);
  }, [newRound]);

  // Handle syllable block tap
  const handleBlockTap = (index: number) => {
    if (gameState !== 'playing' || usedIndices.has(index)) return;

    // Speak the syllable
    speakLetter(options[index].toLowerCase());

    setSelectedBlock(index);
  };

  // Handle carriage tap — place selected block
  const handleCarriageTap = (carriageIndex: number) => {
    if (gameState !== 'playing' || selectedBlock === null || carriages[carriageIndex] !== null) return;
    if (!currentWord) return;

    const syllable = options[selectedBlock];
    const correctSyllable = currentWord.syllables[carriageIndex];

    if (syllable === correctSyllable) {
      // Correct placement
      const newCarriages = [...carriages];
      newCarriages[carriageIndex] = syllable;
      setCarriages(newCarriages);

      const newUsed = new Set(usedIndices);
      newUsed.add(selectedBlock);
      setUsedIndices(newUsed);
      setSelectedBlock(null);

      // Check if all carriages filled
      if (newCarriages.every((c) => c !== null)) {
        const newStreak = streak + 1;
        const points = calculateScore(newStreak);
        const newScore = score + points;
        const newLevel = getLevelFromScore(newScore);

        setScore(newScore);
        setStreak(newStreak);
        setLevel(newLevel);
        setGameState('correct');
        setShowPopup(true);
        setTrainProgress((prev) => Math.min(prev + 1, 5));

        // Save progress to localStorage and sync to server
        recordQuizAnswer(true);
        saveGameState(newScore, newLevel);
        triggerSync();

        setTimeout(() => {
          const msg = newStreak >= 3 ? 'Luar biasa!' : 'Bagus sekali!';
          speakSentence(msg);
        }, 300);

        setTimeout(() => {
          setShowPopup(false);
          if (trainProgress + 1 >= 5) setTrainProgress(0);
          newRound(newLevel, currentWord.word);
        }, 2000);
      }
    } else {
      // Wrong placement
      setGameState('wrong');
      setStreak(0);
      setSelectedBlock(null);

      // Record wrong answer
      recordQuizAnswer(false);

      setTimeout(() => setGameState('playing'), 800);
    }
  };

  // Owl
  const owlSrc = gameState === 'correct'
    ? '/assets/owl/owl_amazed.png'
    : gameState === 'wrong'
      ? '/assets/owl/owl_thinking.png'
      : '/assets/owl/owl_learning_teach.png';

  const owlMessage = gameState === 'correct'
    ? '🎉 Hebat!'
    : gameState === 'wrong'
      ? '😅 Coba lagi!'
      : `Susun kata\n${currentWord?.word ?? ''}!`;

  const bubbleColor = gameState === 'correct'
    ? 'border-green-400 text-green-700'
    : gameState === 'wrong'
      ? 'border-red-400 text-red-600'
      : 'border-amber-300 text-gray-700';

  if (!ready || !currentWord) {
    return (
      <div className="flex flex-col items-center gap-4 justify-center h-full">
        <div className="w-16 h-16 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
        <p className="font-extrabold text-gray-600">Memuat permainan...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Top stats */}
      <div className="relative z-20 flex flex-col items-center gap-2 px-3 sm:px-6 pt-2 pb-2">
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <motion.div key={score} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
            className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-lg"
            style={{ boxShadow: '0 4px 0 #d97706' }}>
            ⭐ {score}
          </motion.div>
          <div className="flex items-center gap-1 bg-purple-500 text-white font-extrabold text-xs sm:text-sm px-3 py-1.5 sm:py-2 rounded-full shadow-lg"
            style={{ boxShadow: '0 4px 0 #6b21a8' }}>
            Lv.{level}
          </div>
          {streak >= 2 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-orange-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow-lg"
              style={{ boxShadow: '0 4px 0 #c2410c' }}>
              🔥 {streak}x
            </motion.div>
          )}
        </div>

        {/* Train progress */}
        <div className="flex items-center gap-1">
          <span className="text-lg">🚂</span>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`w-6 h-3 rounded-sm transition-all ${i < trainProgress ? 'bg-green-400 shadow' : 'bg-white/40'}`} />
          ))}
          <span className="text-lg">🏁</span>
        </div>
      </div>

      {/* Main game area */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 gap-4 sm:gap-6 overflow-hidden">

        {/* LEFT: Owl (hidden on mobile) */}
        <div className="hidden md:flex flex-col items-center gap-3 flex-shrink-0">
          <div className={`relative bg-white rounded-3xl border-2 px-5 py-3 shadow-2xl font-extrabold text-sm sm:text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
            style={{ maxWidth: 180, fontFamily: '"Nunito", sans-serif' }}>
            {owlMessage}
          </div>
          <Image src={owlSrc} alt="owl" width={200} height={200}
            className="object-contain drop-shadow-2xl transition-all duration-300 w-[140px] h-[140px] lg:w-[200px] lg:h-[200px]"
            style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }} priority />
        </div>

        {/* CENTER: Game content */}
        <div className="flex flex-col items-center gap-4 sm:gap-5 max-w-lg w-full">
          {/* Word image */}
          <motion.div
            key={currentWord.word}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-2"
          >
            <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-3xl flex items-center justify-center text-5xl sm:text-6xl shadow-xl border-4 transition-all ${
              gameState === 'correct' ? 'border-green-400 bg-green-50' : 'border-amber-300 bg-amber-50'
            }`}>
              {currentWord.emoji}
            </div>
            <p className="text-xs sm:text-sm font-bold text-gray-500">{currentWord.hint}</p>
          </motion.div>

          {/* Train carriages (drop zones) */}
          <div className="flex items-end gap-2 sm:gap-3">
            {/* Locomotive */}
            <div className="text-3xl sm:text-4xl">🚂</div>

            {/* Carriages */}
            {carriages.map((syllable, i) => (
              <motion.button
                key={i}
                onClick={() => handleCarriageTap(i)}
                className={`w-16 h-14 sm:w-20 sm:h-16 rounded-xl border-3 flex items-center justify-center font-extrabold text-lg sm:text-xl transition-all ${
                  syllable
                    ? 'bg-green-100 border-green-400 text-green-700'
                    : selectedBlock !== null
                      ? 'bg-amber-50 border-amber-400 border-dashed animate-pulse'
                      : 'bg-white border-gray-300 border-dashed'
                } ${gameState === 'wrong' && !syllable ? 'animate-shake' : ''}`}
                style={{ borderWidth: 3 }}
                whileTap={{ scale: 0.9 }}
              >
                {syllable ?? ''}
              </motion.button>
            ))}
          </div>

          {/* Syllable blocks (options) */}
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
            {options.map((syl, i) => {
              const isUsed = usedIndices.has(i);
              const isSelected = selectedBlock === i;

              return (
                <motion.button
                  key={`${syl}-${i}`}
                  onClick={() => handleBlockTap(i)}
                  disabled={isUsed}
                  className={`px-5 py-3 sm:px-6 sm:py-4 rounded-2xl font-extrabold text-lg sm:text-xl transition-all shadow-lg ${
                    isUsed
                      ? 'bg-gray-200 text-gray-400 opacity-40'
                      : isSelected
                        ? 'bg-purple-500 text-white scale-110 ring-4 ring-purple-300'
                        : 'bg-white text-purple-700 border-2 border-purple-200 hover:bg-purple-50 active:scale-95'
                  }`}
                  style={!isUsed && !isSelected ? { boxShadow: '0 4px 0 #e9d5ff' } : isSelected ? { boxShadow: '0 4px 0 #6b21a8' } : {}}
                  whileTap={!isUsed ? { scale: 0.9 } : {}}
                >
                  {syl}
                </motion.button>
              );
            })}
          </div>

          {/* Mobile instruction */}
          <p className="text-xs text-gray-500 font-semibold text-center md:hidden">
            {selectedBlock !== null
              ? '👆 Ketuk gerbong untuk menempatkan suku kata'
              : '👇 Ketuk suku kata lalu ketuk gerbong'}
          </p>
        </div>
      </div>

      {/* Wrong feedback (mobile) */}
      <AnimatePresence>
        {gameState === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="md:hidden absolute bottom-16 left-0 right-0 z-30 flex justify-center pointer-events-none px-4"
          >
            <div className="bg-red-100 border-2 border-red-400 rounded-2xl px-5 py-2.5 shadow-xl">
              <p className="font-extrabold text-red-600 text-sm">😅 Coba lagi ya!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
            onClick={() => setShowPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl border-4 border-green-400 px-8 py-6 text-center"
            >
              <p className="font-extrabold text-green-700 text-2xl sm:text-3xl">🚂 Benar! Hebat!</p>
              <p className="text-lg text-green-600 font-bold mt-1">+{calculateScore(streak)} poin</p>
              <p className="text-sm text-gray-400 mt-2">Ketuk untuk lanjut</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shake animation style */}
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-3px); }
          40% { transform: translateX(3px); }
          60% { transform: translateX(-3px); }
          80% { transform: translateX(3px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
}
