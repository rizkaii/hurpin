// Daftar kata bahasa Indonesia untuk game "Lengkapi Kata"
// Menggunakan word bank terpusat

import { ALL_WORDS, WordEntry } from './wordBank';

export interface WordItem {
  word: string;
  emoji: string;
  hint: string;
  imageQuery: string;
}

// Convert WordEntry ke WordItem format
const wordList: WordItem[] = ALL_WORDS.map((w) => ({
  word: w.word.toLowerCase(),
  emoji: w.emoji,
  hint: `Kata yang dimulai dengan ${w.letter}`,
  imageQuery: w.imageQuery,
}));

// Ambil kata random dari daftar — tanpa mengulang
export function getRandomWord(exclude?: string): WordItem {
  const filtered = wordList.filter((w) => w.word !== exclude);
  // Shuffle untuk variasi
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  return shuffled[0] ?? wordList[0];
}

// Acak huruf dari sebuah kata
export function shuffleLetters(word: string): string[] {
  const letters = word.split('');
  // Fisher-Yates shuffle
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  // Pastikan tidak sama dengan kata asli
  if (letters.join('') === word && letters.length > 1) {
    [letters[0], letters[1]] = [letters[1], letters[0]];
  }
  return letters;
}
