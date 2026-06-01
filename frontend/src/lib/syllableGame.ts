// Kereta Suku Kata — game logic utilities
// Menggunakan word bank terpusat

import { ALL_WORDS } from './wordBank';

export interface WordData {
  word: string;
  syllables: string[];
  emoji: string;
  hint: string;
}

// Convert dari word bank
const wordList: WordData[] = ALL_WORDS.map((w) => ({
  word: w.word,
  syllables: w.syllables,
  emoji: w.emoji,
  hint: `Kata yang dimulai dengan ${w.letter}`,
}));

// Distraktor suku kata tambahan
const distractors = ['BA', 'LI', 'NU', 'RI', 'DA', 'TU', 'MA', 'SI', 'KE', 'PO', 'LU', 'NI', 'GO', 'HA', 'WA'];

export function getRandomWord(level: number, exclude?: string): WordData {
  let filtered: WordData[];
  if (level === 1) {
    filtered = wordList.filter((w) => w.syllables.length === 2 && w.word !== exclude);
  } else if (level === 2) {
    filtered = wordList.filter((w) => w.syllables.length <= 3 && w.word !== exclude);
  } else {
    filtered = wordList.filter((w) => w.word !== exclude);
  }
  if (filtered.length === 0) filtered = wordList;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function shuffleSyllables(syllables: string[], level: number): string[] {
  // Add distractors based on level
  const distractorCount = level === 1 ? 1 : level === 2 ? 2 : 3;
  const available = distractors.filter((d) => !syllables.includes(d));
  const selected: string[] = [];
  for (let i = 0; i < distractorCount && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    selected.push(available.splice(idx, 1)[0]);
  }

  const all = [...syllables, ...selected];
  // Fisher-Yates shuffle
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export function validateSyllableOrder(placed: (string | null)[], correct: string[]): boolean {
  if (placed.length !== correct.length) return false;
  return placed.every((s, i) => s === correct[i]);
}

export function calculateScore(streak: number): number {
  return 10 + (streak >= 3 ? 5 : 0);
}

export function getLevelFromScore(score: number): number {
  if (score >= 80) return 3;
  if (score >= 30) return 2;
  return 1;
}
