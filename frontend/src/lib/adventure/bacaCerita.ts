// Baca Cerita — cerita pendek + pertanyaan pilihan ganda

export interface CeritaData {
  title: string;
  text: string;
  emoji: string;
  questions: CeritaQuestion[];
}

export interface CeritaQuestion {
  question: string;
  options: string[];
  answer: string;
}

export const CERITA_LIST: CeritaData[] = [
  {
    title: 'Apel Merah',
    emoji: '🍎',
    text: 'Ibu pergi ke pasar. Ibu membeli apel merah. Apel itu manis sekali. Adik sangat suka apel.',
    questions: [
      { question: 'Ke mana Ibu pergi?', options: ['Sekolah', 'Pasar', 'Taman', 'Kantor'], answer: 'Pasar' },
      { question: 'Apel itu rasanya...', options: ['Pahit', 'Asam', 'Manis', 'Asin'], answer: 'Manis' },
      { question: 'Siapa yang suka apel?', options: ['Ayah', 'Kakak', 'Ibu', 'Adik'], answer: 'Adik' },
    ],
  },
  {
    title: 'Kucing Kecil',
    emoji: '🐱',
    text: 'Ada kucing kecil di rumah. Namanya Mimi. Mimi suka makan ikan. Mimi tidur di bawah meja.',
    questions: [
      { question: 'Siapa nama kucing itu?', options: ['Nana', 'Mimi', 'Bubi', 'Cici'], answer: 'Mimi' },
      { question: 'Apa makanan kesukaan Mimi?', options: ['Susu', 'Daging', 'Ikan', 'Roti'], answer: 'Ikan' },
      { question: 'Mimi tidur di mana?', options: ['Di atas kursi', 'Di bawah meja', 'Di kasur', 'Di taman'], answer: 'Di bawah meja' },
    ],
  },
  {
    title: 'Hujan Lebat',
    emoji: '🌧️',
    text: 'Hari ini hujan lebat. Langit menjadi gelap. Adik tidak bisa bermain di luar. Adik membaca buku di rumah.',
    questions: [
      { question: 'Bagaimana cuaca hari ini?', options: ['Cerah', 'Berawan', 'Hujan', 'Berangin'], answer: 'Hujan' },
      { question: 'Apa yang Adik lakukan?', options: ['Bermain di luar', 'Membaca buku', 'Tidur', 'Memasak'], answer: 'Membaca buku' },
      { question: 'Mengapa Adik tidak bermain di luar?', options: ['Sakit', 'Hujan lebat', 'Lelah', 'Takut'], answer: 'Hujan lebat' },
    ],
  },
  {
    title: 'Bola Kaki',
    emoji: '⚽',
    text: 'Rudi suka bermain bola. Setiap sore ia bermain di lapangan. Ia bermain bersama teman-temannya. Rudi senang sekali.',
    questions: [
      { question: 'Apa yang disukai Rudi?', options: ['Berlari', 'Bermain bola', 'Berenang', 'Menyanyi'], answer: 'Bermain bola' },
      { question: 'Kapan Rudi bermain bola?', options: ['Pagi', 'Siang', 'Sore', 'Malam'], answer: 'Sore' },
      { question: 'Di mana Rudi bermain?', options: ['Di rumah', 'Di sekolah', 'Di lapangan', 'Di taman'], answer: 'Di lapangan' },
    ],
  },
  {
    title: 'Pohon Mangga',
    emoji: '🥭',
    text: 'Di kebun ada pohon mangga. Buahnya banyak dan kuning. Kakak memanjat pohon mangga. Mangganya enak sekali.',
    questions: [
      { question: 'Di mana pohon mangga itu?', options: ['Di sekolah', 'Di kebun', 'Di pasar', 'Di rumah'], answer: 'Di kebun' },
      { question: 'Warna buah mangga itu...', options: ['Merah', 'Hijau', 'Kuning', 'Ungu'], answer: 'Kuning' },
      { question: 'Siapa yang memanjat pohon?', options: ['Adik', 'Ayah', 'Ibu', 'Kakak'], answer: 'Kakak' },
    ],
  },
];

let usedCerita: Set<number> = new Set();

export function getRandomCerita(): CeritaData {
  let pool = CERITA_LIST.filter((_, i) => !usedCerita.has(i));
  if (pool.length === 0) { usedCerita = new Set(); pool = CERITA_LIST; }
  const idx = Math.floor(Math.random() * pool.length);
  const originalIdx = CERITA_LIST.indexOf(pool[idx]);
  usedCerita.add(originalIdx);
  return pool[idx];
}

export function resetCerita() { usedCerita = new Set(); }
