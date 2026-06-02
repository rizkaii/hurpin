'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence } from '@/lib/sound';

interface TambangAngkaProps {
  levelId: number;
  onComplete: (stars: number, score: number) => void;
  onBack: () => void;
}

interface FallingNumber {
  id: string;
  value: number;
  x: number;
  y: number;
  speed: number;
  color: string;
  caught: boolean;
}

const COLORS = ['#f472b6', '#60a5fa', '#4ade80', '#fbbf24', '#a78bfa', '#fb923c', '#34d399'];

function getConfig(levelId: number) {
  const maxNum = levelId <= 26 ? 5 : levelId <= 29 ? 10 : 20;
  const goal = levelId <= 26 ? 10 : levelId <= 29 ? 12 : 15;
  const speed = levelId <= 26 ? 0.25 : levelId <= 29 ? 0.32 : 0.4;
  return { maxNum, goal, speed };
}

let nId = 0;

export default function TambangAngka({ levelId, onComplete, onBack }: TambangAngkaProps) {
  const config = getConfig(levelId);
  const [target, setTarget] = useState(0);
  const [numbers, setNumbers] = useState<FallingNumber[]>([]);
  const [score, setScore] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const animRef = useRef<number>(0);
  const dropCounterRef = useRef(0);
  const owlElRef = useRef<HTMLDivElement>(null);
  const owlXRef = useRef(50);
  const owlDirRef = useRef(1);
  const caughtRef = useRef(0);

  const generateTarget = () => Math.floor(Math.random() * config.maxNum) + 1;

  useEffect(() => {
    const t = generateTarget();
    setTarget(t);
    setTimeout(() => speakSentence(`Tangkap angka ${t}!`), 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gameOver) return;

    const animate = () => {
      // Move owl
      owlXRef.current += owlDirRef.current * 0.22;
      if (owlXRef.current > 80) owlDirRef.current = -1;
      if (owlXRef.current < 20) owlDirRef.current = 1;
      if (owlElRef.current) {
        owlElRef.current.style.left = `${owlXRef.current}%`;
        owlElRef.current.style.transform = `translateX(-50%) scaleX(${owlDirRef.current === -1 ? -1 : 1})`;
      }

      // Drop numbers
      dropCounterRef.current++;
      if (dropCounterRef.current >= 70) {
        dropCounterRef.current = 0;
        const isTarget = Math.random() < 0.3;
        const value = isTarget ? target : (() => {
          let v = Math.floor(Math.random() * config.maxNum) + 1;
          while (v === target) v = Math.floor(Math.random() * config.maxNum) + 1;
          return v;
        })();
        setNumbers((prev) => [...prev, {
          id: `n-${++nId}`, value, x: owlXRef.current,
          y: 0, speed: config.speed + Math.random() * 0.1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)], caught: false,
        }]);
      }

      // Move numbers down, remove off-screen
      setNumbers((prev) => prev.map((n) => n.caught ? n : { ...n, y: n.y + n.speed * 0.18 }).filter((n) => n.caught || n.y < 110));

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver, target]);

  const handleTap = (num: FallingNumber) => {
    if (gameOver || num.caught) return;
    if (num.value === target) {
      setNumbers((prev) => prev.filter((n) => n.id !== num.id));
      setScore((s) => s + 10);
      const newCaught = caughtRef.current + 1;
      caughtRef.current = newCaught;
      setCaughtCount(newCaught);
      setFeedback('correct');
      setTimeout(() => setFeedback(null), 300);

      if (newCaught >= config.goal) {
        setGameOver(true);
      } else if (newCaught % 3 === 0) {
        // Change target every 3 catches
        const newTarget = generateTarget();
        setTarget(newTarget);
        setTimeout(() => speakSentence(`Sekarang tangkap angka ${newTarget}!`), 300);
      }
    } else {
      setWrongCount((w) => w + 1);
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 500);
    }
  };

  useEffect(() => {
    if (!gameOver) return;
    cancelAnimationFrame(animRef.current);
    const accuracy = (caughtCount + wrongCount) > 0 ? caughtCount / (caughtCount + wrongCount) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;
    setTimeout(() => speakSentence(stars >= 2 ? 'Hebat sekali!' : 'Bagus!'), 500);
    setTimeout(() => onComplete(stars, score), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (gameOver) {
    const accuracy = (caughtCount + wrongCount) > 0 ? caughtCount / (caughtCount + wrongCount) : 1;
    const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : accuracy >= 0.4 ? 1 : 0;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="bg-white/95 rounded-3xl shadow-2xl border-4 border-red-300 p-8 text-center max-w-sm">
          <p className="text-5xl mb-3">⛏️</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-3">Level Selesai!</p>
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (<span key={s} className={`text-4xl ${s <= stars ? '' : 'opacity-20'}`}>⭐</span>))}
          </div>
          <p className="font-bold text-gray-600 text-lg">Skor: {score}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative">
      <div className="flex items-center justify-between px-4 py-2 z-20 relative">
        <button onClick={onBack} className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95">←</button>
        <div className="bg-white/95 rounded-2xl px-5 py-2 shadow-xl border-3 border-red-300 text-center">
          <p className="text-[10px] text-gray-500 font-bold">Tangkap angka</p>
          <p className="font-extrabold text-4xl text-red-600 leading-none">{target}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="bg-yellow-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-full shadow" style={{ boxShadow: '0 3px 0 #d97706' }}>⭐ {score}</div>
          <span className="text-[10px] font-bold text-gray-500">{caughtCount}/{config.goal}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 z-20 relative">
        <div className="w-full h-3 bg-white/50 rounded-full overflow-hidden border border-red-200">
          <div className="h-full rounded-full transition-all duration-300 bg-red-400" style={{ width: `${Math.min(100, (caughtCount / config.goal) * 100)}%` }} />
        </div>
      </div>

      {/* Owl */}
      <div ref={owlElRef} className="absolute z-30 pointer-events-none" style={{ left: '50%', top: '6%', transform: 'translateX(-50%)' }}>
        <span className="text-5xl sm:text-6xl">🤖</span>
      </div>

      {/* Falling numbers */}
      <div className="absolute inset-0 overflow-hidden z-10" style={{ top: '14%' }}>
        <AnimatePresence>
          {numbers.filter((n) => !n.caught).map((num) => (
            <motion.button
              key={num.id}
              onClick={() => handleTap(num)}
              className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center font-extrabold text-white shadow-xl active:scale-75"
              style={{ left: `${num.x}%`, top: `${num.y}%`, background: num.color, boxShadow: `0 5px 0 ${num.color}88`, fontSize: 26, transform: 'translateX(-50%)' }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {num.value}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {feedback === 'correct' && (
          <motion.div key="ok" initial={{ scale: 0 }} animate={{ scale: 1.5, opacity: 0 }} className="absolute top-1/3 left-1/2 -translate-x-1/2 z-30 pointer-events-none text-5xl" transition={{ duration: 0.5 }}>✨</motion.div>
        )}
        {feedback === 'wrong' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 bg-red-100 border-2 border-red-300 rounded-2xl px-5 py-2 shadow-xl pointer-events-none">
            <p className="font-extrabold text-red-600 text-sm">Bukan yang itu! 😅</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
