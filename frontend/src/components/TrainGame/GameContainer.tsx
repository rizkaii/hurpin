'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  WordData,
  getRandomWord,
  shuffleSyllables,
  calculateScore,
  getLevelFromScore,
} from '@/lib/syllableGame';
import { speakSentence, speakLetter } from '@/lib/sound';
import { recordQuizAnswer } from '@/lib/progress';
import { triggerSync, recordGameResult } from '@/lib/sync';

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

    setTimeout(() => {
      speakSentence(`Susun kata ${word.word.toLowerCase()}`);
    }, 400);
  }, []);

  useEffect(() => {
    setReady(true);
    newRound(saved.level);
  }, [newRound]);

  const handleBlockTap = (index: number) => {
    if (gameState !== 'playing' || usedIndices.has(index)) return;
    speakLetter(options[index].toLowerCase());
    setSelectedBlock(index);
  };

  // Handle drag start
  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (gameState !== 'playing' || usedIndices.has(index)) return;
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
    speakLetter(options[index].toLowerCase());
    setSelectedBlock(index);
  };

  // Handle drop on carriage
  const handleDrop = (e: React.DragEvent, carriageIndex: number) => {
    e.preventDefault();
    const blockIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(blockIndex)) return;
    setSelectedBlock(blockIndex);
    handleCarriageTap(carriageIndex, blockIndex);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleCarriageTap = (carriageIndex: number, overrideBlock?: number) => {
    const blockIdx = overrideBlock ?? selectedBlock;
    if (gameState !== 'playing' || blockIdx === null || carriages[carriageIndex] !== null) return;
    if (!currentWord) return;

    const syllable = options[blockIdx];
    const correctSyllable = currentWord.syllables[carriageIndex];

    if (syllable === correctSyllable) {
      const newCarriages = [...carriages];
      newCarriages[carriageIndex] = syllable;
      setCarriages(newCarriages);

      const newUsed = new Set(usedIndices);
      newUsed.add(blockIdx);
      setUsedIndices(newUsed);
      setSelectedBlock(null);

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

        // Save progress to localStorage and sync to server
        recordQuizAnswer(true);
        saveGameState(newScore, newLevel);
        recordGameResult('kereta', true, newScore);
        triggerSync();

        setTimeout(() => {
          speakSentence(newStreak >= 3 ? 'Luar biasa!' : 'Bagus sekali!');
        }, 300);

        setTimeout(() => {
          setShowPopup(false);
          newRound(newLevel, currentWord.word);
        }, 2000);
      }
    } else {
      setGameState('wrong');
      setStreak(0);
      setSelectedBlock(null);

      // Record wrong answer
      recordQuizAnswer(false);
      recordGameResult('kereta', false, score);

      setTimeout(() => setGameState('playing'), 800);
    }
  };

  if (!ready || !currentWord) {
    return (
      <div className="flex flex-col items-center gap-4 justify-center h-full">
        <div className="w-16 h-16 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-5 sm:gap-8 px-4 sm:px-8 pb-4">

      {/* Score */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 bg-yellow-400 text-white font-extrabold text-sm px-4 py-2 rounded-full shadow-lg"
          style={{ boxShadow: '0 4px 0 #d97706' }}>
          ⭐ {score}
        </div>
        {streak >= 2 && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="bg-orange-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow-lg"
            style={{ boxShadow: '0 3px 0 #c2410c' }}>
            🔥 {streak}x
          </motion.div>
        )}
      </div>

      {/* Word image + hint */}
      <motion.div
        key={currentWord.word}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-2"
      >
        <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-3xl flex items-center justify-center text-5xl sm:text-6xl shadow-xl border-4 ${
          gameState === 'correct' ? 'border-green-400 bg-green-50' : 'border-amber-300 bg-amber-50'
        }`}>
          {currentWord.emoji}
        </div>
        <p className="text-sm sm:text-base font-bold text-gray-600">{currentWord.hint}</p>
      </motion.div>

      {/* Carriages (drop zones) — big and clear */}
      <div className="flex items-center gap-3 sm:gap-4">
        {carriages.map((syllable, i) => (
          <motion.button
            key={i}
            onClick={() => handleCarriageTap(i)}
            onDrop={(e) => handleDrop(e as unknown as React.DragEvent, i)}
            onDragOver={handleDragOver}
            className={`w-20 h-16 sm:w-28 sm:h-20 rounded-2xl flex items-center justify-center font-extrabold text-xl sm:text-2xl transition-all ${
              syllable
                ? 'bg-green-100 border-green-400 text-green-700'
                : selectedBlock !== null
                  ? 'bg-amber-50 border-amber-400 border-dashed'
                  : 'bg-white border-gray-300 border-dashed'
            } ${gameState === 'wrong' && !syllable ? 'animate-shake' : ''}`}
            style={{ borderWidth: 3 }}
            whileTap={{ scale: 0.9 }}
          >
            {syllable ?? ''}
          </motion.button>
        ))}
      </div>

      {/* Syllable blocks — big, tappable & draggable */}
      <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
        {options.map((syl, i) => {
          if (usedIndices.has(i)) return <div key={`${syl}-${i}`} className="w-20 sm:w-24 invisible" />;

          const isSelected = selectedBlock === i;
          return (
            <motion.button
              key={`${syl}-${i}`}
              draggable
              onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, i)}
              onDragEnd={() => setSelectedBlock(null)}
              onClick={() => handleBlockTap(i)}
              className={`px-6 py-4 sm:px-8 sm:py-5 rounded-2xl font-extrabold text-xl sm:text-2xl transition-all cursor-grab active:cursor-grabbing ${
                isSelected
                  ? 'bg-purple-500 text-white scale-105 ring-4 ring-purple-300 shadow-xl'
                  : 'bg-white text-purple-700 border-2 border-purple-200 shadow-lg hover:bg-purple-50 active:scale-95'
              }`}
              style={isSelected ? { boxShadow: '0 5px 0 #6b21a8' } : { boxShadow: '0 5px 0 #e9d5ff' }}
              whileTap={{ scale: 0.9 }}
            >
              {syl}
            </motion.button>
          );
        })}
      </div>

      {/* Instruction */}
      <p className="text-xs sm:text-sm text-gray-500 font-semibold text-center">
        {selectedBlock !== null
          ? '👆 Ketuk atau tarik ke kotak di atas'
          : '👇 Tarik suku kata ke kotak, atau ketuk lalu ketuk kotak'}
      </p>

      {/* Wrong feedback */}
      <AnimatePresence>
        {gameState === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-red-100 border-2 border-red-400 rounded-2xl px-5 py-2.5 shadow-xl"
          >
            <p className="font-extrabold text-red-600 text-sm">😅 Coba lagi ya!</p>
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
              className="bg-white rounded-3xl shadow-2xl border-4 border-green-400 px-8 py-6 text-center"
            >
              <p className="font-extrabold text-green-700 text-2xl sm:text-3xl">🚂 Benar!</p>
              <p className="text-lg text-green-600 font-bold mt-1">+{calculateScore(streak)} poin</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shake animation */}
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
