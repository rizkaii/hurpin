// Daftar kata bahasa Indonesia untuk game "Lengkapi Kata"
export interface WordItem {
  word: string;
  emoji: string;
  hint: string;
}

const wordList: WordItem[] = [
  { word: 'apel', emoji: '🍎', hint: 'Buah berwarna merah' },
  { word: 'bola', emoji: '⚽', hint: 'Untuk bermain sepak' },
  { word: 'kucing', emoji: '🐱', hint: 'Hewan peliharaan yang suka ikan' },
  { word: 'ikan', emoji: '🐟', hint: 'Hewan yang hidup di air' },
  { word: 'buku', emoji: '📖', hint: 'Untuk membaca cerita' },
  { word: 'meja', emoji: '🪑', hint: 'Tempat meletakkan barang' },
  { word: 'topi', emoji: '🧢', hint: 'Dipakai di kepala' },
  { word: 'kuda', emoji: '🐴', hint: 'Hewan yang bisa ditunggangi' },
  { word: 'roti', emoji: '🍞', hint: 'Makanan dari tepung' },
  { word: 'susu', emoji: '🥛', hint: 'Minuman berwarna putih' },
  { word: 'bunga', emoji: '🌸', hint: 'Tumbuhan yang indah' },
  { word: 'mata', emoji: '👁️', hint: 'Untuk melihat' },
  { word: 'kaki', emoji: '🦶', hint: 'Untuk berjalan' },
  { word: 'gajah', emoji: '🐘', hint: 'Hewan besar dengan belalai' },
  { word: 'pisang', emoji: '🍌', hint: 'Buah berwarna kuning' },
  { word: 'ayam', emoji: '🐔', hint: 'Hewan yang berkokok' },
  { word: 'rumah', emoji: '🏠', hint: 'Tempat tinggal' },
  { word: 'mobil', emoji: '🚗', hint: 'Kendaraan beroda empat' },
  { word: 'hujan', emoji: '🌧️', hint: 'Air turun dari langit' },
  { word: 'bulan', emoji: '🌙', hint: 'Terlihat di langit malam' },
];

// Ambil kata random dari daftar
export function getRandomWord(exclude?: string): WordItem {
  const filtered = exclude
    ? wordList.filter((w) => w.word !== exclude)
    : wordList;
  return filtered[Math.floor(Math.random() * filtered.length)];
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
