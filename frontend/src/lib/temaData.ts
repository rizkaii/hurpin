// Data tema untuk halaman permainan

export interface TemaItem {
  name: string;
  emoji: string;
  imageQuery: string;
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
      { name: 'Apel', emoji: '🍎', imageQuery: 'apel merah buah' },
      { name: 'Pisang', emoji: '🍌', imageQuery: 'pisang kuning buah' },
      { name: 'Semangka', emoji: '🍉', imageQuery: 'semangka buah' },
      { name: 'Jeruk', emoji: '🍊', imageQuery: 'jeruk oranye buah' },
      { name: 'Leci', emoji: '🫐', imageQuery: 'leci buah merah' },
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
      { name: 'Mawar', emoji: '🌹', imageQuery: 'bunga mawar merah' },
      { name: 'Dahlia', emoji: '🌺', imageQuery: 'bunga dahlia' },
      { name: 'Anggrek', emoji: '🪷', imageQuery: 'bunga anggrek' },
      { name: 'Melati', emoji: '🌼', imageQuery: 'bunga melati putih' },
      { name: 'Bonsai', emoji: '🪴', imageQuery: 'tanaman bonsai' },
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
      { name: 'Bayam', emoji: '🌿', imageQuery: 'sayur bayam hijau' },
      { name: 'Kangkung', emoji: '🥬', imageQuery: 'sayur kangkung hijau' },
      { name: 'Tomat', emoji: '🍅', imageQuery: 'tomat sayur merah' },
      { name: 'Wortel', emoji: '🥕', imageQuery: 'wortel sayur oranye' },
      { name: 'Brokoli', emoji: '🥦', imageQuery: 'brokoli sayur hijau' },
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
      { name: 'Jahe', emoji: '🫚', imageQuery: 'jahe tanaman obat' },
      { name: 'Kunyit', emoji: '🟡', imageQuery: 'kunyit tanaman obat' },
      { name: 'Kencur', emoji: '🟤', imageQuery: 'kencur tanaman obat' },
      { name: 'Lidah buaya', emoji: '🪴', imageQuery: 'lidah buaya tanaman' },
      { name: 'Lengkuas', emoji: '🌿', imageQuery: 'lengkuas tanaman obat' },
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
