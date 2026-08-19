// Data tema untuk halaman permainan

export interface TemaItem {
  name: string;
  emoji: string;
  imageQuery: string;
  category: string; // Jenis benda, contoh: "Buah", "Sayur", "Tanaman Hias"
}

export interface Tema {
  id: string;
  title: string;
  icon: string;
  color: string;
  shadow: string;
  border: string;
  items: TemaItem[];
}

export interface GameMode {
  id: string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  shadow: string;
}

export const GAME_MODES: GameMode[] = [
  {
    id: 'mengenali',
    title: 'Mengenali Huruf',
    desc: 'Tebak huruf awalan dari gambar',
    icon: '/assets/icon/mengenali_huruf.png',
    color: '#f472b6',
    shadow: '#be185d',
  },
  {
    id: 'membaca',
    title: 'Membaca Huruf',
    desc: 'Susun huruf menjadi kata yang benar',
    icon: '/assets/icon/membaca_huruf.png',
    color: '#4ade80',
    shadow: '#16a34a',
  },
  {
    id: 'memahami',
    title: 'Memahami Huruf',
    desc: 'Pasangkan gambar dengan tulisannya',
    icon: '/assets/icon/memahami_huruf.png',
    color: '#60a5fa',
    shadow: '#2563eb',
  },
  {
    id: 'menulis',
    title: 'Menulis Kata',
    desc: 'Tulis huruf pembentuk kata pada gambar',
    icon: '/assets/icon/menulis_kata.png',
    color: '#f59e0b',
    shadow: '#b45309',
  },
];

export const TEMA_LIST: Tema[] = [
  {
    id: 'buah',
    title: 'Buah-buahan',
    icon: '/assets/icon/buah_buahan.png',
    color: 'from-red-400 to-rose-500',
    shadow: '#be185d',
    border: 'border-red-200',
    items: [
      { name: 'apel', emoji: '🍎', imageQuery: 'apel merah buah', category: 'buah' },
      { name: 'pisang', emoji: '🍌', imageQuery: 'pisang kuning buah', category: 'buah' },
      { name: 'semangka', emoji: '🍉', imageQuery: 'semangka buah', category: 'buah' },
      { name: 'jeruk', emoji: '🍊', imageQuery: 'jeruk oranye buah', category: 'buah' },
      { name: 'leci', emoji: '🫐', imageQuery: 'leci buah merah', category: 'buah' },
      { name: 'anggur', emoji: '🍇', imageQuery: 'anggur buah ungu', category: 'buah' },
      { name: 'mangga', emoji: '🥭', imageQuery: 'mangga buah kuning', category: 'buah' },
      { name: 'strawberi', emoji: '🍓', imageQuery: 'strawberi buah merah', category: 'buah' },
      { name: 'nanas', emoji: '🍍', imageQuery: 'nanas buah kuning', category: 'buah' },
      { name: 'melon', emoji: '🍈', imageQuery: 'melon buah hijau', category: 'buah' },
    ],
  },
  {
    id: 'tanaman-hias',
    title: 'Tanaman Hias',
    icon: '/assets/icon/tanaman_hias.png',
    color: 'from-pink-400 to-fuchsia-500',
    shadow: '#a21caf',
    border: 'border-pink-200',
    items: [
      { name: 'mawar', emoji: '🌹', imageQuery: 'bunga mawar merah', category: 'bunga' },
      { name: 'dahlia', emoji: '🌺', imageQuery: 'bunga dahlia', category: 'bunga' },
      { name: 'anggrek', emoji: '🪷', imageQuery: 'bunga anggrek', category: 'bunga' },
      { name: 'melati', emoji: '🌼', imageQuery: 'bunga melati putih', category: 'bunga' },
      { name: 'bonsai', emoji: '🪴', imageQuery: 'tanaman bonsai', category: 'tanaman hias' },
      { name: 'kamboja', emoji: '🌸', imageQuery: 'bunga kamboja', category: 'bunga' },
      { name: 'teratai', emoji: '🪷', imageQuery: 'bunga teratai air', category: 'bunga' },
      { name: 'tulip', emoji: '🌷', imageQuery: 'bunga tulip', category: 'bunga' },
      { name: 'kaktus', emoji: '🌵', imageQuery: 'kaktus tanaman', category: 'tanaman hias' },
      { name: 'lily', emoji: '🌻', imageQuery: 'bunga lily', category: 'bunga' },
    ],
  },
  {
    id: 'tanaman-sayur',
    title: 'Tanaman Sayur',
    icon: '/assets/icon/sayur_sayuran.png',
    color: 'from-green-400 to-emerald-500',
    shadow: '#065f46',
    border: 'border-green-200',
    items: [
      { name: 'bayam', emoji: '🌿', imageQuery: 'sayur bayam hijau', category: 'sayur' },
      { name: 'kangkung', emoji: '🥬', imageQuery: 'sayur kangkung hijau', category: 'sayur' },
      { name: 'tomat', emoji: '🍅', imageQuery: 'tomat sayur merah', category: 'sayur' },
      { name: 'wortel', emoji: '🥕', imageQuery: 'wortel sayur oranye', category: 'sayur' },
      { name: 'brokoli', emoji: '🥦', imageQuery: 'brokoli sayur hijau', category: 'sayur' },
      { name: 'terong', emoji: '🍆', imageQuery: 'terong sayur ungu', category: 'sayur' },
      { name: 'jagung', emoji: '🌽', imageQuery: 'jagung sayur kuning', category: 'sayur' },
      { name: 'kubis', emoji: '🥬', imageQuery: 'kubis sayur hijau', category: 'sayur' },
      { name: 'labu', emoji: '🎃', imageQuery: 'labu sayur oranye', category: 'sayur' },
      { name: 'paprika', emoji: '🫑', imageQuery: 'paprika sayur hijau', category: 'sayur' },
    ],
  },
  {
    id: 'tanaman-pohon',
    title: 'Tanaman Obat',
    icon: '/assets/icon/tanaman_pohon.png',
    color: 'from-amber-500 to-yellow-600',
    shadow: '#78350f',
    border: 'border-amber-200',
    items: [
      { name: 'jahe', emoji: '🫚', imageQuery: 'jahe tanaman obat', category: 'tanaman obat' },
      { name: 'kunyit', emoji: '🟡', imageQuery: 'kunyit tanaman obat', category: 'tanaman obat' },
      { name: 'kencur', emoji: '🟤', imageQuery: 'kencur tanaman obat', category: 'tanaman obat' },
      { name: 'lidah buaya', emoji: '🪴', imageQuery: 'lidah buaya tanaman', category: 'tanaman obat' },
      { name: 'lengkuas', emoji: '🌿', imageQuery: 'lengkuas tanaman obat', category: 'tanaman obat' },
      { name: 'sirih', emoji: '🌿', imageQuery: 'daun sirih tanaman', category: 'tanaman obat' },
      { name: 'temulawak', emoji: '🟡', imageQuery: 'temulawak tanaman obat', category: 'tanaman obat' },
      { name: 'kumis kucing', emoji: '🌱', imageQuery: 'kumis kucing tanaman', category: 'tanaman obat' },
      { name: 'sambiloto', emoji: '🌿', imageQuery: 'sambiloto tanaman obat', category: 'tanaman obat' },
      { name: 'mengkudu', emoji: '🟢', imageQuery: 'mengkudu buah obat', category: 'tanaman obat' },
    ],
  },
];

export function getTemaById(id: string): Tema | undefined {
  return TEMA_LIST.find((t) => t.id === id);
}

// Generate pilihan salah dari tema yang sama
export function getWrongOptions(tema: Tema, correctName: string, count: number): string[] {
  const pool = tema.items.filter((i) => i.name !== correctName);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((i) => i.name);
}
