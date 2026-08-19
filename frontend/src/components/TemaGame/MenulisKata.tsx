'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakSentence, speakWord, cancelSpeech, playSuccessSound, speakLetter } from '@/lib/sound';
import Image from 'next/image';
import { Tema, TemaItem } from '@/lib/temaData';
import WordImage from '@/components/WordImage';
import { recordGameResult, triggerSync, recordGameSessionOver } from '@/lib/sync';
import { loadTemaGameState, saveTemaGameState } from '@/lib/temaGameStorage';
import { getProgress, updateStars } from '@/lib/progress';
import TracingCanvas, { TracingCanvasHandle } from '@/components/TracingCanvas';

interface MenulisKataProps {
  tema: Tema;
  onBack: () => void;
}

interface Question {
  item: TemaItem;
  word: string;
}

const OWL_MESSAGES = {
  start: 'Ayo tulis hurufnya! ✏️',
  correct: ['Hebat! Huruf yang bagus! 🎉', 'Wah, rapi sekali! ⭐', 'Pintar! 🌟'],
  wrong: ['Aduh salah! 😅', 'Coba ikuti garisnya lagi! 💪', 'Terlalu banyak coretan di luar! 🌈'],
  halfway: 'Sudah separuh jalan! 🚀',
  wordComplete: 'Keren! Kata berhasil ditulis! 🔥',
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateQuestion(tema: Tema, exclude?: string): Question {
  const pool = tema.items.filter((i) => i.name !== exclude);
  const item = pool[Math.floor(Math.random() * pool.length)];
  return { item, word: item.name }; // sudah lowercase dari data
}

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

function calcDisplay3Stars(correct: number, total: number): number {
  const acc = total > 0 ? correct / total : 0;
  return acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.4 ? 1 : 0;
}

// Simpan/restore state sesi yang sedang berjalan agar tidak hilang saat keluar
function sessionStorageKey(temaId: string) {
  return `hurpin_tema_${temaId}_menulis_session`;
}

interface SessionSnapshot {
  word: string;
  answered: number;
  correct: number;
  score: number;
}

function saveSession(temaId: string, snap: SessionSnapshot) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(sessionStorageKey(temaId), JSON.stringify(snap));
}

function loadSession(temaId: string): SessionSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(sessionStorageKey(temaId));
    if (!raw) return null;
    return JSON.parse(raw) as SessionSnapshot;
  } catch {
    return null;
  }
}

function clearSession(temaId: string) {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(sessionStorageKey(temaId));
}

export default function MenulisKata({ tema, onBack }: MenulisKataProps) {
  const goalCount = 10; // Jumlah kata yang harus ditulis untuk selesai
  const gameKey = `tema-${tema.id}-menulis` as import('@/lib/api').GameKey;

  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState(0);       // poin sesi ini
  const [answered, setAnswered] = useState(0); // kata sudah dijawab
  const [correct, setCorrect] = useState(0);   // kata dijawab tanpa error (perfect)

  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const [wordErrors, setWordErrors] = useState(0); // Menghitung kesalahan dalam satu kata

  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [owlMsg, setOwlMsg] = useState(OWL_MESSAGES.start);
  const [owlBounce, setOwlBounce] = useState(false);

  const canvasRef = useRef<TracingCanvasHandle>(null);
  const scoreRef    = useRef(0);
  const answeredRef = useRef(0);
  const correctRef  = useRef(0);

  useEffect(() => {
    // Coba restore sesi yang tersimpan
    const snap = loadSession(tema.id);
    if (snap && snap.answered > 0 && snap.answered < goalCount) {
      // Lanjutkan sesi sebelumnya
      const item = tema.items.find((i) => i.name === snap.word);
      const q: Question = item
        ? { item, word: snap.word }
        : generateQuestion(tema);
      setQuestion(q);
      setAnswered(snap.answered);
      answeredRef.current = snap.answered;
      setCorrect(snap.correct);
      correctRef.current = snap.correct;
      setScore(snap.score);
      scoreRef.current = snap.score;
      setCurrentLetterIdx(0);
      cancelSpeech();
      speakWord(q.word); // sudah lowercase
    } else {
      // Mulai sesi baru
      const q = generateQuestion(tema);
      setQuestion(q);
      cancelSpeech();
      speakSentence('Ayo tulis huruf demi huruf dari benda ini!');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Memastikan loncat otomatis kalau ada char yang bukan abjad/angka (misal spasi atau strip)
  useEffect(() => {
    if (!question || gameOver) return;
    const rawVal = question.word.charAt(currentLetterIdx);
    if (!rawVal.match(/[a-zA-Z0-9]/)) {
      if (currentLetterIdx < question.word.length - 1) {
        setCurrentLetterIdx(currentLetterIdx + 1);
      } else {
        handleWordComplete();
      }
    }
  }, [currentLetterIdx, question, gameOver]);

  function triggerOwlBounce() {
    setOwlBounce(true);
    setTimeout(() => setOwlBounce(false), 700);
  }

  const handleWordComplete = () => {
    const nextAnswered = answered + 1;
    setAnswered(nextAnswered);
    answeredRef.current = nextAnswered;

    // Anggap satu kata sempurna jika error < 3
    const isWordPerfect = wordErrors < 3;
    if (isWordPerfect) {
      const nextCorrect = correct + 1;
      setCorrect(nextCorrect);
      correctRef.current = nextCorrect;
      const nextScore = score + 15; // Point lebih besar untuk menulis
      setScore(nextScore);
      scoreRef.current = nextScore;
    }

    recordGameResult(gameKey, isWordPerfect, scoreRef.current, nextAnswered);
    triggerSync();

    playSuccessSound();
    setFeedback('correct');
    
    // Suarakan kata lengkap
    cancelSpeech();
    speakWord(question!.word); // sudah lowercase

    const msg =
        nextAnswered === Math.floor(goalCount / 2)
          ? OWL_MESSAGES.halfway
          : OWL_MESSAGES.wordComplete;
    setOwlMsg(msg);
    triggerOwlBounce();

    setTimeout(() => {
      if (nextAnswered >= goalCount) {
        clearSession(tema.id);
        setGameOver(true);
      } else {
        const nextQ = generateQuestion(tema, question!.word);
        // Simpan progress sesi sebelum pindah soal
        saveSession(tema.id, {
          word: nextQ.word,
          answered: nextAnswered,
          correct: correctRef.current,
          score: scoreRef.current,
        });
        setQuestion(nextQ);
        setCurrentLetterIdx(0);
        setWordErrors(0);
        setFeedback(null);
        setOwlMsg(OWL_MESSAGES.start);
        cancelSpeech();
        speakWord(nextQ.word); // sudah lowercase
      }
    }, 1500);
  };

  const handleLetterComplete = () => {
    playSuccessSound();
    const currentLetter = question!.word.charAt(currentLetterIdx);
    speakLetter(currentLetter);

    if (currentLetterIdx >= question!.word.length - 1) {
      handleWordComplete();
    } else {
      setFeedback('correct');
      setOwlMsg(pickRandom(OWL_MESSAGES.correct));
      triggerOwlBounce();
      
      setTimeout(() => {
        setFeedback(null);
        setCurrentLetterIdx(currentLetterIdx + 1);
        canvasRef.current?.clear();
      }, 700);
    }
  };

  const handleLetterError = (msg: string) => {
    setFeedback('wrong');
    setWordErrors(e => e + 1);
    setOwlMsg(msg);
    triggerOwlBounce();
    cancelSpeech();
    speakSentence('Coba ikuti garisnya lagi!');

    setTimeout(() => {
      setFeedback(null);
      canvasRef.current?.clear();
    }, 1500);
  };

  useEffect(() => {
    if (!gameOver) return;
    cancelSpeech();
    playSuccessSound();

    const finalCorrect  = correctRef.current;
    const finalAnswered = answeredRef.current;
    const earnedStars   = calcStarsFromWinrate(finalCorrect, finalAnswered);
    const isWin         = earnedStars > 0;

    const prevState     = loadTemaGameState(tema.id, 'menulis');
    const prevBestStars = prevState.score;

    saveTemaGameState(tema.id, 'menulis', { score: Math.max(earnedStars, prevBestStars), correct: 0, total: 0, progress: 0 });

    if (earnedStars > prevBestStars) {
      const prog = getProgress();
      updateStars(prog.stars + (earnedStars - prevBestStars));
    }

    recordGameSessionOver(gameKey, earnedStars, isWin);
    triggerSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  if (!question) return null;

  // ── Game over ──
  if (gameOver) {
    const displayStars = calcDisplay3Stars(correct, answered);
    const earnedStars  = calcStarsFromWinrate(correct, answered);
    const winratePct   = answered > 0 ? Math.round((correct / answered) * 100) : 0;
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
            <Image src="/assets/owl/owl_draw_teach.png" alt="owl" width={100} height={100} className="object-contain drop-shadow-md" priority />
          </motion.div>
          <p className="font-extrabold text-2xl text-gray-800 mb-1">Selesai Menulis! 🎉</p>
          <div className="flex justify-center gap-3 my-3">
            {[1, 2, 3].map((s) => (
              <motion.span key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: s * 0.18, type: 'spring' }} className={`text-5xl ${s <= displayStars ? '' : 'opacity-20 grayscale'}`}>⭐</motion.span>
            ))}
          </div>
          <p className="text-lg font-extrabold text-gray-700 mb-0.5">{correct} / {answered} kata benar · {winratePct}%</p>
          {earnedStars > 0 ? (
            <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }} className="text-base font-extrabold text-yellow-500 mb-4">+{earnedStars} ⭐ bintang didapat!</motion.p>
          ) : (
            <p className="text-sm text-gray-400 mb-4">Akurasi &lt;40% — banyak latihan lagi ya! 💪</p>
          )}
          <button onClick={onBack} className="px-8 py-4 rounded-2xl text-white font-extrabold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all w-full" style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}>
            Main Lagi!
          </button>
        </motion.div>
      </div>
    );
  }

  // ── Playing ──
  const currentLetterRaw = question.word.charAt(currentLetterIdx);
  // We only trace alphabetical/numeric letters
  const skipDraw = !currentLetterRaw.match(/[a-zA-Z0-9]/);

  return (
    <div className="w-full h-full flex flex-col">
      {/* HUD */}
      <div className="flex-shrink-0 px-4 pt-2 pb-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-white/90 rounded-full px-3 py-1.5 shadow-md border border-yellow-100">
            <Image src={tema.icon} alt={tema.title} width={22} height={22} className="object-contain" priority />
            <span className="font-bold text-xs text-gray-700">{tema.title} (Menulis)</span>
          </div>
          <motion.div
            key={score}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="bg-yellow-400 text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow flex-shrink-0"
            style={{ boxShadow: '0 3px 0 #d97706' }}
          >
            {answered > 0 ? `${Math.round((correct / answered) * 100)}%` : '0%'}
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
          {answered} / {goalCount} kata
        </p>
      </div>

      {/* Game area */}
      <div className="flex-1 w-full overflow-y-auto overflow-x-hidden pb-2 sm:pb-4">
        <div className="h-full flex flex-col lg:flex-row items-center justify-center px-2 sm:px-4 pt-1 sm:pt-2 gap-2 sm:gap-4 lg:gap-10 mx-auto max-w-6xl">
          
          {/* TOP/LEFT: Word and Image context */}
          <div className="flex flex-col items-center gap-2 sm:gap-4 shrink-0 w-full lg:w-1/3">
            <div className="flex items-end gap-1 sm:gap-2">
              <motion.div animate={owlBounce ? { y: [-10, 0] } : {}} transition={{ type: 'spring', stiffness: 400 }}>
                <Image 
                  src={feedback === 'wrong' ? '/assets/owl/owl_looking.png' : '/assets/owl/owl_draw_teach.png'} 
                  alt="owl" 
                  width={64} 
                  height={64} 
                  className="w-12 h-12 sm:w-16 sm:h-16 object-contain drop-shadow-md" 
                  priority 
                />
              </motion.div>
              <AnimatePresence mode="wait">
                <motion.div 
                  key={owlMsg} 
                  initial={{ opacity: 0, scale: 0.8, x: -10 }} 
                  animate={{ opacity: 1, scale: 1, x: 0 }} 
                  exit={{ opacity: 0, scale: 0.8 }} 
                  className="bg-white rounded-2xl rounded-bl-none px-2 sm:px-3 py-1.5 sm:py-2 shadow-lg border-2 border-purple-100 max-w-[140px] sm:max-w-[160px]"
                >
                  <p className="text-[10px] sm:text-xs font-bold text-gray-700 leading-snug">{owlMsg}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-2xl p-3 sm:p-4 lg:p-5 flex flex-col items-center gap-2 sm:gap-3 w-full max-w-[200px] sm:max-w-[240px] lg:max-w-[280px] relative overflow-hidden">
              <WordImage 
                query={question.item.imageQuery} 
                emoji={question.item.emoji} 
                itemName={question.item.name} 
                size="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 drop-shadow-lg" 
              />
              <div className="flex gap-1 sm:gap-1.5 flex-wrap justify-center p-1.5 sm:p-2 bg-gray-50 rounded-xl w-full border-2 border-gray-100">
                {question.word.split('').map((char, index) => {
                  const isCurrent = index === currentLetterIdx;
                  const isDone = index < currentLetterIdx;
                  const isSpace = !char.match(/[a-zA-Z0-9]/);
                  
                  if (isSpace) return <span key={index} className="w-1 sm:w-2">{char}</span>;

                  return (
                    <div 
                      key={index} 
                      className={`w-5 h-7 sm:w-7 sm:h-9 lg:w-8 lg:h-10 rounded-lg flex items-center justify-center font-extrabold text-base sm:text-xl lg:text-2xl transition-all border-b-4
                        ${isCurrent ? 'bg-yellow-100 border-yellow-400 text-yellow-700 scale-110 shadow-sm' 
                          : isDone ? 'bg-green-100 border-green-400 text-green-700' 
                          : 'bg-white border-gray-200 text-gray-300'}`}
                    >
                      {isCurrent ? '_' : char}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* BOTTOM/RIGHT: Tracing Canvas */}
          <div className="flex flex-col items-center w-full max-w-[340px] sm:max-w-md lg:max-w-lg lg:w-2/3">
            <div className="w-full bg-white rounded-2xl sm:rounded-3xl shadow-xl border-4 border-yellow-200 overflow-hidden relative" style={{aspectRatio: '540/400'}}>
              {skipDraw ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-spin w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full" />
                </div>
              ) : (
                <TracingCanvas
                  ref={canvasRef}
                  letter={currentLetterRaw} // sudah lowercase
                  letterCase="lower"
                  onComplete={handleLetterComplete}
                  onError={handleLetterError}
                />
              )}
              
              {/* Overlay Feedback */}
              <AnimatePresence>
                {feedback === 'correct' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    exit={{ opacity: 0, scale: 1.5 }} 
                    className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-sm pointer-events-none"
                  >
                    <span className="text-6xl sm:text-8xl drop-shadow-xl">🌟</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex gap-2 sm:gap-3 w-full mt-2 sm:mt-4">
              <button
                onClick={() => canvasRef.current?.clear()}
                disabled={!!feedback || skipDraw}
                className="flex-1 py-2 sm:py-3 bg-gray-100 text-gray-600 rounded-xl sm:rounded-2xl font-extrabold text-sm sm:text-base hover:bg-gray-200 transition-all border-b-4 border-gray-300 disabled:opacity-50"
              >
                Hapus
              </button>
              <button
                onClick={() => canvasRef.current?.check()}
                disabled={!!feedback || skipDraw}
                className="flex-2 w-[60%] py-2 sm:py-3 bg-yellow-400 text-white rounded-xl sm:rounded-2xl font-extrabold text-sm sm:text-base hover:bg-yellow-500 transition-all border-b-4 border-yellow-600 shadow-md flex items-center justify-center gap-1 sm:gap-2 disabled:opacity-50"
              >
                <span className="hidden sm:inline">Cek Tulisan</span>
                <span className="sm:hidden">Cek</span> ✍️
              </button>
            </div>
          </div>
        </div>
      </div>
  </div>
  );
}
