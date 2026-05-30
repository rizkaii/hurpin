/**
 * Auto-sync module for child device.
 * Handles periodic progress sync and heartbeat when a child session is active.
 */
import { getToken, getActiveChildId, isChildLoggedIn } from './auth';
import { syncProgress, sendHeartbeat, recordGameStat, GameKey } from './api';
import { getProgress, toSyncPayload, getSessionDuration, markSynced, startAutoSync, stopAutoSync } from './progress';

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
export function recordGameResult(gameKey: GameKey, isCorrect: boolean, score: number): void {
  const token = getToken();
  const childId = getActiveChildId();
  if (!token || !childId) return;

  recordGameStat(token, childId, gameKey, isCorrect, score).catch(() => {
    // Silent failure — overall progress still syncs via performSync
  });
}
