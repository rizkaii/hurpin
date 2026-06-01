// Istana Cerita — game logic
// Mekanisme: kalimat dengan kata kosong, anak pilih kata yang tepat

export interface SentenceQuestion {
  sentence: string;      // kalimat dengan ___ sebagai blank
  answer: string;        // kata yang benar
  options: string[];     // pilihan kata
  emoji: string;         // ilustrasi
}

export interface IstanaLevelConfig {
  goalCount: number;
  optionCount: number;
}

const SENTENCES: SentenceQuestion[] = [
  { sentence: 'Ibu membeli ___ di pasar', answer: 'BUAH', options: ['BUAH', 'BATU', 'BUKU', 'BOLA'], emoji: '🛒' },
  { sentence: 'Adik minum ___ setiap pagi', answer: 'SUSU', options: ['SUSU', 'SAPI', 'SATU', 'SAPU'], emoji: '🥛' },
  { sentence: 'Kucing suka makan ___', answer: 'IKAN', options: ['IKAN', 'APEL', 'ROTI', 'NASI'], emoji: '🐱' },
  { sentence: 'Ayah pergi ke kantor naik ___', answer: 'MOBIL', options: ['MOBIL', 'MEJA', 'MANGGA', 'MATA'], emoji: '🚗' },
  { sentence: 'Kakak membaca ___ cerita', answer: 'BUKU', options: ['BUKU', 'BOLA', 'BUAH', 'BATU'], emoji: '📖' },
  { sentence: 'Burung terbang di ___', answer: 'LANGIT', options: ['LANGIT', 'LAUT', 'LANTAI', 'LEMARI'], emoji: '🐦' },
  { sentence: 'Anak-anak bermain ___ di lapangan', answer: 'BOLA', options: ['BOLA', 'BUKU', 'BUAH', 'BONEKA'], emoji: '⚽' },
  { sentence: 'Ibu memasak di ___', answer: 'DAPUR', options: ['DAPUR', 'DANAU', 'DESA', 'DURI'], emoji: '👩‍🍳' },
  { sentence: 'Adik tidur di atas ___', answer: 'KASUR', options: ['KASUR', 'KURSI', 'KUDA', 'KAPAL'], emoji: '🛏️' },
  { sentence: 'Petani menanam ___ di sawah', answer: 'PADI', options: ['PADI', 'PISANG', 'PEPAYA', 'PAKU'], emoji: '🌾' },
  { sentence: 'Hujan turun dari ___', answer: 'AWAN', options: ['AWAN', 'ANGIN', 'APEL', 'AYAM'], emoji: '🌧️' },
  { sentence: 'Nenek memakai ___ untuk melihat', answer: 'KACAMATA', options: ['KACAMATA', 'KALUNG', 'KANCING', 'KARET'], emoji: '👓' },
  { sentence: 'Ikan hidup di dalam ___', answer: 'AIR', options: ['AIR', 'API', 'ANGIN', 'ASAP'], emoji: '🐟' },
  { sentence: 'Matahari terbit di sebelah ___', answer: 'TIMUR', options: ['TIMUR', 'TAMAN', 'TANAH', 'TIANG'], emoji: '🌅' },
  { sentence: 'Kelinci suka makan ___', answer: 'WORTEL', options: ['WORTEL', 'WAJAN', 'WAFER', 'WARNA'], emoji: '🐰' },
  { sentence: 'Kita melihat dengan ___', answer: 'MATA', options: ['MATA', 'MULUT', 'MEJA', 'MOBIL'], emoji: '👁️' },
  { sentence: 'Gajah punya ___ yang panjang', answer: 'BELALAI', options: ['BELALAI', 'BULU', 'BADAN', 'BUNGA'], emoji: '🐘' },
  { sentence: 'Adik memakai ___ saat hujan', answer: 'PAYUNG', options: ['PAYUNG', 'PIRING', 'PENSIL', 'PAGAR'], emoji: '☂️' },
  { sentence: 'Lebah membuat ___', answer: 'MADU', options: ['MADU', 'MEJA', 'MANGGA', 'MOBIL'], emoji: '🐝' },
  { sentence: 'Kita menulis dengan ___', answer: 'PENSIL', options: ['PENSIL', 'PIRING', 'PISANG', 'PAYUNG'], emoji: '✏️' },
];

let usedSentences: Set<number> = new Set();

const LEVEL_CONFIGS: Record<number, IstanaLevelConfig> = {
  33: { goalCount: 4, optionCount: 3 },
  34: { goalCount: 5, optionCount: 3 },
  35: { goalCount: 5, optionCount: 4 },
  36: { goalCount: 6, optionCount: 4 },
  37: { goalCount: 6, optionCount: 4 },
  38: { goalCount: 7, optionCount: 4 },
  39: { goalCount: 8, optionCount: 4 },
  40: { goalCount: 10, optionCount: 4 },
};

export function getIstanaLevelConfig(levelId: number): IstanaLevelConfig {
  return LEVEL_CONFIGS[levelId] ?? LEVEL_CONFIGS[33];
}

export function getRandomSentence(config: IstanaLevelConfig): SentenceQuestion {
  let pool = SENTENCES.filter((_, i) => !usedSentences.has(i));
  if (pool.length === 0) {
    usedSentences = new Set();
    pool = SENTENCES;
  }

  const idx = Math.floor(Math.random() * pool.length);
  const originalIdx = SENTENCES.indexOf(pool[idx]);
  usedSentences.add(originalIdx);

  const question = pool[idx];

  // Trim options to match config
  const options = question.options.slice(0, config.optionCount).sort(() => Math.random() - 0.5);
  // Ensure answer is in options
  if (!options.includes(question.answer)) {
    options[0] = question.answer;
    options.sort(() => Math.random() - 0.5);
  }

  return { ...question, options };
}

export function resetSentences(): void {
  usedSentences = new Set();
}
