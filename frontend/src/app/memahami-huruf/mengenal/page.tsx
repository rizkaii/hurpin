'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getAllLetters } from '@/lib/letters';
import { Bee } from '@/components/Bee';

// ─── Shuffle helper ──────────────────────────────────────────────────────────
function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Audio manager ───────────────────────────────────────────────────────────
// Keeps a singleton <audio> element so we can cancel it before playing new audio.
let currentAudio: HTMLAudioElement | null = null;

function playAudio(src: string, volume = 0.7) {
  if (typeof window === 'undefined') return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  const audio = new Audio(src);
  audio.volume = volume;
  audio.play().catch(() => {});
  currentAudio = audio;
}

// ─── Speech synthesis – always cancels before speaking ───────────────────────
function speakInstruction(text: string) {
  if (typeof window === 'undefined') return;
  const synth = window.speechSynthesis;
  synth.cancel(); // stop any ongoing speech immediately
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = 0.8;   // Lebih lambat (0.8 vs 0.85) = lebih jelas untuk anak
  utterance.pitch = 1.0;  // Normal pitch (1.0 vs 1.1) = lebih natural
  utterance.volume = 1.0; // Full volume untuk kejelasan
  const voices = synth.getVoices();
  const idVoice = voices.find(v => v.lang.startsWith('id'));
  if (idVoice) utterance.voice = idVoice;
  synth.speak(utterance);
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function MengenalHurufPage() {
  const [letterSequence, setLetterSequence] = useState<string[]>([]);
  const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);
  const [grid, setGrid] = useState<string[]>([]);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // voices may load asynchronously; track readiness
  const voicesReady = useRef(false);

  const allLetters = useMemo(() => getAllLetters(), []);
  const currentLetter = letterSequence[currentSequenceIndex] || '';

  // ── Ensure voices are loaded ──────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const synth = window.speechSynthesis;
    if (synth.getVoices().length > 0) {
      voicesReady.current = true;
    } else {
      synth.addEventListener('voiceschanged', () => {
        voicesReady.current = true;
      });
    }
    return () => {
      synth.cancel();
      if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    };
  }, []);

  // ── Build initial sequence ────────────────────────────────────────────────
  useEffect(() => {
    const letters = shuffle(allLetters.map(l => l.letter));
    setLetterSequence(letters);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Speak instruction for current letter ─────────────────────────────────
  const sayInstruction = useCallback((letter: string) => {
    if (!letter) return;
    setTimeout(() => speakInstruction(`cari huruf ${letter}`), 400);
  }, []);

  // ── Build grid when sequence index changes ────────────────────────────────
  useEffect(() => {
    if (!currentLetter || letterSequence.length === 0) return;

    const target = currentLetter;
    const otherLetters = allLetters
      .filter(l => l.letter !== target)
      .map(l => l.letter);
    const randomOthers = shuffle(otherLetters).slice(0, 6);
    const gridLetters = [target, target, target, ...randomOthers];
    setGrid(shuffle(gridLetters));
    setFound(new Set());
    sayInstruction(target);
  }, [currentSequenceIndex, letterSequence.length, currentLetter, sayInstruction]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Letter click handler ──────────────────────────────────────────────────
  const handleLetterClick = (index: number) => {
    const letter = grid[index];
    if (found.has(index)) return;

    if (letter === currentLetter) {
      const newFound = new Set(found);
      newFound.add(index);
      setFound(newFound);

      if (newFound.size === 3) {
        // All 3 correct! Play success sound and show owl popup
        setScore(prev => prev + 1);
        setShowSuccess(true);

        // Cancel speech first, then play sound
        if (typeof window !== 'undefined') window.speechSynthesis.cancel();
        playAudio('/audio/success_sound.m4a', 0.7);

        setTimeout(() => {
          setShowSuccess(false);
          if (currentSequenceIndex + 1 >= letterSequence.length) {
            setIsComplete(true);
          } else {
            setCurrentSequenceIndex(prev => prev + 1);
          }
        }, 2800);
      }
      // No voice for individual correct taps – keep it clean
    }
    // No voice for wrong taps either – cleaner experience
  };

  // ── Restart ───────────────────────────────────────────────────────────────
  const handleRestart = () => {
    if (typeof window !== 'undefined') window.speechSynthesis.cancel();
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    const letters = shuffle(allLetters.map(l => l.letter));
    setLetterSequence(letters);
    setCurrentSequenceIndex(0);
    setScore(0);
    setIsComplete(false);
    setShowSuccess(false);
  };

  // ── Repeat instruction ────────────────────────────────────────────────────
  const handleRepeatVoice = () => {
    sayInstruction(currentLetter);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // COMPLETE SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (isComplete) {
    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 px-6">
          <div className="text-[6rem] drop-shadow-2xl animate-bounce">🎉</div>

          <Image
            src="/assets/owl/owl_amazed.png"
            alt="owl"
            width={200}
            height={200}
            className="object-contain drop-shadow-2xl"
            priority
          />

          <div
            className="bg-white/95 rounded-3xl border-4 border-yellow-300 px-8 py-6 shadow-2xl text-center"
            style={{ maxWidth: 420, fontFamily: '"Fredoka", sans-serif' }}
          >
            <h2 className="text-2xl font-extrabold text-purple-700 mb-2">hebat sekali! 🌟</h2>
            <p className="text-gray-700 font-bold text-base">kamu sudah mengenal semua huruf!</p>
            <p className="text-purple-600 font-extrabold text-3xl mt-3">skor: {score}/26</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleRestart}
              className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
              style={{
                background: 'linear-gradient(135deg,#f59e0b,#d97706)',
                boxShadow: '0 5px 0 #92400e',
                fontFamily: '"Fredoka", sans-serif',
              }}
            >
              🔄 main lagi
            </button>
            <Link
              href="/memahami-huruf"
              className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
                boxShadow: '0 5px 0 #4c1d95',
                fontFamily: '"Fredoka", sans-serif',
              }}
            >
              ← kembali
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MAIN GAME SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* Bees */}
      <Bee seed={0} size={52} />
      <Bee seed={1} size={52} />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
        <Link
          href="/memahami-huruf"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </Link>

        <div
          className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
          style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Fredoka", sans-serif' }}
        >
          mengenal huruf
        </div>

        <span className="text-xs sm:text-sm font-extrabold text-white bg-purple-600/70 px-2.5 py-0.5 rounded-full">
          {currentSequenceIndex + 1} / {letterSequence.length}
        </span>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 gap-4 sm:gap-8 pb-4 min-h-0">

        {/* Left: Owl + repeat button (desktop only) */}
        <div className="hidden lg:flex flex-col items-center gap-3 flex-shrink-0">
          {/* Repeat voice button – above owl */}
          <button
            onClick={handleRepeatVoice}
            title="Ulangi instruksi"
            className="flex items-center gap-2 px-4 py-2 rounded-2xl text-white font-bold text-sm shadow-lg transition-all active:scale-90 hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg,#06b6d4,#0891b2)',
              boxShadow: '0 4px 0 #0e7490',
              fontFamily: '"Fredoka", sans-serif',
            }}
          >
            🔊 ulangi
          </button>

          <Image
            src="/assets/owl/owl_looking.png"
            alt="owl"
            width={240}
            height={240}
            className="object-contain drop-shadow-xl"
            style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.2))' }}
            priority
          />
        </div>

        {/* Center: grid + score + mobile repeat button */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 w-full max-w-lg">

          {/* Mobile repeat button */}
          <button
            onClick={handleRepeatVoice}
            className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-2xl text-white font-bold text-sm shadow-lg transition-all active:scale-90 hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg,#06b6d4,#0891b2)',
              boxShadow: '0 4px 0 #0e7490',
              fontFamily: '"Fredoka", sans-serif',
            }}
          >
            🔊 ulangi
          </button>

          {/* Grid 3×3 */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full max-w-md mx-auto">
            {grid.map((letter, index) => (
              <button
                key={index}
                onClick={() => handleLetterClick(index)}
                disabled={found.has(index)}
                className={`
                  aspect-square rounded-2xl sm:rounded-3xl font-extrabold text-4xl sm:text-5xl lg:text-6xl
                  transition-all duration-200 shadow-lg
                  ${found.has(index)
                    ? 'bg-green-400 text-white scale-95 opacity-60 cursor-not-allowed'
                    : 'bg-white text-purple-700 hover:scale-105 active:scale-95 hover:shadow-xl border-4 border-purple-200'
                  }
                `}
                style={{ fontFamily: '"Fredoka", sans-serif' }}
              >
                {letter}
              </button>
            ))}
          </div>

          {/* Score */}
          <div className="bg-white/90 rounded-2xl px-5 py-2 shadow-lg border-2 border-yellow-200">
            <p className="text-gray-600 font-bold text-sm">
              skor: <span className="text-purple-700 text-xl font-extrabold">{score}</span>
            </p>
          </div>
        </div>
      </div>

      {/* ── Success popup overlay ─────────────────────────────────────────── */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div
            className="flex flex-col items-center gap-4 animate-[successPop_0.4s_ease-out]"
            style={{ animation: 'successPop 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}
          >
            {/* Owl image */}
            <Image
              src="/assets/owl/owl_amazed.png"
              alt="owl berhasil"
              width={180}
              height={180}
              className="object-contain drop-shadow-2xl"
              priority
            />

            {/* Card */}
            <div
              className="bg-white rounded-3xl border-4 border-yellow-300 px-10 py-5 shadow-2xl text-center"
              style={{ fontFamily: '"Fredoka", sans-serif' }}
            >
              <p className="text-3xl font-extrabold text-green-600">🎉 hebat!</p>
              <p className="text-lg font-bold text-gray-600 mt-1">
                semua huruf <span className="text-purple-700 text-2xl">{currentLetter}</span> ditemukan!
              </p>
            </div>

            {/* Stars */}
            <div className="flex gap-2 text-4xl">
              {['⭐', '⭐', '⭐'].map((s, i) => (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    animation: `starPop 0.3s ${0.15 + i * 0.12}s cubic-bezier(0.34,1.56,0.64,1) both`,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Keyframe styles ───────────────────────────────────────────────── */}
      <style>{`
        @keyframes successPop {
          from { transform: scale(0.6); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
        @keyframes starPop {
          from { transform: scale(0) rotate(-20deg); opacity: 0; }
          to   { transform: scale(1) rotate(0deg);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}
