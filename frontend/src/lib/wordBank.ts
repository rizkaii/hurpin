// Word Bank — database kata untuk semua game
// Setiap kata punya huruf awal, kata, suku kata, dan emoji fallback
// Gambar diambil dari URL external secara dinamis

export interface WordEntry {
  letter: string;       // huruf awal (A-Z)
  word: string;         // kata lengkap
  syllables: string[];  // pemecahan suku kata
  emoji: string;        // fallback jika gambar tidak load
  imageQuery: string;   // query untuk cari gambar
}

// Database kata A-Z
export const WORD_BANK: WordEntry[] = [
  { letter: 'A', word: 'APEL', syllables: ['A', 'PEL'], emoji: '🍎', imageQuery: 'apel merah buah' },
  { letter: 'B', word: 'BUKU', syllables: ['BU', 'KU'], emoji: '📖', imageQuery: 'buku cerita anak' },
  { letter: 'C', word: 'CABE', syllables: ['CA', 'BE'], emoji: '🌶️', imageQuery: 'cabe merah' },
  { letter: 'D', word: 'DURIAN', syllables: ['DU', 'RI', 'AN'], emoji: '🍈', imageQuery: 'durian buah' },
  { letter: 'E', word: 'ELANG', syllables: ['E', 'LANG'], emoji: '🦅', imageQuery: 'elang burung' },
  { letter: 'F', word: 'FLAMINGO', syllables: ['FLA', 'MI', 'NGO'], emoji: '🦩', imageQuery: 'flamingo pink' },
  { letter: 'G', word: 'GAJAH', syllables: ['GA', 'JAH'], emoji: '🐘', imageQuery: 'gajah kartun' },
  { letter: 'H', word: 'HARIMAU', syllables: ['HA', 'RI', 'MAU'], emoji: '🐯', imageQuery: 'harimau kartun' },
  { letter: 'I', word: 'IKAN', syllables: ['I', 'KAN'], emoji: '🐟', imageQuery: 'ikan kartun' },
  { letter: 'J', word: 'JERUK', syllables: ['JE', 'RUK'], emoji: '🍊', imageQuery: 'jeruk buah' },
  { letter: 'K', word: 'KUCING', syllables: ['KU', 'CING'], emoji: '🐱', imageQuery: 'kucing lucu kartun' },
  { letter: 'L', word: 'LEMBU', syllables: ['LEM', 'BU'], emoji: '🐄', imageQuery: 'lembu sapi kartun' },
  { letter: 'M', word: 'MANGGA', syllables: ['MANG', 'GA'], emoji: '🥭', imageQuery: 'mangga buah' },
  { letter: 'N', word: 'NANAS', syllables: ['NA', 'NAS'], emoji: '🍍', imageQuery: 'nanas buah' },
  { letter: 'O', word: 'OBAT', syllables: ['O', 'BAT'], emoji: '💊', imageQuery: 'obat tablet' },
  { letter: 'P', word: 'PISANG', syllables: ['PI', 'SANG'], emoji: '🍌', imageQuery: 'pisang buah' },
  { letter: 'Q', word: 'QALBU', syllables: ['QAL', 'BU'], emoji: '❤️', imageQuery: 'hati love' },
  { letter: 'R', word: 'RAMBUTAN', syllables: ['RAM', 'BU', 'TAN'], emoji: '🍈', imageQuery: 'rambutan buah' },
  { letter: 'S', word: 'SEMANGKA', syllables: ['SE', 'MANG', 'KA'], emoji: '🍉', imageQuery: 'semangka buah' },
  { letter: 'T', word: 'TOMAT', syllables: ['TO', 'MAT'], emoji: '🍅', imageQuery: 'tomat merah' },
  { letter: 'U', word: 'ULAR', syllables: ['U', 'LAR'], emoji: '🐍', imageQuery: 'ular kartun' },
  { letter: 'V', word: 'VANILI', syllables: ['VA', 'NI', 'LI'], emoji: '🌿', imageQuery: 'vanili tanaman' },
  { letter: 'W', word: 'WORTEL', syllables: ['WOR', 'TEL'], emoji: '🥕', imageQuery: 'wortel sayur' },
  { letter: 'X', word: 'XENON', syllables: ['XE', 'NON'], emoji: '💡', imageQuery: 'lampu xenon' },
  { letter: 'Y', word: 'YOGURT', syllables: ['YO', 'GURT'], emoji: '🥛', imageQuery: 'yogurt minuman' },
  { letter: 'Z', word: 'ZEBRA', syllables: ['ZE', 'BRA'], emoji: '🦓', imageQuery: 'zebra kartun' },
];

// Kata tambahan untuk variasi game (2 suku kata sederhana)
export const EXTRA_WORDS: WordEntry[] = [
  { letter: 'B', word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽', imageQuery: 'bola sepak' },
  { letter: 'S', word: 'SAPI', syllables: ['SA', 'PI'], emoji: '🐄', imageQuery: 'sapi kartun' },
  { letter: 'K', word: 'KUDA', syllables: ['KU', 'DA'], emoji: '🐴', imageQuery: 'kuda kartun' },
  { letter: 'R', word: 'ROTI', syllables: ['RO', 'TI'], emoji: '🍞', imageQuery: 'roti tawar' },
  { letter: 'T', word: 'TOPI', syllables: ['TO', 'PI'], emoji: '🧢', imageQuery: 'topi anak' },
  { letter: 'S', word: 'SUSU', syllables: ['SU', 'SU'], emoji: '🥛', imageQuery: 'susu kotak' },
  { letter: 'M', word: 'MEJA', syllables: ['ME', 'JA'], emoji: '🪑', imageQuery: 'meja kayu' },
  { letter: 'B', word: 'BUNGA', syllables: ['BU', 'NGA'], emoji: '🌸', imageQuery: 'bunga mawar' },
  { letter: 'R', word: 'RUMAH', syllables: ['RU', 'MAH'], emoji: '🏠', imageQuery: 'rumah kartun' },
  { letter: 'M', word: 'MOBIL', syllables: ['MO', 'BIL'], emoji: '🚗', imageQuery: 'mobil kartun' },
  { letter: 'K', word: 'KAKI', syllables: ['KA', 'KI'], emoji: '🦶', imageQuery: 'kaki manusia' },
  { letter: 'B', word: 'BURUNG', syllables: ['BU', 'RUNG'], emoji: '🐦', imageQuery: 'burung kartun' },
  { letter: 'K', word: 'KELAPA', syllables: ['KE', 'LA', 'PA'], emoji: '🥥', imageQuery: 'kelapa buah' },
  { letter: 'S', word: 'SATELIT', syllables: ['SA', 'TE', 'LIT'], emoji: '�️', imageQuery: 'satelit luar angkasa' },
  { letter: 'B', word: 'BONEKA', syllables: ['BO', 'NE', 'KA'], emoji: '🧸', imageQuery: 'boneka beruang' },
  { letter: 'P', word: 'PAYUNG', syllables: ['PA', 'YUNG'], emoji: '☂️', imageQuery: 'payung warna' },
  { letter: 'K', word: 'KAMBING', syllables: ['KAM', 'BING'], emoji: '🐐', imageQuery: 'kambing kartun' },
  { letter: 'A', word: 'AYAM', syllables: ['A', 'YAM'], emoji: '🐔', imageQuery: 'ayam kartun' },
  { letter: 'H', word: 'HUJAN', syllables: ['HU', 'JAN'], emoji: '🌧️', imageQuery: 'hujan awan' },
  { letter: 'B', word: 'BULAN', syllables: ['BU', 'LAN'], emoji: '🌙', imageQuery: 'bulan sabit' },
];

// Gabungan semua kata
export const ALL_WORDS: WordEntry[] = [...WORD_BANK, ...EXTRA_WORDS];

// ── Helper Functions ─────────────────────────────────────────────────────────

// Track kata yang sudah dipakai agar tidak mengulang
let usedWords: Set<string> = new Set();

/** Reset tracker (panggil saat mulai game baru) */
export function resetUsedWords(): void {
  usedWords = new Set();
}

/** Ambil kata random tanpa mengulang sampai semua terpakai */
export function getRandomWordEntry(exclude?: string): WordEntry {
  let pool = ALL_WORDS.filter((w) => !usedWords.has(w.word) && w.word !== exclude);

  // Jika semua sudah terpakai, reset
  if (pool.length === 0) {
    usedWords = new Set();
    pool = ALL_WORDS.filter((w) => w.word !== exclude);
  }

  const entry = pool[Math.floor(Math.random() * pool.length)];
  usedWords.add(entry.word);
  return entry;
}

/** Ambil kata berdasarkan huruf awal */
export function getWordByLetter(letter: string): WordEntry {
  const matches = ALL_WORDS.filter((w) => w.letter === letter.toUpperCase());
  return matches[Math.floor(Math.random() * matches.length)] ?? ALL_WORDS[0];
}

/** Ambil beberapa kata random tanpa duplikat */
export function getRandomWords(count: number, exclude?: string): WordEntry[] {
  let pool = ALL_WORDS.filter((w) => !usedWords.has(w.word) && w.word !== exclude);
  if (pool.length < count) {
    usedWords = new Set();
    pool = ALL_WORDS.filter((w) => w.word !== exclude);
  }

  const result: WordEntry[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const entry = pool.splice(idx, 1)[0];
    usedWords.add(entry.word);
    result.push(entry);
  }
  return result;
}

/** Ambil kata dengan jumlah suku kata tertentu, tanpa mengulang */
export function getWordsBySyllableCount(count: number, limit?: number): WordEntry[] {
  let matches = ALL_WORDS.filter((w) => w.syllables.length === count && !usedWords.has(w.word));
  if (matches.length === 0) {
    usedWords = new Set();
    matches = ALL_WORDS.filter((w) => w.syllables.length === count);
  }
  const shuffled = [...matches].sort(() => Math.random() - 0.5);
  const result = shuffled.slice(0, limit ?? matches.length);
  result.forEach((w) => usedWords.add(w.word));
  return result;
}

/** Ambil kata random berdasarkan jumlah suku kata, tanpa mengulang */
export function getRandomWordBySyllables(syllableCount: number, exclude?: string): WordEntry {
  let pool = ALL_WORDS.filter((w) => w.syllables.length === syllableCount && !usedWords.has(w.word) && w.word !== exclude);
  if (pool.length === 0) {
    usedWords = new Set();
    pool = ALL_WORDS.filter((w) => w.syllables.length === syllableCount && w.word !== exclude);
  }
  const entry = pool[Math.floor(Math.random() * pool.length)] ?? ALL_WORDS[0];
  usedWords.add(entry.word);
  return entry;
}

/**
 * Generate URL gambar dari query.
 * Menggunakan Lorem Picsum dengan seed untuk konsistensi,
 * atau Wikimedia Commons thumbnail search.
 */
export function getImageUrl(query: string): string {
  // Gunakan picsum.photos dengan seed dari query — gambar random tapi konsisten per kata
  const seed = query.replace(/\s+/g, '-').toLowerCase();
  return `https://loremflickr.com/200/200/${encodeURIComponent(query)}`;
}
