'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { speakSentence } from '@/lib/sound';
import { getLevelConfig, dropRandomLetter, FallingLetter } from '@/lib/adventure/hutanHuruf';

interface TangkapHurufProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

export default function TangkapHuruf({ levelId, onComplete, onBack }: TangkapHurufProps) {
  const config = getLevelConfig(levelId);
  const [letters, setLetters] = useState<FallingLetter[]>([]);
  const [score, setScore] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const animRef = useRef<number>(0);
  const owlXRef = useRef(50);
  const owlDirRef = useRef(1);
  const dropCounterRef = useRef(0);
  const caughtRef = useRef(0);
  const owlElRef = useRef<HTMLDivElement>(null);

  // Speak instruction on mount
  useEffect(() => {
    setTimeout(() => speakSentence(`Tangkap semua huruf ${config.targetLetter}!`), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main game loop — owl moves smoothly via DOM, letters drop & fall
  useEffect(() => {
    if (gameOver) return;

    const animate = () => {
      // Move owl — direct DOM manipulation for smooth movement
      owlXRef.current += owlDirRef.current * config.owlSpeed;
      if (owlXRef.current > 80) owlDirRef.current = -1;
      if (owlXRef.current < 20) owlDirRef.current = 1;

      // Update owl element directly (no React re-render)
      if (owlElRef.current) {
        owlElRef.current.style.left = `${owlXRef.current}%`;
        owlElRef.current.style.transform = `translateX(-50%) scaleX(${owlDirRef.current === -1 ? -1 : 1})`;
      }

      // Drop letters at interval — from owl's exact position
      dropCounterRef.current++;
      if (dropCounterRef.current >= config.dropInterval) {
        dropCounterRef.current = 0;
        const newLetter = dropRandomLetter(config, owlXRef.current);
        newLetter.y = 0;
        setLetters((prev) => [...prev, newLetter]);
      }

      // Move letters down
      setLetters((prev) =>
        prev
          .map((l) => l.caught ? l : { ...l, y: l.y + l.speed * 0.18 })
          .filter((l) => l.caught || l.y < 110)
      );

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  // Handle tap
  const handleTap = (letter: FallingLetter) => {
    if (gameOver || letter.caught) return;

    if (letter.letter === config.targetLetter) {
      // Correct!
      setLetters((prev) => prev.filter((l) => l.id !== letter.id));
      setScore((s) => s + 10);
      const newCaught = caughtRef.current + 1;
      caughtRef.current = newCaught;
      setCaughtCount(newCaught);
      setFeedback('correct');
      setTimeout(() => setFeedback(null), 300);

      // Check if goal reached
      if (newCaught >= config.targetGoal) {
        setGameOver(true);
      }
    } else {
      // Wrong
      setWrongCount((w) => w + 1);
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 500);
    }
  };

  // Game over — calculate stars
  useEffect(() => {
    if (!gameOver) return;
    cancelAnimationFrame(animRef.current);

    const accuracy = (caughtCount + wrongCount) > 0 ? caughtCount / (caughtCount + wrongCount) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;

    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  // Game over screen
  if (gameOver) {
    const accuracy = (caughtCount + wrongCount) > 0 ? caughtCount / (caughtCount + wrongCount) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;

    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-green-300 p-8 text-center max-w-sm"
        >
          <p className="text-5xl mb-3">🎉</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-3">Level Selesai!</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <span key={s} className={`text-4xl ${s <= stars ? '' : 'opacity-20'}`}>⭐</span>
            ))}
          </div>
          <p className="font-bold text-gray-600 text-lg">Skor: {score}</p>
          <p className="text-sm text-gray-500 mt-1">
            {caughtCount} huruf {config.targetLetter} tertangkap!
          </p>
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

        <div className="bg-white/95 rounded-2xl px-5 py-2 shadow-xl border-3 border-green-300 text-center">
          <p className="text-[10px] text-gray-500 font-bold">Tangkap huruf</p>
          <p className="font-extrabold text-3xl sm:text-4xl text-green-600 leading-none">{config.targetLetter}</p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow" style={{ boxShadow: '0 3px 0 #d97706' }}>
            ⭐ {score}
          </div>
          {/* Progress toward goal */}
          <span className="text-[10px] font-bold text-gray-500">{caughtCount}/{config.targetGoal}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 z-20 relative">
        <div className="w-full h-3 bg-white/50 rounded-full overflow-hidden border border-green-200">
          <div
            className="h-full rounded-full transition-all duration-300 bg-green-400"
            style={{ width: `${Math.min(100, (caughtCount / config.targetGoal) * 100)}%` }}
          />
        </div>
      </div>

      {/* Flying Owl — smooth DOM-driven movement */}
      <div
        ref={owlElRef}
        className="absolute z-30 pointer-events-none"
        style={{
          left: '50%',
          top: '6%',
          transform: 'translateX(-50%)',
        }}
      >
        <Image
          src="/assets/owl/owl_flying.png"
          alt="owl flying"
          width={140}
          height={140}
          className="object-contain drop-shadow-xl w-[100px] h-[100px] sm:w-[140px] sm:h-[140px]"
          priority
        />
      </div>

      {/* Falling letters area — starts from owl level */}
      <div className="absolute inset-0 overflow-hidden z-10" style={{ top: '14%' }}>
        <AnimatePresence>
          {letters.filter((l) => !l.caught).map((letter) => (
            <motion.button
              key={letter.id}
              onClick={() => handleTap(letter)}
              className="absolute rounded-2xl flex items-center justify-center font-extrabold text-white shadow-xl active:scale-75 transition-transform"
              style={{
                width: letter.size,
                height: letter.size,
                left: `${letter.x}%`,
                top: `${letter.y}%`,
                background: letter.color,
                boxShadow: `0 5px 0 ${letter.color}88`,
                fontSize: letter.size * 0.5,
                transform: 'translateX(-50%)',
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, duration: 0.3 }}
            >
              {letter.letter}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback === 'correct' && (
          <motion.div
            key={`ok-${Date.now()}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1.5, opacity: 0 }}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 z-30 pointer-events-none text-5xl"
            transition={{ duration: 0.5 }}
          >
            ✨
          </motion.div>
        )}
        {feedback === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-xl pointer-events-none"
          >
            <p className="font-extrabold text-red-600 text-sm">Bukan yang itu! 😅</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
