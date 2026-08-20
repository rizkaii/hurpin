'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord, speakLetter, cancelSpeech, playSuccessSound } from '@/lib/sound';
import Image from 'next/image';
import { Tema } from '@/lib/temaData';
import WordImage from '@/components/WordImage';
import { recordGameResult, triggerSync, recordGameSessionOver } from '@/lib/sync';
import { loadTemaGameState, saveTemaGameState } from '@/lib/temaGameStorage';
import { getProgress, updateStars } from '@/lib/progress';

interface EjaKataProps {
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

interface LetterTile { id: string; letter: string; used: boolean; }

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
  start: (letter: string) => `Ketuk huruf "${letter}" sekarang! ✏️`,
  correct: ['Benar! Lanjut! ⭐', 'Bagus! Terus! 🌟', 'Keren! ⚡'],
  wordDone: (word: string) => `🎉 "${word}" — Hebat!`,
  wrong: (letter: string) => `Cari huruf "${letter}" ya! 💪`,
};

export default function EjaKata({ tema, onBack }: EjaKataProps) {
  const goalCount = 10; // Total kata yang harus dieja
  const gameKey = `tema-${tema.id}-membaca` as Parameters<typeof recordGameResult>[0];

  // Selalu mulai dari kata pertama — tidak restore dari localStorage
  const [itemIdx, setItemIdx] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [currentSlot, setCurrentSlot] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(0);    // kata berhasil dieja
  const [wrong, setWrong] = useState(0);  // huruf salah ketuk
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | 'word-done' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [owlMsg, setOwlMsg] = useState('');
  const [owlBounce, setOwlBounce] = useState(false);

  const scoreRef = useRef(0);
  const doneRef  = useRef(0);
  const wrongRef = useRef(0);

  const item = tema.items[itemIdx % tema.items.length];

  useEffect(() => {
    loadItem(tema.items[0]);
    setItemIdx(0);
    cancelSpeech();
    speakSentence('Susun huruf-huruf ini menjadi kata!');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function loadItem(i: typeof item) {
    const word = i.name; // sudah lowercase dari data
    setTiles(shuffle(word.split('').map((l, idx) => ({ id: `${l}-${idx}`, letter: l, used: false }))));
    setSlots(new Array(word.length).fill(null));
    setCurrentSlot(0);
    setFeedback(null);
    setOwlMsg(OWL_MESSAGES.start(word[0]));
    cancelSpeech();
    speakWord(i.name);
  }

  function triggerOwlBounce() {
    setOwlBounce(true);
    setTimeout(() => setOwlBounce(false), 700);
  }

  const handleTileTap = (tile: LetterTile) => {
    if (tile.used || feedback === 'word-done') return;
    const word = item.name; // sudah lowercase dari data
    cancelSpeech();
    speakLetter(tile.letter);

    if (tile.letter === word[currentSlot]) {
      const ns = [...slots];
      ns[currentSlot] = tile.letter;
      setSlots(ns);
      const nextSlot = currentSlot + 1;
      setCurrentSlot(nextSlot);
      setTiles((p) => p.map((t) => t.id === tile.id ? { ...t, used: true } : t));
      const nextScore = scoreRef.current + 5;
      scoreRef.current = nextScore;
      setScore(nextScore);
      triggerOwlBounce();

      if (nextSlot >= word.length) {
        setFeedback('word-done');
        const nextDone = doneRef.current + 1;
        doneRef.current = nextDone;
        setDone(nextDone);
        const finalScore = scoreRef.current + 15;
        scoreRef.current = finalScore;
        setScore(finalScore);
        playSuccessSound();

        recordGameResult(gameKey, true, finalScore, itemIdx + 1);
        triggerSync();
        setOwlMsg(OWL_MESSAGES.wordDone(item.name));
        cancelSpeech();
        setTimeout(() => {
          const next = itemIdx + 1;
          if (next >= goalCount) {
            setGameOver(true);
          } else {
            setItemIdx(next);
            loadItem(tema.items[next % tema.items.length]);
          }
        }, 2000);
      } else {
        setOwlMsg(pickRandom(OWL_MESSAGES.correct) + ' ' + OWL_MESSAGES.start(word[nextSlot]));
        setFeedback('correct');
        setTimeout(() => setFeedback(null), 400);
      }
    } else {
      const nextWrong = wrongRef.current + 1;
      wrongRef.current = nextWrong;
      setWrong(nextWrong);
      setFeedback('wrong');
      triggerOwlBounce();
      setOwlMsg(OWL_MESSAGES.wrong(word[currentSlot]));
      cancelSpeech();
      speakSentence(`Cari huruf ${word[currentSlot]}!`);

      recordGameResult(gameKey, false, scoreRef.current, itemIdx);

      setTimeout(() => setFeedback(null), 900);
    }
  };

  useEffect(() => {
    if (!gameOver) return;
    cancelSpeech();
    playSuccessSound();

    // Total "pertanyaan" untuk EjaKata = kata (done) + huruf salah dibagi estimasi per kata
    // Tapi lebih adil: done = kata berhasil, goalCount = total kata
    const earnedStars = calcStarsFromWinrate(doneRef.current, goalCount);
    const isWin       = earnedStars > 0;

    // Baca best stars sebelumnya, lalu clear histori
    const prevState     = loadTemaGameState(tema.id, 'membaca');
    const prevBestStars = prevState.score;
    saveTemaGameState(tema.id, 'membaca', { score: Math.max(earnedStars, prevBestStars), correct: 0, total: 0, progress: 0 });

    if (earnedStars > prevBestStars) {
      const prog = getProgress();
      updateStars(prog.stars + (earnedStars - prevBestStars));
    }

    recordGameSessionOver(gameKey, earnedStars, isWin);
    triggerSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (gameOver) {
    const displayStars = calcDisplay3Stars(done, goalCount);
    const earnedStars  = calcStarsFromWinrate(done, goalCount);
    const winratePct   = Math.round((done / goalCount) * 100);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 sm:gap-5 px-3 sm:px-4 pb-8 sm:pb-12 lg:pb-16 overflow-y-auto">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border-3 sm:border-4 border-green-300 p-4 sm:p-6 text-center max-w-[320px] sm:max-w-sm w-full">
          <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: 3, duration: 0.5 }}
            className="flex justify-center mb-2 sm:mb-3">
            <Image src="/assets/owl/owl_draw_teach.png" alt="owl" width={100} height={100} className="w-20 h-20 sm:w-24 sm:h-24 object-contain" priority />
          </motion.div>
          <p className="font-extrabold text-xl sm:text-2xl text-gray-800 mb-1">Selesai! 🎉</p>
          <div className="flex justify-center gap-2 sm:gap-3 my-2 sm:my-3">
            {[1, 2, 3].map((s) => (
              <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: s * 0.18, type: 'spring' }}
                className={`text-3xl sm:text-5xl ${s <= displayStars ? '' : 'opacity-20 grayscale'}`}>⭐</motion.span>
            ))}
          </div>
          <p className="text-base sm:text-lg font-extrabold text-gray-700 mb-0.5">
            {done} / {goalCount} kata · {winratePct}%
          </p>
          {earnedStars > 0 ? (
            <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}
              className="text-sm sm:text-base font-extrabold text-yellow-500 mb-3 sm:mb-4">
              +{earnedStars} ⭐ bintang didapat!
            </motion.p>
          ) : (
            <p className="text-xs sm:text-sm text-gray-400 mb-3 sm:mb-4">Winrate &lt;40% — coba lagi ya! 💪</p>
          )}
          <button onClick={onBack}
            className="w-full px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-white text-base sm:text-lg font-extrabold shadow-lg hover:scale-105 active:scale-95 transition-all"
            style={{ background: 'linear-gradient(135deg,#4ade80,#16a34a)', boxShadow: '0 5px 0 #14532d' }}>
            Main Lagi!
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* HUD */}
      <div className="flex-shrink-0 px-3 sm:px-4 pt-2 pb-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-xs font-extrabold text-white/80 bg-white/20 rounded-full px-2.5 sm:px-3 py-1">
            Kata {itemIdx + 1} / {goalCount}
          </span>
          <motion.div key={score} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
            className="bg-yellow-400 text-white font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-1 sm:py-1.5 rounded-full shadow"
            style={{ boxShadow: '0 3px 0 #d97706' }}>
            {itemIdx > 0 ? `${Math.round((done / itemIdx) * 100)}%` : '0%'}
          </motion.div>
        </div>
        <div className="w-full h-2.5 sm:h-3 bg-white/30 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"
            animate={{ width: `${((itemIdx + 1) / goalCount) * 100}%` }} transition={{ duration: 0.5 }} />
        </div>
        <p className="text-center text-[9px] sm:text-[10px] text-white/70 font-bold">
          {done} kata berhasil · {wrong} huruf salah
        </p>
      </div>

      {/* Content - responsive untuk portrait dan landscape */}
      <div className="flex-1 flex flex-col items-center justify-center gap-2 sm:gap-4 lg:gap-5 px-2 sm:px-4 pb-6 sm:pb-10 lg:pb-14 overflow-y-auto min-h-0">
        <div className="flex items-end gap-1.5 sm:gap-2 self-start">
          <motion.div animate={owlBounce ? { y: [-8, 0] } : {}} transition={{ type: 'spring', stiffness: 400 }}>
            <Image src={feedback === 'word-done' ? '/assets/owl/owl_draw_teach.png' : '/assets/owl/owl_looking.png'}
              alt="owl" width={56} height={56} className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 object-contain drop-shadow-md" priority />
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.div key={owlMsg} initial={{ opacity: 0, scale: 0.85, x: -8 }} animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="bg-white rounded-2xl rounded-bl-none px-2.5 sm:px-3 py-1.5 sm:py-2 shadow border-2 border-purple-100 max-w-[160px] sm:max-w-[200px]">
              <p className="text-[10px] sm:text-xs font-bold text-gray-700 leading-snug">{owlMsg}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.div key={item.name} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-1.5 sm:gap-2">
          <WordImage query={item.imageQuery} emoji={item.emoji} itemName={item.name} size="w-24 h-24 sm:w-28 sm:h-28 lg:w-36 lg:h-36 drop-shadow-xl" />
          <span className="text-xs sm:text-sm font-bold text-gray-700 px-3 py-1 bg-gray-100/80 rounded-full">
            {item.name}
          </span>
          <button onClick={() => { cancelSpeech(); speakWord(item.name); }}
            className="flex items-center gap-1.5 sm:gap-2 bg-green-50 border-2 border-green-200 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full active:scale-95 transition-all hover:bg-green-100">
            <span className="text-base sm:text-lg">🔊</span>
            <span className="font-extrabold text-green-700 text-xs sm:text-sm">Dengarkan</span>
          </button>
        </motion.div>

        <div className="flex gap-1.5 sm:gap-2 flex-wrap justify-center max-w-[280px] sm:max-w-xs">
          {slots.map((l, i) => (
            <motion.div key={i}
              className={`rounded-lg sm:rounded-xl flex items-center justify-center font-extrabold text-xl sm:text-2xl lg:text-3xl border-2 transition-all ${
                l ? 'bg-green-100 border-green-400 text-green-700'
                : i === currentSlot ? 'bg-white border-green-400 border-dashed animate-pulse'
                : 'bg-white/50 border-gray-300 border-dashed'}`}
              style={{ width: 42, height: 50, minWidth: 42 }}
              animate={feedback === 'wrong' && i === currentSlot ? { x: [-4, 4, -4, 4, 0] } : {}}>
              {l ?? ''}
            </motion.div>
          ))}
        </div>

        <div className="flex gap-1.5 sm:gap-2 lg:gap-3 flex-wrap justify-center max-w-[300px] sm:max-w-sm">
          {tiles.map((tile) => {
            if (tile.used) return <div key={tile.id} style={{ width: 42, height: 42 }} className="invisible" />;
            return (
              <motion.button key={tile.id} onClick={() => handleTileTap(tile)}
                className="rounded-lg sm:rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-extrabold text-xl sm:text-2xl lg:text-3xl shadow-lg active:scale-90"
                style={{ width: 42, height: 42, minWidth: 42, boxShadow: '0 3px 0 #065f46' }}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                {tile.letter}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'word-done' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="bg-green-500 rounded-full px-5 sm:px-8 py-2 sm:py-3 shadow-xl">
              <p className="font-extrabold text-white text-base sm:text-lg">🎉 {item.name}!</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}