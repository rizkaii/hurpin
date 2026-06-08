import { GameProgress, Letter } from './types';
import type { ProgressData, SyncProgressPayload } from '@/lib/api';

const STORAGE_KEY = 'hurpin_progress';
const SESSION_START_KEY = 'hurpin_session_start';
const LAST_SYNC_KEY = 'hurpin_last_sync';

const defaultProgress: GameProgress = {
  lettersLearned: [],
  lettersTraced: [],
  numbersTraced: [],
  quizCorrect: 0,
  quizTotal: 0,
  stars: 0,
};

export function getProgress(): GameProgress {
  if (typeof window === 'undefined') return defaultProgress;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return defaultProgress;
  try {
    return JSON.parse(stored) as GameProgress;
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: GameProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markLetterLearned(letter: Letter): GameProgress {
  const progress = getProgress();
  if (!progress.lettersLearned.includes(letter)) {
    progress.lettersLearned.push(letter);
    progress.stars += 1;
  }
  saveProgress(progress);
  return progress;
}

export function markLetterTraced(letter: Letter): GameProgress {
  const progress = getProgress();
  if (!progress.lettersTraced.includes(letter)) {
    progress.lettersTraced.push(letter);
    progress.stars += 1;
  }
  saveProgress(progress);
  return progress;
}

export function markNumberTraced(digit: string): GameProgress {
  const progress = getProgress();
  if (!progress.numbersTraced) progress.numbersTraced = [];
  if (!progress.numbersTraced.includes(digit)) {
    progress.numbersTraced.push(digit);
    progress.stars += 1;
  }
  saveProgress(progress);
  return progress;
}

export function recordQuizAnswer(correct: boolean): GameProgress {
  const progress = getProgress();
  progress.quizTotal += 1;
  if (correct) {
    progress.quizCorrect += 1;
    progress.stars += 2;
  }
  saveProgress(progress);
  return progress;
}

export function resetLocalProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SESSION_START_KEY);
  localStorage.removeItem(LAST_SYNC_KEY);
}

/**
 * Merge local and remote progress using a smarter strategy:
 * - Arrays: union (set merge)
 * - quiz_correct/quiz_total: take the LARGER value (server is authoritative when synced)
 * - stars: take the LARGER value
 */
export function mergeProgress(local: GameProgress, remote: ProgressData): GameProgress {
  return {
    lettersLearned: [...new Set([...local.lettersLearned, ...remote.letters_learned])] as Letter[],
    lettersTraced: [...new Set([...local.lettersTraced, ...remote.letters_traced])] as Letter[],
    numbersTraced: [...new Set([...(local.numbersTraced ?? []), ...(remote.numbers_traced ?? [])])],
    quizCorrect: Math.max(local.quizCorrect, remote.quiz_correct),
    quizTotal: Math.max(local.quizTotal, remote.quiz_total),
    stars: Math.max(local.stars, remote.stars),
  };
}

export function updateStars(stars: number): void {
  const progress = getProgress();
  progress.stars = stars;
  saveProgress(progress);
}

// ── Session Duration Tracking ──────────────────────────────────────────────

/**
 * Start tracking a learning session. Call this when the child starts an activity.
 */
export function startSession(): void {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(SESSION_START_KEY)) {
    localStorage.setItem(SESSION_START_KEY, Date.now().toString());
  }
}

/**
 * Get the current session duration in seconds since startSession was called.
 * Returns 0 if no session is active.
 */
export function getSessionDuration(): number {
  if (typeof window === 'undefined') return 0;
  const start = localStorage.getItem(SESSION_START_KEY);
  if (!start) return 0;
  const elapsed = Math.floor((Date.now() - parseInt(start, 10)) / 1000);
  return elapsed > 0 ? elapsed : 0;
}

/**
 * End the current session and return the duration in seconds.
 * Resets the session start time.
 */
export function endSession(): number {
  if (typeof window === 'undefined') return 0;
  const duration = getSessionDuration();
  localStorage.removeItem(SESSION_START_KEY);
  return duration;
}

/**
 * Convert progress to the API payload format, optionally including session duration.
 */
export function toSyncPayload(progress: GameProgress, duration?: number): SyncProgressPayload {
  return {
    letters_learned: progress.lettersLearned,
    letters_traced: progress.lettersTraced,
    numbers_traced: progress.numbersTraced ?? [],
    quiz_correct: progress.quizCorrect,
    quiz_total: progress.quizTotal,
    stars: progress.stars,
    duration: duration && duration > 0 ? duration : undefined,
  };
}

// ── Auto-Sync Logic ────────────────────────────────────────────────────────

const AUTO_SYNC_INTERVAL = 60_000; // 60 seconds
let autoSyncTimer: ReturnType<typeof setInterval> | null = null;

/**
 * Start auto-syncing progress to the server at regular intervals.
 * This is designed for the child's device to keep progress updated.
 */
export function startAutoSync(syncFn: () => Promise<void>): void {
  stopAutoSync();
  // Sync immediately on start
  syncFn().catch(() => {});
  // Then sync every interval
  autoSyncTimer = setInterval(() => {
    syncFn().catch(() => {});
  }, AUTO_SYNC_INTERVAL);
}

/**
 * Stop the auto-sync timer.
 */
export function stopAutoSync(): void {
  if (autoSyncTimer) {
    clearInterval(autoSyncTimer);
    autoSyncTimer = null;
  }
}

/**
 * Get the timestamp of the last successful sync.
 */
export function getLastSyncTime(): number | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(LAST_SYNC_KEY);
  return stored ? parseInt(stored, 10) : null;
}

/**
 * Record that a sync just happened.
 */
export function markSynced(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LAST_SYNC_KEY, Date.now().toString());
}
