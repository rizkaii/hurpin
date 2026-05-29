// Petualangan Literasi Awan — Game data & areas

import { Area, AreaId, PlayerProgress } from './types';

export const AREAS: Area[] = [
  {
    id: 'hutan-huruf',
    name: 'Hutan Huruf',
    description: 'Kenali huruf A-Z bersama Peri Huruf!',
    color: '#10B981',
    crystalColor: '#34d399',
    crystalName: 'Kristal Hijau Zamrud',
    icon: '🌳',
    requiredCrystals: 0,
    levels: [
      { id: 1, title: 'Tangkap Huruf A-E', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 2, title: 'Cocokkan Bunyi', miniGameType: 'cocokkan-bunyi', stars: 0, status: 'locked' },
      { id: 3, title: 'Balon Alfabet', miniGameType: 'balon-alfabet', stars: 0, status: 'locked' },
      { id: 4, title: 'Tangkap Huruf F-J', miniGameType: 'tangkap-huruf', stars: 0, status: 'locked' },
      { id: 5, title: 'Cocokkan Bunyi 2', miniGameType: 'cocokkan-bunyi', stars: 0, status: 'locked' },
      { id: 6, title: 'Tangkap Huruf K-O', miniGameType: 'tangkap-huruf', stars: 0, status: 'locked' },
      { id: 7, title: 'Balon Alfabet 2', miniGameType: 'balon-alfabet', stars: 0, status: 'locked' },
      { id: 8, title: 'Huruf Lengkap!', miniGameType: 'tangkap-huruf', stars: 0, status: 'locked' },
    ],
  },
  {
    id: 'sungai-suku-kata',
    name: 'Sungai Suku Kata',
    description: 'Belajar suku kata di sungai ajaib!',
    color: '#3B82F6',
    crystalColor: '#60a5fa',
    crystalName: 'Kristal Biru Safir',
    icon: '🏞️',
    requiredCrystals: 5,
    levels: [
      { id: 9, title: 'Lompat BA-BI-BU', miniGameType: 'lompat-suku-kata', stars: 0, status: 'locked' },
      { id: 10, title: 'Susun Kata 1', miniGameType: 'susun-kata', stars: 0, status: 'locked' },
      { id: 11, title: 'Kereta Kata', miniGameType: 'kereta-kata', stars: 0, status: 'locked' },
      { id: 12, title: 'Lompat CA-CI-CU', miniGameType: 'lompat-suku-kata', stars: 0, status: 'locked' },
      { id: 13, title: 'Susun Kata 2', miniGameType: 'susun-kata', stars: 0, status: 'locked' },
      { id: 14, title: 'Kereta Kata 2', miniGameType: 'kereta-kata', stars: 0, status: 'locked' },
      { id: 15, title: 'Lompat DA-DI-DU', miniGameType: 'lompat-suku-kata', stars: 0, status: 'locked' },
      { id: 16, title: 'Suku Kata Master', miniGameType: 'susun-kata', stars: 0, status: 'locked' },
    ],
  },
  {
    id: 'kota-kata',
    name: 'Kota Kata',
    description: 'Baca kata-kata di kota warna-warni!',
    color: '#F59E0B',
    crystalColor: '#fbbf24',
    crystalName: 'Kristal Kuning Emas',
    icon: '🏘️',
    requiredCrystals: 12,
    levels: [
      { id: 17, title: 'Belanja Kata', miniGameType: 'belanja-kata', stars: 0, status: 'locked' },
      { id: 18, title: 'Puzzle Kata 1', miniGameType: 'puzzle-kata', stars: 0, status: 'locked' },
      { id: 19, title: 'Tebak Gambar', miniGameType: 'tebak-gambar', stars: 0, status: 'locked' },
      { id: 20, title: 'Belanja Kata 2', miniGameType: 'belanja-kata', stars: 0, status: 'locked' },
      { id: 21, title: 'Puzzle Kata 2', miniGameType: 'puzzle-kata', stars: 0, status: 'locked' },
      { id: 22, title: 'Tebak Gambar 2', miniGameType: 'tebak-gambar', stars: 0, status: 'locked' },
      { id: 23, title: 'Belanja Kata 3', miniGameType: 'belanja-kata', stars: 0, status: 'locked' },
      { id: 24, title: 'Kata Master', miniGameType: 'puzzle-kata', stars: 0, status: 'locked' },
    ],
  },
  {
    id: 'gunung-angka',
    name: 'Gunung Angka',
    description: 'Hitung dan berpetualang di gunung kristal!',
    color: '#EF4444',
    crystalColor: '#f87171',
    crystalName: 'Kristal Merah Rubi',
    icon: '⛰️',
    requiredCrystals: 20,
    levels: [
      { id: 25, title: 'Tambang Angka 1-5', miniGameType: 'tambang-angka', stars: 0, status: 'locked' },
      { id: 26, title: 'Hitung Buah', miniGameType: 'hitung-buah', stars: 0, status: 'locked' },
      { id: 27, title: 'Monster Matematika', miniGameType: 'monster-matematika', stars: 0, status: 'locked' },
      { id: 28, title: 'Tambang Angka 6-10', miniGameType: 'tambang-angka', stars: 0, status: 'locked' },
      { id: 29, title: 'Hitung Buah 2', miniGameType: 'hitung-buah', stars: 0, status: 'locked' },
      { id: 30, title: 'Monster Matematika 2', miniGameType: 'monster-matematika', stars: 0, status: 'locked' },
      { id: 31, title: 'Tambang Angka 11-20', miniGameType: 'tambang-angka', stars: 0, status: 'locked' },
      { id: 32, title: 'Angka Master', miniGameType: 'monster-matematika', stars: 0, status: 'locked' },
    ],
  },
  {
    id: 'istana-cerita',
    name: 'Istana Cerita',
    description: 'Baca cerita dan kalahkan Si Kabut Lupa!',
    color: '#8B5CF6',
    crystalColor: '#a78bfa',
    crystalName: 'Kristal Putih Berlian',
    icon: '🏰',
    requiredCrystals: 30,
    levels: [
      { id: 33, title: 'Baca Cerita 1', miniGameType: 'baca-cerita', stars: 0, status: 'locked' },
      { id: 34, title: 'Lengkapi Kalimat', miniGameType: 'lengkapi-kalimat', stars: 0, status: 'locked' },
      { id: 35, title: 'Pilih Jawaban', miniGameType: 'pilih-jawaban', stars: 0, status: 'locked' },
      { id: 36, title: 'Baca Cerita 2', miniGameType: 'baca-cerita', stars: 0, status: 'locked' },
      { id: 37, title: 'Lengkapi Kalimat 2', miniGameType: 'lengkapi-kalimat', stars: 0, status: 'locked' },
      { id: 38, title: 'Pilih Jawaban 2', miniGameType: 'pilih-jawaban', stars: 0, status: 'locked' },
      { id: 39, title: 'Baca Cerita 3', miniGameType: 'baca-cerita', stars: 0, status: 'locked' },
      { id: 40, title: 'Kalahkan Si Kabut!', miniGameType: 'pilih-jawaban', stars: 0, status: 'locked' },
    ],
  },
];

// Default progress
const DEFAULT_PROGRESS: PlayerProgress = {
  currentArea: 'hutan-huruf',
  currentLevel: 1,
  totalCrystals: 0,
  totalStars: 0,
  totalCoins: 0,
  unlockedAreas: ['hutan-huruf'],
  character: 'luma',
};

const PROGRESS_KEY = 'hurpin_adventure_progress';

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    if (!stored) return DEFAULT_PROGRESS;
    return JSON.parse(stored);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function getAreaById(id: AreaId): Area | undefined {
  return AREAS.find((a) => a.id === id);
}
