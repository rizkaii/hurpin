// Kereta Suku Kata — game logic utilities

export interface WordData {
  word: string;
  syllables: string[];
  emoji: string;
  hint: string;
}

const wordList: WordData[] = [
  { word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽', hint: 'Untuk bermain sepak' },
  { word: 'SAPI', syllables: ['SA', 'PI'], emoji: '🐄', hint: 'Hewan yang memberi susu' },
  { word: 'BUKU', syllables: ['BU', 'KU'], emoji: '📖', hint: 'Untuk membaca cerita' },
  { word: 'MEJA', syllables: ['ME', 'JA'], emoji: '🪑', hint: 'Tempat meletakkan barang' },
  { word: 'KAKI', syllables: ['KA', 'KI'], emoji: '🦶', hint: 'Untuk berjalan' },
  { word: 'TOPI', syllables: ['TO', 'PI'], emoji: '🧢', hint: 'Dipakai di kepala' },
  { word: 'SUSU', syllables: ['SU', 'SU'], emoji: '🥛', hint: 'Minuman putih' },
  { word: 'ROTI', syllables: ['RO', 'TI'], emoji: '🍞', hint: 'Makanan dari tepung' },
  { word: 'IKAN', syllables: ['I', 'KAN'], emoji: '🐟', hint: 'Hidup di air' },
  { word: 'GAJAH', syllables: ['GA', 'JAH'], emoji: '🐘', hint: 'Hewan besar berbelalai' },
  { word: 'KUCING', syllables: ['KU', 'CING'], emoji: '🐱', hint: 'Hewan yang suka ikan' },
  { word: 'PISANG', syllables: ['PI', 'SANG'], emoji: '🍌', hint: 'Buah kuning' },
  { word: 'KELAPA', syllables: ['KE', 'LA', 'PA'], emoji: '🥥', hint: 'Buah dengan air di dalam' },
  { word: 'SEPEDA', syllables: ['SE', 'PE', 'DA'], emoji: '🚲', hint: 'Kendaraan beroda dua' },
  { word: 'BONEKA', syllables: ['BO', 'NE', 'KA'], emoji: '🧸', hint: 'Mainan yang lucu' },
  { word: 'JERUK', syllables: ['JE', 'RUK'], emoji: '🍊', hint: 'Buah berwarna oranye' },
  { word: 'BURUNG', syllables: ['BU', 'RUNG'], emoji: '🐦', hint: 'Hewan yang bisa terbang' },
  { word: 'BUNGA', syllables: ['BU', 'NGA'], emoji: '🌸', hint: 'Tumbuhan yang indah' },
  { word: 'RUMAH', syllables: ['RU', 'MAH'], emoji: '🏠', hint: 'Tempat tinggal' },
  { word: 'MOBIL', syllables: ['MO', 'BIL'], emoji: '🚗', hint: 'Kendaraan beroda empat' },
];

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
