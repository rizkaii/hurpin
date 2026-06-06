// Data kata untuk game Merangkai Suku Kata

export interface WordEntry {
  word: string;
  syllables: string[]; // e.g. ['KU', 'DA']
  emoji: string;
  imageQuery: string;
}

export const LEVEL_1_WORDS: WordEntry[] = [
  { word: 'KUDA', syllables: ['KU', 'DA'], emoji: '🐴', imageQuery: 'kuda kartun' },
  { word: 'SAPI', syllables: ['SA', 'PI'], emoji: '🐄', imageQuery: 'sapi kartun' },
  { word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽', imageQuery: 'bola sepak' },
  { word: 'BUKU', syllables: ['BU', 'KU'], emoji: '📖', imageQuery: 'buku cerita anak' },
  { word: 'MEJA', syllables: ['ME', 'JA'], emoji: '🪑', imageQuery: 'meja kayu' },
  { word: 'TOPI', syllables: ['TO', 'PI'], emoji: '🧢', imageQuery: 'topi anak' },
  { word: 'KAKI', syllables: ['KA', 'KI'], emoji: '🦶', imageQuery: 'kaki anak' },
  { word: 'MATA', syllables: ['MA', 'TA'], emoji: '👁️', imageQuery: 'mata' },
  { word: 'SUSU', syllables: ['SU', 'SU'], emoji: '🥛', imageQuery: 'susu kotak' },
  { word: 'ROTI', syllables: ['RO', 'TI'], emoji: '🍞', imageQuery: 'roti tawar' },
  { word: 'IKAN', syllables: ['I', 'KAN'], emoji: '🐟', imageQuery: 'ikan kartun' },
  { word: 'GULA', syllables: ['GU', 'LA'], emoji: '🍬', imageQuery: 'gula pasir' },
];

export const LEVEL_2_WORDS: WordEntry[] = [
  { word: 'KELAPA', syllables: ['KE', 'LA', 'PA'], emoji: '🥥', imageQuery: 'kelapa buah' },
  { word: 'SEMUT', syllables: ['SE', 'MUT'], emoji: '🐜', imageQuery: 'semut kartun' },
  { word: 'BUNGA', syllables: ['BU', 'NGA'], emoji: '🌸', imageQuery: 'bunga mawar' },
  { word: 'KUCING', syllables: ['KU', 'CING'], emoji: '🐱', imageQuery: 'kucing lucu' },
  { word: 'RUMAH', syllables: ['RU', 'MAH'], emoji: '🏠', imageQuery: 'rumah kartun' },
  { word: 'POHON', syllables: ['PO', 'HON'], emoji: '🌳', imageQuery: 'pohon hijau' },
  { word: 'JERUK', syllables: ['JE', 'RUK'], emoji: '🍊', imageQuery: 'jeruk buah' },
  { word: 'PISANG', syllables: ['PI', 'SANG'], emoji: '🍌', imageQuery: 'pisang buah' },
  { word: 'GAJAH', syllables: ['GA', 'JAH'], emoji: '🐘', imageQuery: 'gajah kartun' },
  { word: 'BURUNG', syllables: ['BU', 'RUNG'], emoji: '🐦', imageQuery: 'burung kartun' },
];

export const LEVEL_3_WORDS: WordEntry[] = [
  { word: 'SEPEDA', syllables: ['SE', 'PE', 'DA'], emoji: '🚲', imageQuery: 'sepeda anak' },
  { word: 'BONEKA', syllables: ['BO', 'NE', 'KA'], emoji: '🧸', imageQuery: 'boneka beruang' },
  { word: 'SEMANGKA', syllables: ['SE', 'MANG', 'KA'], emoji: '🍉', imageQuery: 'semangka buah' },
  { word: 'BELIMBING', syllables: ['BE', 'LIM', 'BING'], emoji: '⭐', imageQuery: 'belimbing buah' },
  { word: 'KUPU', syllables: ['KU', 'PU'], emoji: '🦋', imageQuery: 'kupu kupu' },
  { word: 'HARIMAU', syllables: ['HA', 'RI', 'MAU'], emoji: '🐯', imageQuery: 'harimau kartun' },
];

export function getWordsForLevel(level: number): WordEntry[] {
  switch (level) {
    case 1: return LEVEL_1_WORDS;
    case 2: return LEVEL_2_WORDS;
    case 3: return LEVEL_3_WORDS;
    default: return LEVEL_1_WORDS;
  }
}

// Shuffle array
export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
