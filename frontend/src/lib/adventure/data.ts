// Petualangan Literasi Awan — Game data & areas

import { Area, AreaId, LevelNode, PlayerProgress } from './types';
import { getActiveChildId, getToken } from '@/lib/auth';
import {
  getAdventureProgress,
  syncAdventureProgress,
  AdventureLevelState,
  AdventureProgressPayload,
} from '@/lib/api';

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
      { id: 1, title: 'Tangkap Huruf A', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 2, title: 'Tangkap Huruf B', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 3, title: 'Tangkap Huruf C', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 4, title: 'Tangkap Huruf D', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 5, title: 'Tangkap Huruf E', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 6, title: 'Tangkap Huruf F', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 7, title: 'Tangkap Huruf G', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
      { id: 8, title: 'Tangkap Huruf H', miniGameType: 'tangkap-huruf', stars: 0, status: 'open' },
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
      { id: 9, title: 'Susun Kata 1', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 10, title: 'Susun Kata 2', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 11, title: 'Susun Kata 3', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 12, title: 'Susun Kata 4', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 13, title: 'Susun Kata 5', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 14, title: 'Susun Kata 6', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 15, title: 'Susun Kata 7', miniGameType: 'susun-kata', stars: 0, status: 'open' },
      { id: 16, title: 'Suku Kata Master', miniGameType: 'susun-kata', stars: 0, status: 'open' },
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
      { id: 17, title: 'Belanja Kata', miniGameType: 'belanja-kata', stars: 0, status: 'open' },
      { id: 18, title: 'Puzzle Kata 1', miniGameType: 'puzzle-kata', stars: 0, status: 'open' },
      { id: 19, title: 'Tebak Gambar', miniGameType: 'tebak-gambar', stars: 0, status: 'open' },
      { id: 20, title: 'Belanja Kata 2', miniGameType: 'belanja-kata', stars: 0, status: 'open' },
      { id: 21, title: 'Puzzle Kata 2', miniGameType: 'puzzle-kata', stars: 0, status: 'open' },
      { id: 22, title: 'Tebak Gambar 2', miniGameType: 'tebak-gambar', stars: 0, status: 'open' },
      { id: 23, title: 'Belanja Kata 3', miniGameType: 'belanja-kata', stars: 0, status: 'open' },
      { id: 24, title: 'Kata Master', miniGameType: 'puzzle-kata', stars: 0, status: 'open' },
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
      { id: 25, title: 'Tambang Angka 1-5', miniGameType: 'tambang-angka', stars: 0, status: 'open' },
      { id: 26, title: 'Hitung Buah', miniGameType: 'hitung-buah', stars: 0, status: 'open' },
      { id: 27, title: 'Monster Matematika', miniGameType: 'monster-matematika', stars: 0, status: 'open' },
      { id: 28, title: 'Tambang Angka 6-10', miniGameType: 'tambang-angka', stars: 0, status: 'open' },
      { id: 29, title: 'Hitung Buah 2', miniGameType: 'hitung-buah', stars: 0, status: 'open' },
      { id: 30, title: 'Monster Matematika 2', miniGameType: 'monster-matematika', stars: 0, status: 'open' },
      { id: 31, title: 'Tambang Angka 11-20', miniGameType: 'tambang-angka', stars: 0, status: 'open' },
      { id: 32, title: 'Angka Master', miniGameType: 'monster-matematika', stars: 0, status: 'open' },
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
      { id: 33, title: 'Baca Cerita 1', miniGameType: 'baca-cerita', stars: 0, status: 'open' },
      { id: 34, title: 'Lengkapi Kalimat', miniGameType: 'lengkapi-kalimat', stars: 0, status: 'open' },
      { id: 35, title: 'Pilih Jawaban', miniGameType: 'pilih-jawaban', stars: 0, status: 'open' },
      { id: 36, title: 'Baca Cerita 2', miniGameType: 'baca-cerita', stars: 0, status: 'open' },
      { id: 37, title: 'Lengkapi Kalimat 2', miniGameType: 'lengkapi-kalimat', stars: 0, status: 'open' },
      { id: 38, title: 'Pilih Jawaban 2', miniGameType: 'pilih-jawaban', stars: 0, status: 'open' },
      { id: 39, title: 'Baca Cerita 3', miniGameType: 'baca-cerita', stars: 0, status: 'open' },
      { id: 40, title: 'Kalahkan Si Kabut!', miniGameType: 'pilih-jawaban', stars: 0, status: 'open' },
    ],
  },
];

// Default progress — semua unlocked untuk testing
const DEFAULT_PROGRESS: PlayerProgress = {
  currentArea: 'hutan-huruf',
  currentLevel: 1,
  totalCrystals: 99,
  totalStars: 0,
  totalCoins: 0,
  unlockedAreas: ['hutan-huruf', 'sungai-suku-kata', 'kota-kata', 'gunung-angka', 'istana-cerita'],
  character: 'luma',
};

const PROGRESS_KEY = 'hurpin_adventure_progress';

// Snapshot of the initial per-level state (stars + lock status) so we can
// reset the mutable AREAS singleton back to defaults when switching children.
const DEFAULT_LEVEL_STATES: { id: number; stars: number; status: LevelNode['status'] }[] =
  AREAS.flatMap((area) =>
    area.levels.map((l) => ({ id: l.id, stars: l.stars, status: l.status })),
  );

/**
 * Reset the in-memory AREAS level states back to their initial defaults.
 * Needed because AREAS is a shared mutable singleton: without this, one
 * child's unlocked levels would leak into the next child's session.
 */
export function resetAreasToDefault(): void {
  const byId = new Map(DEFAULT_LEVEL_STATES.map((s) => [s.id, s]));
  for (const area of AREAS) {
    for (const level of area.levels) {
      const def = byId.get(level.id);
      if (def) {
        level.stars = def.stars;
        level.status = def.status;
      }
    }
  }
}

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

// ── Backend sync ─────────────────────────────────────────────────────────────

/**
 * Snapshot the current per-level state (stars + lock status) across all areas.
 * The AREAS module is mutated in place as the child plays, so this captures
 * the live state for persistence.
 */
function collectLevelStates(): AdventureLevelState[] {
  const states: AdventureLevelState[] = [];
  for (const area of AREAS) {
    for (const level of area.levels) {
      states.push({ id: level.id, stars: level.stars, status: level.status });
    }
  }
  return states;
}

/**
 * Apply persisted per-level states back onto the in-memory AREAS so the level
 * grid reflects what the child has already completed/unlocked.
 */
function applyLevelStates(states: AdventureLevelState[]): void {
  if (!states || states.length === 0) return;
  const byId = new Map<number, AdventureLevelState>();
  for (const s of states) byId.set(s.id, s);
  for (const area of AREAS) {
    for (const level of area.levels) {
      const s = byId.get(level.id);
      if (s) {
        level.stars = s.stars;
        level.status = s.status;
      }
    }
  }
}

/** Build the API payload from a PlayerProgress plus the live level states. */
function toAdventurePayload(progress: PlayerProgress): AdventureProgressPayload {
  return {
    current_area: progress.currentArea,
    current_level: progress.currentLevel,
    total_crystals: progress.totalCrystals,
    total_stars: progress.totalStars,
    total_coins: progress.totalCoins,
    character: progress.character,
    unlocked_areas: progress.unlockedAreas,
    level_states: collectLevelStates(),
  };
}

/**
 * Persist adventure progress to the backend (fire-and-forget).
 * Saves locally first, then syncs to the server if a child is logged in.
 * Network/auth failures are swallowed so gameplay is never blocked.
 */
export function syncProgressToServer(progress: PlayerProgress): void {
  saveProgress(progress);
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;
  syncAdventureProgress(token, childId, toAdventurePayload(progress)).catch(() => {
    // Silent failure — local copy is the source of truth until next sync.
  });
}

/**
 * Restore adventure progress from the backend into local storage and the
 * in-memory AREAS level states. Call this on child login / app load before
 * rendering the map, so the child resumes where they left off.
 *
 * Returns the restored PlayerProgress, or null if nothing was restored
 * (no child session, no saved progress yet, or a network error).
 */
export async function restoreProgressFromServer(): Promise<PlayerProgress | null> {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return null;

  // Always start from a clean slate so a previous child's unlocked levels
  // (held in the mutable AREAS singleton) never leak into this session.
  resetAreasToDefault();

  try {
    const remote = await getAdventureProgress(token, childId);

    const unlockedAreas =
      remote.unlocked_areas && remote.unlocked_areas.length > 0
        ? (remote.unlocked_areas as AreaId[])
        : DEFAULT_PROGRESS.unlockedAreas;

    const restored: PlayerProgress = {
      currentArea: (remote.current_area as AreaId) || DEFAULT_PROGRESS.currentArea,
      currentLevel: remote.current_level || DEFAULT_PROGRESS.currentLevel,
      totalCrystals: remote.total_crystals ?? 0,
      totalStars: remote.total_stars ?? 0,
      totalCoins: remote.total_coins ?? 0,
      unlockedAreas,
      character: (remote.character as PlayerProgress['character']) || DEFAULT_PROGRESS.character,
    };

    applyLevelStates(remote.level_states);
    saveProgress(restored);
    return restored;
  } catch {
    // No saved progress yet (404) or network error — keep local as-is.
    return null;
  }
}
