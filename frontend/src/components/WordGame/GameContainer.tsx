'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { getRandomWord, shuffleLetters, WordItem } from '@/lib/words';
import { speakWord, speakLetter } from '@/lib/sound';
import { recordQuizAnswer } from '@/lib/progress';
import { triggerSync, recordGameResult } from '@/lib/sync';
import WordImage from './WordImage';
import DropZone from './DropZone';
import LetterTile from './LetterTile';

type GameState = 'idle' | 'error' | 'success';

const WORD_GAME_KEY = 'hurpin_word_game';

function loadGameScore(): number {
  if (typeof window === 'undefined') return 0;
  const stored = localStorage.getItem(WORD_GAME_KEY);
  if (!stored) return 0;
  try {
    return (JSON.parse(stored) as { score: number }).score ?? 0;
  } catch {
    return 0;
  }
}

function saveGameScore(score: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WORD_GAME_KEY, JSON.stringify({ score }));
}

export default function GameContainer() {
  const [currentWord, setCurrentWord] = useState<WordItem | null>(null);
  const [shuffled, setShuffled] = useState<string[]>([]);
  const [slots, setSlots] = useState<(string | null)[]>([]);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [slotCorrectness, setSlotCorrectness] = useState<(boolean | null)[]>([]);
  const [score, setScore] = useState(0);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [success, setSuccess] = useState(false);
  const [shakeIndices, setShakeIndices] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [gameState, setGameState] = useState<GameState>('idle');

  // Initialize / reset game
  const initGame = useCallback((excludeWord?: string) => {
    const w = getRandomWord(excludeWord);
    setCurrentWord(w);
    setShuffled(shuffleLetters(w.word));
    setSlots(new Array(w.word.length).fill(null));
    setUsedIndices(new Set());
    setSlotCorrectness(new Array(w.word.length).fill(null));
    setSuccess(false);
    setShakeIndices(new Set());
    setGameState('idle');
    setShowPopup(false);
  }, []);

  useEffect(() => {
    initGame();
    setScore(loadGameScore());
    setReady(true);
  }, [initGame]);

  // Handle drop on slot
  const handleDrop = (slotIndex: number) => {
    if (draggingIndex === null || !currentWord || slots[slotIndex] !== null) return;

    const letter = shuffled[draggingIndex];
    const correctLetter = currentWord.word[slotIndex];

    // Place letter in slot
    const newSlots = [...slots];
    newSlots[slotIndex] = letter;

    if (letter === correctLetter) {
      // Correct placement
      const newUsed = new Set(usedIndices);
      newUsed.add(draggingIndex);
      setUsedIndices(newUsed);
      setSlots(newSlots);

      const newCorrectness = [...slotCorrectness];
      newCorrectness[slotIndex] = true;
      setSlotCorrectness(newCorrectness);

      // Check if word is complete
      if (newSlots.every((s) => s !== null)) {
        setSuccess(true);
        setGameState('success');
        const newScore = score + 10;
        setScore(newScore);
        saveGameScore(newScore);
        setShowPopup(true);
        speakWord(currentWord.word);

        // Save progress to localStorage and sync to server
        recordQuizAnswer(true);
        recordGameResult('lengkapi', true, newScore);
        triggerSync();
      }
    } else {
      // Wrong placement — shake and reset
      setGameState('error');

      // Record wrong answer
      recordQuizAnswer(false);
      recordGameResult('lengkapi', false, score);

      const newCorrectness = [...slotCorrectness];
      newCorrectness[slotIndex] = false;
      setSlotCorrectness(newCorrectness);

      setShakeIndices(new Set([draggingIndex]));

      setTimeout(() => {
        setSlots((prev) => {
          const updated = [...prev];
          updated[slotIndex] = null;
          return updated;
        });
        setSlotCorrectness((prev) => {
          const updated = [...prev];
          updated[slotIndex] = null;
          return updated;
        });
        setShakeIndices(new Set());
        setGameState('idle');
      }, 2000);
    }

    setDraggingIndex(null);
  };

  // Handle tap on slot (for mobile — place selected letter)
  const handleSlotTap = (slotIndex: number) => {
    if (draggingIndex === null || slots[slotIndex] !== null) return;
    handleDrop(slotIndex);
  };

  // Handle drag start — cancel previous sound, play new one immediately
  const handleDragStart = (index: number) => {
    setDraggingIndex(index);
    // speakLetter already cancels previous speech internally
    speakLetter(shuffled[index]);
  };

  // Handle next word
  const handleNext = () => {
    initGame(currentWord?.word);
  };

  // Owl speech & image
  const owlSrc = gameState === 'success'
    ? '/assets/owl/owl_amazed.png'
    : gameState === 'error'
      ? '/assets/owl/owl_thinking.png'
      : '/assets/owl/owl_draw_teach.png';

  const owlMessage = gameState === 'success'
    ? '🎉 Hebat sekali!\nKamu pintar!'
    : gameState === 'error'
      ? '😅 Kamu salah\nmenarik huruf'
      : 'Yuk tarik hurufnya\nke kotak yang benar!';

  const bubbleColor = gameState === 'success'
    ? 'border-green-400 text-green-700'
    : gameState === 'error'
      ? 'border-red-400 text-red-600'
      : 'border-purple-200 text-gray-700';

  // Loading state
  if (!ready || !currentWord) {
    return (
      <div className="flex flex-col items-center gap-4 justify-center">
        <div className="w-16 h-16 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin" />
        <p className="font-extrabold text-gray-600">Memuat permainan...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-6 w-full">
      {/* LEFT: Owl — hidden on small screens */}
      <div className="hidden md:flex flex-col items-center gap-3 flex-shrink-0">
        <div
          className={`relative bg-white rounded-3xl border-2 px-5 py-3 shadow-2xl font-extrabold text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
          style={{ maxWidth: 180, fontFamily: '"Fredoka", sans-serif' }}
        >
          {owlMessage}
        </div>
        <Image
          src={owlSrc}
          alt="owl"
          width={320}
          height={320}
          className="object-contain drop-shadow-2xl transition-all duration-300 w-[180px] h-[180px] lg:w-[320px] lg:h-[320px]"
          style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
        />
      </div>

      {/* CENTER: Game */}
      <div className="flex flex-col items-center gap-4 sm:gap-5 max-w-lg">
        {/* Score */}
        <div className="flex items-center gap-2 bg-yellow-400 text-white font-extrabold text-sm sm:text-base px-5 py-2 rounded-full shadow-lg"
          style={{ boxShadow: '0 4px 0 #d97706' }}>
          ⭐ Skor: {score}
        </div>

        {/* Word Image */}
        <WordImage emoji={currentWord.emoji} hint={currentWord.hint} success={success} />

        {/* Drop Zones */}
        <div className="flex gap-2 sm:gap-3 justify-center flex-wrap">
          {slots.map((letter, i) => (
            <DropZone
              key={i}
              index={i}
              letter={letter}
              isCorrect={slotCorrectness[i]}
              onDrop={handleDrop}
              onTap={handleSlotTap}
            />
          ))}
        </div>

        {/* Success popup — center overlay, hilang kalau klik sembarang */}
        {showPopup && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
            onClick={() => setShowPopup(false)}
          >
            <div className="bg-white rounded-3xl shadow-2xl border-4 border-green-400 px-8 py-6 text-center animate-bounce-in">
              <p className="font-extrabold text-green-700 text-2xl sm:text-3xl">🎉 Benar! Hebat!</p>
              <p className="text-lg sm:text-xl text-green-600 font-bold mt-2">+10 poin</p>
              <p className="text-xs text-gray-400 mt-3">Ketuk di mana saja untuk menutup</p>
            </div>
          </div>
        )}

        {/* Mobile: owl message */}
        <div className="md:hidden">
          {gameState === 'error' && (
            <div className="bg-red-100 border-2 border-red-300 rounded-2xl px-4 py-2 text-center">
              <p className="font-extrabold text-red-600 text-sm">😅 Kamu salah menarik huruf</p>
            </div>
          )}
        </div>

        {/* Letter Tiles */}
        <div className="flex gap-2 sm:gap-3 justify-center flex-wrap">
          {shuffled.map((letter, i) => (
            <LetterTile
              key={`${letter}-${i}`}
              letter={letter}
              index={i}
              isUsed={usedIndices.has(i)}
              onDragStart={handleDragStart}
              onDragEnd={() => setDraggingIndex(null)}
              shake={shakeIndices.has(i)}
            />
          ))}
        </div>

        {/* Next button */}
        {success && (
          <button
            onClick={handleNext}
            className="mt-2 px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-extrabold text-base rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all"
            style={{ boxShadow: '0 5px 0 #7c3aed' }}
          >
            Kata Berikutnya →
          </button>
        )}

        {/* Instruction for mobile */}
        {!success && (
          <p className="text-xs text-gray-500 font-semibold text-center">
            {draggingIndex !== null
              ? '👆 Ketuk slot untuk menempatkan huruf'
              : '👇 Ketuk huruf lalu ketuk slot yang benar'}
          </p>
        )}
      </div>
    </div>
  );
}
