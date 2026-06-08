'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord, cancelSpeech, playSuccessSound } from '@/lib/sound';
import Image from 'next/image';
import { Tema, TemaItem } from '@/lib/temaData';
import WordImage from '@/components/WordImage';
import { recordGameResult, triggerSync, recordGameSessionOver } from '@/lib/sync';
import { loadTemaGameState, saveTemaGameState } from '@/lib/temaGameStorage';
import { getProgress, updateStars } from '@/lib/progress';

interface CocokkanGambarProps {
  tema: Tema;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Bintang reward (0–10) dari winrate satu sesi. <40% = 0 (tidak menang). */
function calcStarsFromWinrate(correct: number, total: number): number {
  if (total === 0) return 0;
  const pct = (correct / total) * 100;
  if (pct >= 100) return 10;
  if (pct >= 95)  return 8;
  if (pct >= 90)  return 7;
  if (pct >= 80)  return 6;
  if (pct >= 70)  return 5;
  if (pct >= 60)  return 4;
  if (pct >= 50)  return 3;
  if (pct >= 45)  return 2;
  if (pct >= 40)  return 1;
  return 0;
}

function calcDisplay3Stars(c: number, t: number) {
  const acc = t > 0 ? c / t : 0;
  return acc >= 0.85 ? 3 : acc >= 0.65 ? 2 : acc >= 0.4 ? 1 : 0;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const OWL_MESSAGES = {
  start: 'Pasangkan gambar dengan namanya! 🔗',
  correct: ['Cocok! Benar! 🎉', 'Pas banget! ⭐', 'Kamu jagoan! 🌟', 'Hebat! 🦉'],
  wrong: ['Salah pasangan! 😅', 'Hmm, cari lagi! 💪', 'Belum tepat! 🌈'],
  roundDone: 'Ronde selesai! Terus semangat! 🚀',
};

export default function CocokkanGambar({ tema, onBack }: CocokkanGambarProps) {
  const totalRounds = 4;
  const gameKey = `tema-${tema.id}-memahami` as Parameters<typeof recordGameResult>[0];

  // Selalu mulai dari 0 — tidak restore dari localStorage
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const scoreRef   = useRef(0);
  const correctRef = useRef(0);
  const wrongRef   = useRef(0);

  const [images, setImages] = useState<TemaItem[]>([]);
  const [names, setNames] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selectedImage, setSelectedImage] = useState<TemaItem | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<string | null>(null);
  const [owlMsg, setOwlMsg] = useState(OWL_MESSAGES.start);
  const [owlBounce, setOwlBounce] = useState(false);
  const [lastMatchOk, setLastMatchOk] = useState<boolean | null>(null);

  useEffect(() => {
    loadRound(0);
    cancelSpeech();
    speakSentence('Cocokkan gambar dengan namanya!');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function triggerOwlBounce() {
    setOwlBounce(true);
    setTimeout(() => setOwlBounce(false), 700);
  }

  function loadRound(r: number) {
    const shuffled = shuffle(tema.items);
    const picked = shuffled.slice(0, Math.min(3, tema.items.length));
    setImages(shuffle(picked));
    setNames(shuffle(picked.map((i) => i.name)));
    setMatched(new Set());
    setSelectedImage(null);
    setSelectedName(null);
    setWrongPair(null);
    setLastMatchOk(null);
    setOwlMsg(OWL_MESSAGES.start);
  }

  const handleImageTap = (item: TemaItem) => {
    if (matched.has(item.name) || wrongPair) return;
    cancelSpeech();
    speakWord(item.name.toLowerCase());
    setSelectedImage(item);
    if (selectedName) checkMatch(item, selectedName);
  };

  const handleNameTap = (name: string) => {
    if (matched.has(name) || wrongPair) return;
    cancelSpeech();
    speakWord(name.toLowerCase());
    setSelectedName(name);
    if (selectedImage) checkMatch(selectedImage, name);
  };

  const checkMatch = (item: TemaItem, name: string) => {
    if (item.name === name) {
      const nextCorrect = correctRef.current + 1;
      correctRef.current = nextCorrect;
      setCorrect(nextCorrect);
      const nextScore = scoreRef.current + 15;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setLastMatchOk(true);
      playSuccessSound();
      setOwlMsg(pickRandom(OWL_MESSAGES.correct));
      triggerOwlBounce();

      recordGameResult(gameKey, true, nextScore, nextCorrect + wrongRef.current);
      triggerSync();

      const newMatched = new Set(matched);
      newMatched.add(name);
      setMatched(newMatched);
      setSelectedImage(null);
      setSelectedName(null);

      if (newMatched.size >= images.length) {
        const nextRound = round + 1;
        if (nextRound >= totalRounds) {
          setTimeout(() => setGameOver(true), 700);
        } else {
          setOwlMsg(OWL_MESSAGES.roundDone);
          cancelSpeech();
          setTimeout(() => {
            setRound(nextRound);
            loadRound(nextRound);
          }, 800);
        }
      }
    } else {
      const nextWrong = wrongRef.current + 1;
      wrongRef.current = nextWrong;
      setWrong(nextWrong);
      setLastMatchOk(false);
      setWrongPair(`${item.name}-${name}`);
      setOwlMsg(pickRandom(OWL_MESSAGES.wrong));
      triggerOwlBounce();
      cancelSpeech();
      speakSentence('Belum cocok!');

      recordGameResult(gameKey, false, scoreRef.current, correctRef.current + nextWrong);

      setTimeout(() => {
        setSelectedImage(null);
        setSelectedName(null);
        setWrongPair(null);
        setLastMatchOk(null);
        setOwlMsg(OWL_MESSAGES.start);
      }, 1200);
    }
  };

  useEffect(() => {
    if (!gameOver) return;
    cancelSpeech();
    playSuccessSound();

    const totalAnswered = correctRef.current + wrongRef.current;
    const earnedStars   = calcStarsFromWinrate(correctRef.current, totalAnswered);
    const isWin         = earnedStars > 0;

    // Baca best stars sebelumnya, lalu clear histori
    const prevState     = loadTemaGameState(tema.id, 'memahami');
    const prevBestStars = prevState.score;
    saveTemaGameState(tema.id, 'memahami', { score: Math.max(earnedStars, prevBestStars), correct: 0, total: 0, progress: 0 });

    if (earnedStars > prevBestStars) {
      const prog = getProgress();
      updateStars(prog.stars + (earnedStars - prevBestStars));
    }

    recordGameSessionOver(gameKey, earnedStars, isWin);
    triggerSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (gameOver) {
    const totalAnswered = correct + wrong;
    const displayStars  = calcDisplay3Stars(correct, totalAnswered);
    const earnedStars   = calcStarsFromWinrate(correct, totalAnswered);
    const winratePct    = totalAnswered > 0 ? Math.round((correct / totalAnswered) * 100) : 0;
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-5 px-4 pb-12 sm:pb-16">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="bg-white rounded-3xl shadow-2xl border-4 border-blue-300 p-6 text-center max-w-sm w-full"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ repeat: 3, duration: 0.5 }}
            className="flex justify-center mb-3"
          >
            <Image src="/assets/owl/owl_draw_teach.png" alt="owl" width={100} height={100} className="object-contain" priority />
          </motion.div>
          <p className="font-extrabold text-2xl text-gray-800 mb-1">Selesai! 🎉</p>
          <div className="flex justify-center gap-3 my-3">
            {[1, 2, 3].map((s) => (
              <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: s * 0.18, type: 'spring' }}
                className={`text-5xl ${s <= displayStars ? '' : 'opacity-20 grayscale'}`}>⭐</motion.span>
            ))}
          </div>
          <p className="text-lg font-extrabold text-gray-700 mb-0.5">
            {correct} / {totalAnswered} benar · {winratePct}%
          </p>
          {earnedStars > 0 ? (
            <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}
              className="text-base font-extrabold text-yellow-500 mb-4">
              +{earnedStars} ⭐ bintang didapat!
            </motion.p>
          ) : (
            <p className="text-sm text-gray-400 mb-4">Winrate &lt;40% — coba lagi ya! 💪</p>
          )}
          <button onClick={onBack}
            className="w-full px-8 py-4 rounded-2xl text-white text-lg font-extrabold shadow-lg hover:scale-105 active:scale-95 transition-all"
            style={{ background: 'linear-gradient(135deg,#60a5fa,#2563eb)', boxShadow: '0 5px 0 #1e3a8a' }}>
            Main Lagi!
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      {/* HUD */}
      <div className="flex-shrink-0 px-4 pt-2 pb-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-white/80 bg-white/20 rounded-full px-3 py-1">
            Ronde {round + 1} / {totalRounds}
          </span>
          <motion.div key={score} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
            className="bg-yellow-400 text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow"
            style={{ boxShadow: '0 3px 0 #d97706' }}>
            {(correct + wrong) > 0 ? `${Math.round((correct / (correct + wrong)) * 100)}%` : '0%'}
          </motion.div>
        </div>
        <div className="w-full h-3 bg-white/30 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full"
            animate={{ width: `${((round * images.length + matched.size) / (totalRounds * 3)) * 100}%` }}
            transition={{ duration: 0.5 }} />
        </div>
        <p className="text-center text-[10px] text-white/70 font-bold">
          {correct + wrong} dijawab · {correct} benar
        </p>
      </div>

      {/* Owl row */}
      <div className="flex items-end gap-2 px-4 pb-2 shrink-0">
        <motion.div animate={owlBounce ? { y: [-8, 0] } : {}} transition={{ type: 'spring', stiffness: 400 }}>
          <Image src={lastMatchOk === true ? '/assets/owl/owl_draw_teach.png' : '/assets/owl/owl_looking.png'}
            alt="owl" width={52} height={52} className="object-contain drop-shadow-md" priority />
        </motion.div>
        <AnimatePresence mode="wait">
          <motion.div key={owlMsg} initial={{ opacity: 0, scale: 0.8, x: -8 }} animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="bg-white rounded-2xl rounded-bl-none px-3 py-1.5 shadow border-2 border-purple-100 max-w-[200px]">
            <p className="text-xs font-bold text-gray-700 leading-snug">{owlMsg}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Game area */}
      <div className="flex-1 flex items-center justify-center gap-4 sm:gap-10 px-3 sm:px-6 pb-10 sm:pb-14 overflow-y-auto">
        <div className="flex flex-col gap-3 sm:gap-5">
          {images.map((item) => {
            const isMatched = matched.has(item.name);
            const isSelected = selectedImage?.name === item.name;
            const isWrong = wrongPair?.startsWith(item.name);
            return (
              <motion.button key={item.name} onClick={() => handleImageTap(item)} disabled={isMatched}
                className={`rounded-2xl overflow-hidden border-4 transition-all bg-white shadow-lg ${
                  isMatched ? 'border-green-400 opacity-50 scale-95'
                  : isWrong ? 'border-red-400'
                  : isSelected ? 'border-blue-500 shadow-xl'
                  : 'border-white/60 hover:border-white hover:scale-105'}`}
                style={{ boxShadow: isSelected ? '0 0 20px #60a5fa60' : undefined }}
                whileHover={!isMatched ? { scale: 1.05 } : {}} whileTap={!isMatched ? { scale: 0.95 } : {}}>
                <WordImage query={item.imageQuery} emoji={item.emoji} size="w-[68px] h-[68px] sm:w-24 sm:h-24" />
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-col items-center justify-around py-4 gap-4 sm:gap-8 shrink-0">
          {[0, 1, 2].map((i) => <span key={i} className="text-white/40 text-sm">→</span>)}
        </div>

        <div className="flex flex-col gap-3 sm:gap-5">
          {names.map((name) => {
            const isMatched = matched.has(name);
            const isSelected = selectedName === name;
            const isWrong = wrongPair?.endsWith(name);
            return (
              <motion.button key={name} onClick={() => handleNameTap(name)} disabled={isMatched}
                className="px-3 py-3 sm:px-5 sm:py-4 rounded-2xl font-extrabold text-white text-sm sm:text-base shadow-lg transition-all leading-tight"
                style={{
                  background: isMatched ? '#22c55e' : isWrong ? '#ef4444' : isSelected ? '#2563eb' : '#60a5fa',
                  boxShadow: isMatched ? '0 4px 0 #15803d' : isWrong ? '0 4px 0 #b91c1c' : isSelected ? '0 4px 0 #1d4ed8' : '0 4px 0 #2563eb',
                  minWidth: 72, maxWidth: 110, opacity: isMatched ? 0.5 : 1,
                }}
                whileHover={!isMatched ? { scale: 1.05, y: -2 } : {}} whileTap={!isMatched ? { scale: 0.95 } : {}}>
                {isMatched ? '✓ ' : ''}{name}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}