// Petualangan Literasi Awan — Type definitions

export type AreaId = 'hutan-huruf' | 'sungai-suku-kata' | 'kota-kata' | 'gunung-angka' | 'istana-cerita';

export interface Area {
  id: AreaId;
  name: string;
  description: string;
  color: string;
  crystalColor: string;
  crystalName: string;
  icon: string;
  levels: LevelNode[];
  requiredCrystals: number; // crystals needed to unlock this area
}

export interface LevelNode {
  id: number;
  title: string;
  miniGameType: MiniGameType;
  stars: number; // 0-3, earned by player
  status: 'locked' | 'open' | 'complete';
}

export type MiniGameType =
  | 'tangkap-huruf'
  | 'cocokkan-bunyi'
  | 'balon-alfabet'
  | 'lompat-suku-kata'
  | 'susun-kata'
  | 'kereta-kata'
  | 'belanja-kata'
  | 'puzzle-kata'
  | 'tebak-gambar'
  | 'tambang-angka'
  | 'hitung-buah'
  | 'monster-matematika'
  | 'baca-cerita'
  | 'lengkapi-kalimat'
  | 'pilih-jawaban';

export interface PlayerProgress {
  currentArea: AreaId;
  currentLevel: number;
  totalCrystals: number;
  totalStars: number;
  totalCoins: number;
  unlockedAreas: AreaId[];
  character: 'luma' | 'kiro';
}
