/**
 * localStorage persistence untuk game tema (TemaGame, CocokkanGambar, EjaKata).
 *
 * Key format : hurpin_tema_{temaId}_{mode}
 * Value shape: { score: number; correct: number; total: number }
 *
 * Mengikuti pola yang sama dengan game lain (hurpin_bubble_game, dll.) agar
 * restoreProgressFromServer bisa me-restore best_score dari server ke sini.
 */

export type TemaMode = 'mengenali' | 'memahami' | 'membaca' | 'menulis';

export interface TemaGameState {
  score: number;
  correct: number;
  total: number;     // answered/soal sudah dijawab (untuk progress bar)
  progress: number;  // posisi sesi ini (0..goalCount), reset setelah selesai
}

/** Buat localStorage key untuk satu kombinasi tema + mode. */
export function temaStorageKey(temaId: string, mode: TemaMode): string {
  return `hurpin_tema_${temaId}_${mode}`;
}

/** Baca state dari localStorage. Kalau belum ada kembalikan default { 0, 0, 0, 0 }. */
export function loadTemaGameState(temaId: string, mode: TemaMode): TemaGameState {
  if (typeof window === 'undefined') return { score: 0, correct: 0, total: 0, progress: 0 };
  try {
    const raw = localStorage.getItem(temaStorageKey(temaId, mode));
    if (!raw) return { score: 0, correct: 0, total: 0, progress: 0 };
    const parsed = JSON.parse(raw) as Partial<TemaGameState>;
    return {
      score:    parsed.score    ?? 0,
      correct:  parsed.correct  ?? 0,
      total:    parsed.total    ?? 0,
      progress: parsed.progress ?? 0,
    };
  } catch {
    return { score: 0, correct: 0, total: 0, progress: 0 };
  }
}

/** Simpan state ke localStorage. */
export function saveTemaGameState(temaId: string, mode: TemaMode, state: TemaGameState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(temaStorageKey(temaId, mode), JSON.stringify(state));
}
