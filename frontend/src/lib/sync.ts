/**
 * Auto-sync module for child device.
 * Handles periodic progress sync and heartbeat when a child session is active.
 */
import { getToken, getActiveChildId, isChildLoggedIn } from './auth';
import { syncProgress, sendHeartbeat, recordGameStat, recordGameSessionEnd, GameKey, getProgress as fetchRemoteProgress, getGameStats } from './api';
import { getProgress, saveProgress, mergeProgress, toSyncPayload, getSessionDuration, markSynced, startAutoSync, stopAutoSync } from './progress';

// Maps each server game_key to the localStorage key its in-game score lives in.
// The on-disk shape is { score } or { score, level }; we only restore score.
const GAME_KEY_TO_STORAGE: Partial<Record<GameKey, string>> = {
  lengkapi: 'hurpin_word_game',
  tebak: 'hurpin_tebak_game',
  gelembung: 'hurpin_bubble_game',
  kereta: 'hurpin_train_game',
  // Tema games — 4 tema × 4 mode
  'tema-buah-mengenali':          'hurpin_tema_buah_mengenali',
  'tema-buah-memahami':           'hurpin_tema_buah_memahami',
  'tema-buah-membaca':            'hurpin_tema_buah_membaca',
  'tema-buah-menulis':            'hurpin_tema_buah_menulis',
  'tema-tanaman-hias-mengenali':  'hurpin_tema_tanaman-hias_mengenali',
  'tema-tanaman-hias-memahami':   'hurpin_tema_tanaman-hias_memahami',
  'tema-tanaman-hias-membaca':    'hurpin_tema_tanaman-hias_membaca',
  'tema-tanaman-hias-menulis':    'hurpin_tema_tanaman-hias_menulis',
  'tema-tanaman-sayur-mengenali': 'hurpin_tema_tanaman-sayur_mengenali',
  'tema-tanaman-sayur-memahami':  'hurpin_tema_tanaman-sayur_memahami',
  'tema-tanaman-sayur-membaca':   'hurpin_tema_tanaman-sayur_membaca',
  'tema-tanaman-sayur-menulis':   'hurpin_tema_tanaman-sayur_menulis',
  'tema-tanaman-pohon-mengenali': 'hurpin_tema_tanaman-pohon_mengenali',
  'tema-tanaman-pohon-memahami':  'hurpin_tema_tanaman-pohon_memahami',
  'tema-tanaman-pohon-membaca':   'hurpin_tema_tanaman-pohon_membaca',
  'tema-tanaman-pohon-menulis':   'hurpin_tema_tanaman-pohon_menulis',
};

/**
 * Perform a single sync: push local progress to server + send heartbeat.
 * Silently fails if not authenticated or no active child.
 */
async function performSync(): Promise<void> {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;

  const progress = getProgress();
  const duration = getSessionDuration();
  const payload = toSyncPayload(progress, duration);

  try {
    await syncProgress(token, childId, payload);
    markSynced();
  } catch {
    // Silent failure — will retry on next interval
  }
}

/**
 * Pull the child's saved progress from the server and merge it into local
 * storage. Call this right after a child logs in (and after any local wipe)
 * so the child resumes where they left off instead of starting from zero.
 *
 * Returns true if remote progress was successfully restored. Must be awaited
 * BEFORE starting auto-sync, otherwise the first sync would overwrite the
 * server with the (empty) local state.
 */
export async function restoreProgressFromServer(): Promise<boolean> {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return false;

  let restored = false;

  // 1) Aggregate progress (letters, quiz counts, stars).
  try {
    const remote = await fetchRemoteProgress(token, childId);
    // Merge with whatever is local (usually empty right after login) so we
    // never lose newer local data, but always recover server-side progress.
    const merged = mergeProgress(getProgress(), remote);
    saveProgress(merged);

    // ── Restore menulis (tracing) index dari server ──
    // Server menyimpan daftar huruf & angka yang sudah ditulis.
    // Halaman menulis memakai hurpin_menulis_lower/upper/number yang menyimpan
    // index soal terakhir. Kita hitung index dari jumlah yang sudah ditulis.
    if (typeof window !== 'undefined') {
      // Huruf kecil — a-z urut sesuai getAllLetters()
      const tracedLetters = remote.letters_traced ?? [];
      if (tracedLetters.length > 0) {
        // Ambil max yang sudah tersimpan lokal (jangan mundur)
        const localLower = (() => {
          try { return parseInt(localStorage.getItem('hurpin_menulis_lower') ?? '0', 10) || 0; } catch { return 0; }
        })();
        const serverLower = tracedLetters.length; // index soal berikutnya = jumlah yg sudah selesai
        const newLower = Math.max(localLower, serverLower);
        if (newLower > 0) localStorage.setItem('hurpin_menulis_lower', newLower.toString());

        // Huruf kapital — sama dengan lower (satu set a-z)
        const localUpper = (() => {
          try { return parseInt(localStorage.getItem('hurpin_menulis_upper') ?? '0', 10) || 0; } catch { return 0; }
        })();
        // Huruf kapital tidak disimpan terpisah di server, pakai lower sebagai estimasi
        if (localUpper < newLower) localStorage.setItem('hurpin_menulis_upper', localUpper.toString());
      }

      // Angka 0-9
      const tracedNumbers = remote.numbers_traced ?? [];
      if (tracedNumbers.length > 0) {
        const localNumber = (() => {
          try { return parseInt(localStorage.getItem('hurpin_menulis_number') ?? '0', 10) || 0; } catch { return 0; }
        })();
        const serverNumber = tracedNumbers.length;
        const newNumber = Math.max(localNumber, serverNumber);
        if (newNumber > 0) localStorage.setItem('hurpin_menulis_number', newNumber.toString());
      }
    }

    restored = true;
  } catch {
    // No saved progress yet (404) or network error — keep local as-is.
  }

  // 2) Per-game scores. These live in separate localStorage keys backed by
  // the server, so the child resumes where they left off after a restart.
  try {
    const { data } = await getGameStats(token, childId);
    if (typeof window !== 'undefined') {
      for (const stat of data) {
        const storageKey = GAME_KEY_TO_STORAGE[stat.game_key];
        if (!storageKey) continue;

        const isTema = stat.game_key.startsWith('tema-');

        if (isTema) {
          // Tema games: restore score + correct + session_progress dari server
          if (stat.best_score <= 0 && stat.session_progress <= 0) continue;
          try {
            const existing = localStorage.getItem(storageKey);
            if (existing) {
              const parsed = JSON.parse(existing) as { score?: number; correct?: number; total?: number; progress?: number };
              localStorage.setItem(storageKey, JSON.stringify({
                score:    Math.max(parsed.score   ?? 0, stat.best_score),
                correct:  Math.max(parsed.correct ?? 0, stat.correct),
                total:    Math.max(parsed.total   ?? 0, stat.total),
                progress: Math.max(parsed.progress ?? 0, stat.session_progress),
              }));
            } else {
              localStorage.setItem(storageKey, JSON.stringify({
                score:    stat.best_score,
                correct:  stat.correct,
                total:    stat.total,
                progress: stat.session_progress,
              }));
            }
          } catch {
            localStorage.setItem(storageKey, JSON.stringify({
              score:    stat.best_score,
              correct:  stat.correct,
              total:    stat.total,
              progress: stat.session_progress,
            }));
          }
        } else {
          // Game lama: hanya restore best_score + level
          if (stat.best_score <= 0) continue;
          let level = 1;
          try {
            const existing = localStorage.getItem(storageKey);
            if (existing) {
              const parsed = JSON.parse(existing) as { level?: number };
              if (typeof parsed.level === 'number') level = parsed.level;
            }
          } catch { /* ignore */ }
          localStorage.setItem(storageKey, JSON.stringify({ score: stat.best_score, level }));
        }
      }
      restored = true;
    }
  } catch {
    // No game stats or network error — keep local as-is.
  }
  return restored;
}

/**
 * Send a heartbeat to track active time.
 * Silently fails if not authenticated.
 */
async function performHeartbeat(): Promise<void> {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;

  try {
    await sendHeartbeat(token, childId);
  } catch {
    // Silent failure
  }
}

let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
const HEARTBEAT_INTERVAL = 120_000; // 2 minutes

/**
 * Initialize auto-sync for the child device.
 * Call this once when the app loads and a child session is detected.
 */
export function initChildAutoSync(): void {
  // Only start if there's a child session with a token
  if (!isChildLoggedIn() && !getActiveChildId()) return;
  if (!getToken()) return;

  // Start progress auto-sync (every 60s)
  startAutoSync(performSync);

  // Start heartbeat (every 2 min)
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  heartbeatTimer = setInterval(() => {
    performHeartbeat();
  }, HEARTBEAT_INTERVAL);
}

/**
 * Stop all auto-sync and heartbeat timers.
 * Call this on logout or when child session ends.
 */
export function stopChildAutoSync(): void {
  stopAutoSync();
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

/**
 * Trigger a one-time sync (e.g., when navigating away or completing an activity).
 */
export function triggerSync(): void {
  performSync();
}

/**
 * Record a single per-game result (correct/wrong + current score) to the server.
 * Fire-and-forget: silently no-ops if there's no active child session.
 */
export function recordGameResult(gameKey: GameKey, isCorrect: boolean, score: number, sessionProgress = 0): void {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;

  recordGameStat(token, childId, gameKey, isCorrect, score, sessionProgress).catch(() => {
    // Silent failure — overall progress still syncs via performSync
  });
}

/**
 * Record that a game session ended (game over screen reached).
 * Increments the plays counter, and wins counter if the child won (≥1 bintang).
 * earnedStars = bintang yang diraih sesi ini (0–10), dikirim sebagai best_score kandidat.
 * Fire-and-forget: silently no-ops if there's no active child session.
 */
export function recordGameSessionOver(gameKey: GameKey, earnedStars: number, isWin: boolean): void {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;

  recordGameSessionEnd(token, childId, gameKey, earnedStars, isWin).catch(() => {
    // Silent failure
  });
}
