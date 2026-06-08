'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakLetter, speakSentence, cancelSpeech } from '@/lib/sound';
import { WordEntry, getWordsForLevel, shuffleArray } from '@/lib/adventure/merangkaiData';
import LetterCard from './LetterCard';
import SyllableCard from './SyllableCard';
import WordCard from './WordCard';
import RewardModal from './RewardModal';
import ProgressBar from './ProgressBar';

/**
 * FLOW untuk setiap kata:
 *
 * Misal KUDA = ['KU', 'DA']
 *
 * Phase 1: letters-0  → tampilkan huruf K, U  → tap K dulu, lalu U
 * Phase 2: formed-0   → muncul KU dengan glow → tap KU untuk lanjut
 * Phase 3: letters-1  → tampilkan huruf D, A  → tap D dulu, lalu A
 * Phase 4: formed-1   → muncul DA dengan glow → tap DA untuk lanjut
 * Phase 5: combine    → tampilkan [KU] [DA] → tap urut KU lalu DA
 * Phase 6: reveal     → tampilkan gambar + kata KUDA → tap untuk lanjut
 */

type Phase =
  | { type: 'letters'; sylIdx: number; tappedCount: number }
  | { type: 'formed'; sylIdx: number }
  | { type: 'combine'; tappedCount: number }
  | { type: 'reveal' };

const LETTER_COLORS = ['#7c3aed', '#0891b2', '#d97706', '#dc2626', '#16a34a', '#ec4899'];
const SYLLABLE_COLORS = ['#0891b2', '#16a34a', '#d97706', '#ec4899'];

interface Props {
  level?: number;
  wordsPerRound?: number;
  onComplete?: (stars: number) => void;
  onBack?: () => void;
}

export default function ReadingGame({ level = 1, wordsPerRound = 5, onComplete, onBack }: Props) {
  const [words] = useState<WordEntry[]>(() => shuffleArray(getWordsForLevel(level)).slice(0, wordsPerRound));
  const [wordIdx, setWordIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>({ type: 'letters', sylIdx: 0, tappedCount: 0 });
  const [stars, setStars] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [showReward, setShowReward] = useState(false);
  const [busy, setBusy] = useState(false);

  const word = words[wordIdx];

  // Speak instruction on phase entry — no delay, cancel previous
  useEffect(() => {
    if (!word) return;
    cancelSpeech();

    if (phase.type === 'letters') {
      const syl = word.syllables[phase.sylIdx];
      speakSentence(`Tap huruf ${syl}!`);
    } else if (phase.type === 'formed') {
      speakSentence(word.syllables[phase.sylIdx]);
    } else if (phase.type === 'combine') {
      speakSentence(`Susun kata ${word.word.toLowerCase()}!`);
    } else if (phase.type === 'reveal') {
      speakSentence(word.word.toLowerCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.type, (phase as { sylIdx?: number }).sylIdx]);

  // ── Phase: letters ────────────────────────────────────────────────────────
  const handleLetterTap = (letterIdx: number) => {
    if (busy || phase.type !== 'letters') return;
    const { sylIdx, tappedCount } = phase;
    const syl = word.syllables[sylIdx];
    const letters = syl.split('');

    // Must tap in order (index must match tappedCount)
    if (letterIdx !== tappedCount) {
      setWrongCount((c) => c + 1);
      cancelSpeech();
      speakSentence(`Tap huruf ${currentLetters[tappedCount]} dulu!`);
      return;
    }

    cancelSpeech();
    speakLetter(letters[letterIdx]);

    const newCount = tappedCount + 1;

    if (newCount >= letters.length) {
      // All letters tapped → go to formed
      setBusy(true);
      setTimeout(() => {
        setPhase({ type: 'formed', sylIdx });
        setBusy(false);
      }, 500);
    } else {
      setPhase({ type: 'letters', sylIdx, tappedCount: newCount });
    }
  };

  // ── Phase: formed ─────────────────────────────────────────────────────────
  const handleFormedTap = () => {
    if (busy || phase.type !== 'formed') return;
    const { sylIdx } = phase;
    const nextSylIdx = sylIdx + 1;

    setBusy(true);
    cancelSpeech();
    speakSentence(word.syllables[sylIdx]);

    if (nextSylIdx < word.syllables.length) {
      // More syllables → go to next letters phase
      setTimeout(() => {
        setPhase({ type: 'letters', sylIdx: nextSylIdx, tappedCount: 0 });
        setBusy(false);
      }, 500);
    } else {
      // All syllables formed → combine phase
      setTimeout(() => {
        setPhase({ type: 'combine', tappedCount: 0 });
        setBusy(false);
      }, 500);
    }
  };

  // ── Phase: combine ────────────────────────────────────────────────────────
  const handleCombineTap = (sylIdx: number) => {
    if (busy || phase.type !== 'combine') return;
    const { tappedCount } = phase;

    // Must tap syllables in order
    if (sylIdx !== tappedCount) {
      setWrongCount((c) => c + 1);
      cancelSpeech();
      speakSentence(`Mulai dari ${word.syllables[0]}!`);
      return;
    }

    cancelSpeech();
    speakSentence(word.syllables[sylIdx]);

    const newCount = tappedCount + 1;

    if (newCount >= word.syllables.length) {
      // All syllables tapped → reveal
      setBusy(true);
      setTimeout(() => {
        setPhase({ type: 'reveal' });
        cancelSpeech();
        speakSentence(word.word.toLowerCase());
        setBusy(false);
      }, 600);
    } else {
      setPhase({ type: 'combine', tappedCount: newCount });
    }
  };

  // ── Phase: reveal — next word ─────────────────────────────────────────────
  const handleRevealTap = () => {
    if (busy) return;
    const earned = wrongCount === 0;
    if (earned) setStars((s) => s + 1);

    const nextIdx = wordIdx + 1;
    setBusy(true);

    if (nextIdx >= words.length) {
      setTimeout(() => { setShowReward(true); setBusy(false); }, 400);
    } else {
      setTimeout(() => {
        setWordIdx(nextIdx);
        setPhase({ type: 'letters', sylIdx: 0, tappedCount: 0 });
        setWrongCount(0);
        setBusy(false);
      }, 400);
    }
  };

  if (!word) return null;

  // Current syllable in letters phase
  const currentSylIdx = (phase as { sylIdx?: number }).sylIdx ?? 0;
  const currentSyl = word.syllables[currentSylIdx] ?? '';
  const currentLetters = currentSyl.split('');

  return (
    <div className="w-full h-full flex flex-col select-none">
      {/* HUD */}
      <div className="flex-shrink-0 px-4 pt-3 pb-2 z-20 relative flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          {onBack && (
            <button onClick={onBack}
              className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md active:scale-95 flex-shrink-0">
              ←
            </button>
          )}

          {/* Current word target */}
          <div className="flex-1 flex justify-center">
            <div className="bg-white/90 rounded-2xl px-4 py-1.5 shadow-md border-2 border-yellow-200 flex items-center gap-2">
              <span className="text-xl">{word.emoji}</span>
              <div className="flex items-center gap-1">
                {word.syllables.map((syl, i) => {
                  const isDone =
                    phase.type === 'reveal' ||
                    phase.type === 'combine' ||
                    (phase.type === 'formed' && i <= (phase as { sylIdx: number }).sylIdx) ||
                    (phase.type === 'letters' && i < (phase as { sylIdx: number }).sylIdx);
                  return (
                    <span key={i} className={`font-extrabold text-sm transition-all ${isDone ? 'text-green-600' : 'text-gray-400'}`}>
                      {isDone ? syl : '?'}
                      {i < word.syllables.length - 1 && <span className="text-gray-300 mx-0.5">+</span>}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-10 flex-shrink-0" />
        </div>
        <ProgressBar current={wordIdx} total={words.length} stars={stars} />
      </div>

      {/* Game area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-4 overflow-hidden">
        <AnimatePresence mode="wait">

          {/* ── PHASE: Letters ── */}
          {phase.type === 'letters' && (
            <motion.div key={`letters-${currentSylIdx}`}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-5 sm:gap-7 w-full max-w-sm">

              {/* Instruction card */}
              <div className="bg-white/90 rounded-2xl px-5 py-3 shadow-lg border-2 border-purple-100 text-center w-full">
                <p className="font-bold text-gray-500 text-xs sm:text-sm">Suku kata ke-{currentSylIdx + 1}</p>
                <p className="font-extrabold text-purple-600 text-3xl sm:text-4xl mt-0.5">{currentSyl}</p>
                <p className="font-bold text-gray-600 text-xs sm:text-sm mt-1">
                  Tap huruf dari kiri: <span className="text-purple-500">{currentLetters[phase.tappedCount]}</span>
                </p>
              </div>

              {/* Letter cards */}
              <div className="flex gap-4 sm:gap-6">
                {currentLetters.map((letter, i) => (
                  <LetterCard
                    key={`${letter}-${i}`}
                    letter={letter}
                    onPress={() => handleLetterTap(i)}
                    pressed={i < phase.tappedCount}
                    color={LETTER_COLORS[i % LETTER_COLORS.length]}
                    shadow={LETTER_COLORS[(i + 1) % LETTER_COLORS.length]}
                    size="lg"
                  />
                ))}
              </div>

              {/* Already-formed syllables indicator */}
              {currentSylIdx > 0 && (
                <div className="flex items-center gap-2">
                  {word.syllables.slice(0, currentSylIdx).map((s, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-green-100 border-2 border-green-300 font-extrabold text-green-700 text-lg">
                      {s}
                    </span>
                  ))}
                  <span className="text-white/60 font-bold">+</span>
                  <span className="px-3 py-1.5 rounded-xl bg-white/40 border-2 border-dashed border-white/60 font-extrabold text-white/60 text-lg">?</span>
                </div>
              )}

              {/* Syllable progress dots */}
              <div className="flex gap-2">
                {word.syllables.map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full transition-all ${
                    i < currentSylIdx ? 'bg-green-400 scale-110' :
                    i === currentSylIdx ? 'bg-purple-400 scale-125 ring-2 ring-white/60' :
                    'bg-white/30'
                  }`} />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── PHASE: Syllable Formed ── */}
          {phase.type === 'formed' && (
            <motion.div key={`formed-${(phase as { sylIdx: number }).sylIdx}`}
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 250, damping: 18 }}
              className="flex flex-col items-center gap-5 sm:gap-7 cursor-pointer w-full max-w-sm"
              onClick={handleFormedTap}>

              <p className="font-extrabold text-white/90 text-sm sm:text-base text-center">
                ✨ Huruf-huruf bergabung menjadi...
              </p>

              {/* Formed syllable — glowing */}
              <motion.div
                animate={{ scale: [1, 1.06, 1], boxShadow: ['0 8px 0 #0e749088', '0 8px 30px #06b6d480', '0 8px 0 #0e749088'] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="px-10 py-7 rounded-3xl font-extrabold text-white select-none relative overflow-visible"
                style={{
                  background: `linear-gradient(135deg, ${SYLLABLE_COLORS[(phase as { sylIdx: number }).sylIdx % SYLLABLE_COLORS.length]}, ${SYLLABLE_COLORS[((phase as { sylIdx: number }).sylIdx + 1) % SYLLABLE_COLORS.length]})`,
                  fontSize: 'clamp(40px, 12vw, 64px)',
                }}
              >
                {/* Sparkle decorations */}
                {['✨', '⭐', '💫', '✨'].map((s, i) => (
                  <motion.span key={i} className="absolute pointer-events-none text-xl"
                    style={{ top: i % 2 === 0 ? -20 : -12, left: i < 2 ? `${i * 40}%` : 'auto', right: i >= 2 ? `${(i - 2) * 40}%` : 'auto' }}
                    animate={{ y: [0, -10, 0], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.25 }}>
                    {s}
                  </motion.span>
                ))}
                {word.syllables[(phase as { sylIdx: number }).sylIdx]}
              </motion.div>

              {/* Formed syllables so far */}
              {(phase as { sylIdx: number }).sylIdx > 0 && (
                <div className="flex items-center gap-2">
                  {word.syllables.slice(0, (phase as { sylIdx: number }).sylIdx).map((s, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-green-100 border-2 border-green-300 font-extrabold text-green-700 text-lg">{s}</span>
                  ))}
                  <span className="text-white/60 font-bold">+</span>
                  <span className="px-3 py-1.5 rounded-xl bg-cyan-100 border-2 border-cyan-400 font-extrabold text-cyan-700 text-lg">
                    {word.syllables[(phase as { sylIdx: number }).sylIdx]}
                  </span>
                </div>
              )}

              <motion.p className="text-white/60 text-xs font-bold" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
                Tap untuk lanjut →
              </motion.p>
            </motion.div>
          )}

          {/* ── PHASE: Combine ── */}
          {phase.type === 'combine' && (
            <motion.div key="combine"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-5 sm:gap-8 w-full max-w-sm">

              <div className="bg-white/90 rounded-2xl px-5 py-3 shadow-lg border-2 border-cyan-100 text-center w-full">
                <p className="font-extrabold text-gray-700 text-sm sm:text-base">
                  Sekarang susun jadi kata!
                </p>
                <p className="font-bold text-gray-500 text-xs mt-0.5">Tap suku kata dari kiri ke kanan</p>
              </div>

              {/* Building display */}
              <div className="flex items-center gap-2 min-h-[52px]">
                {word.syllables.map((syl, i) => {
                  const isTapped = i < (phase as { tappedCount: number }).tappedCount;
                  return (
                    <motion.div key={i}
                      initial={false}
                      animate={isTapped ? { scale: [1.15, 1], opacity: 1 } : { opacity: 0.3 }}
                      transition={{ duration: 0.3 }}
                      className={`px-3 py-1.5 rounded-xl font-extrabold text-xl border-2 transition-all ${
                        isTapped ? 'bg-green-100 border-green-400 text-green-700' : 'bg-white/20 border-white/30 text-white/40'
                      }`}>
                      {isTapped ? syl : '?'}
                    </motion.div>
                  );
                })}
                {(phase as { tappedCount: number }).tappedCount < word.syllables.length && (
                  <span className="text-white/50 text-sm font-bold ml-1">← tap ini</span>
                )}
              </div>

              {/* Syllable cards */}
              <div className="flex gap-3 sm:gap-4 flex-wrap justify-center">
                {word.syllables.map((syl, i) => {
                  const isTapped = i < (phase as { tappedCount: number }).tappedCount;
                  const isNext = i === (phase as { tappedCount: number }).tappedCount;
                  return (
                    <SyllableCard
                      key={`${syl}-${i}`}
                      syllable={syl}
                      onPress={() => handleCombineTap(i)}
                      pressed={isTapped}
                      glow={isNext}
                      color={SYLLABLE_COLORS[i % SYLLABLE_COLORS.length]}
                      shadow={SYLLABLE_COLORS[(i + 1) % SYLLABLE_COLORS.length]}
                      size="lg"
                      disabled={isTapped}
                    />
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ── PHASE: Word Reveal ── */}
          {phase.type === 'reveal' && (
            <motion.div key="reveal"
              initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4 cursor-pointer w-full max-w-sm"
              onClick={handleRevealTap}>
              <WordCard
                word={word.word}
                emoji={word.emoji}
                imageQuery={word.imageQuery}
                syllables={word.syllables}
              />
              <motion.p className="text-white/70 text-xs font-bold"
                animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
                Tap untuk kata berikutnya →
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reward modal */}
      <RewardModal
        show={showReward}
        stars={stars}
        totalWords={words.length}
        onNext={() => {
          setShowReward(false);
          setWordIdx(0);
          setPhase({ type: 'letters', sylIdx: 0, tappedCount: 0 });
          setStars(0);
          setWrongCount(0);
        }}
        onFinish={() => { setShowReward(false); onComplete?.(stars); }}
        isLast={true}
      />
    </div>
  );
}
