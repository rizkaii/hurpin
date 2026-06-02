'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord, speakLetter } from '@/lib/sound';
import { getRandomWordEntry, resetUsedWords, WordEntry } from '@/lib/wordBank';
import WordImage from '@/components/WordImage';
import GameHUD from '@/components/Adventure/GameHUD';
import GameOver from '@/components/Adventure/GameOver';

interface PuzzleKataProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

interface LetterTile { id: string; letter: string; used: boolean; }

function getConfig(levelId: number) {
  if (levelId <= 18) return { goalCount: 5, maxLen: 4 };
  if (levelId <= 21) return { goalCount: 6, maxLen: 5 };
  return { goalCount: 7, maxLen: 8 };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export default function PuzzleKata({ levelId, onComplete, onBack }: PuzzleKataProps) {
  const config = getConfig(levelId);
  const [word, setWord] = useState<WordEntry | null>(null);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [currentSlot, setCurrentSlot] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | 'done' | null>(null);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetUsedWords();
    loadNextWord();
    setTimeout(() => speakSentence('Susun hurufnya jadi kata yang benar!'), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function loadNextWord(exclude?: string) {
    let entry = getRandomWordEntry(exclude);
    let guard = 0;
    while (entry.word.length > config.maxLen && guard++ < 20) entry = getRandomWordEntry(exclude);
    setWord(entry);
    setTiles(shuffle(entry.word.split('').map((l, i) => ({ id: `t${i}${l}`, letter: l, used: false }))));
    setSlots(new Array(entry.word.length).fill(null));
    setCurrentSlot(0);
    setFeedback(null);
    setTimeout(() => speakWord(entry.word.toLowerCase()), 500);
  }

  const handleTileTap = (tile: LetterTile) => {
    if (gameOver || tile.used || feedback === 'done' || !word) return;
    speakLetter(tile.letter);
    if (tile.letter === word.word[currentSlot]) {
      const ns = [...slots]; ns[currentSlot] = tile.letter;
      setSlots(ns);
      setCurrentSlot(currentSlot + 1);
      setTiles((p) => p.map((t) => t.id === tile.id ? { ...t, used: true } : t));
      setScore((s) => s + 5);
      if (currentSlot + 1 >= word.word.length) {
        setFeedback('done');
        setCompleted((c) => c + 1);
        setScore((s) => s + 10);
        speakSentence(`${word.word.toLowerCase()}! Benar!`);
        setTimeout(() => {
          if (completed + 1 >= config.goalCount) setGameOver(true);
          else loadNextWord(word.word);
        }, 1800);
      }
    } else {
      setWrong((w) => w + 1);
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 800);
    }
  };

  useEffect(() => {
    if (!gameOver || !word) return;
    const totalCorrect = completed * word.word.length;
    const accuracy = (totalCorrect + wrong) > 0 ? totalCorrect / (totalCorrect + wrong) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;
    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!word) return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-14 h-14 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
    </div>
  );

  if (gameOver) {
    const totalCorrect = completed * word.word.length;
    const accuracy = (totalCorrect + wrong) > 0 ? totalCorrect / (totalCorrect + wrong) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return <GameOver emoji="🧩" score={score} stars={stars} subtitle={`${completed} kata tersusun!`} accentColor="border-amber-300" />;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <GameHUD
        onBack={onBack}
        score={score}
        progress={{ current: completed, total: config.goalCount, label: 'kata' }}
        accent="bg-amber-400"
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-5 px-4 pb-4">
        {/* Word image + hint */}
        <motion.div key={word.word} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-2">
          <WordImage query={word.imageQuery} emoji={word.emoji} size="w-24 h-24 sm:w-28 sm:h-28" />
          <button onClick={() => speakWord(word.word.toLowerCase())}
            className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full active:scale-95 transition-all">
            <span>🔊</span><span className="font-bold text-amber-700 text-xs">Dengarkan</span>
          </button>
        </motion.div>

        {/* Letter slots */}
        <div className="flex gap-2 flex-wrap justify-center">
          {slots.map((letter, i) => (
            <motion.div key={i}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl flex items-center justify-center font-extrabold text-2xl sm:text-3xl border-2 transition-all ${
                letter ? 'bg-green-100 border-green-400 text-green-700'
                  : i === currentSlot ? 'bg-white border-amber-400 border-dashed animate-pulse'
                  : 'bg-white/60 border-gray-300 border-dashed'
              }`}
              animate={feedback === 'wrong' && i === currentSlot ? { x: [-4, 4, -4, 4, 0] } : {}}
              transition={{ duration: 0.3 }}>
              {letter ?? ''}
            </motion.div>
          ))}
        </div>

        {/* Instruction */}
        <p className="text-xs text-gray-500 font-bold">
          Ketuk huruf <span className="text-amber-600 font-extrabold text-sm">"{word.word[currentSlot]}"</span> untuk slot ke-{currentSlot + 1}
        </p>

        {/* Letter tiles */}
        <div className="flex gap-2 sm:gap-3 flex-wrap justify-center max-w-xs">
          {tiles.map((tile) => {
            if (tile.used) return <div key={tile.id} className="w-12 h-12 sm:w-14 sm:h-14 invisible" />;
            return (
              <motion.button key={tile.id} onClick={() => handleTileTap(tile)}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-extrabold text-2xl sm:text-3xl shadow-lg active:scale-90"
                style={{ boxShadow: '0 4px 0 #b45309' }}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                {tile.letter}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'done' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="bg-green-100 border-2 border-green-400 rounded-2xl px-6 py-2.5 shadow-xl">
              <p className="font-extrabold text-green-700 text-lg">🎉 {word.word}!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-lg">
              <p className="font-extrabold text-red-600 text-sm">Huruf yang dicari: <span className="text-xl">{word.word[currentSlot]}</span></p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
