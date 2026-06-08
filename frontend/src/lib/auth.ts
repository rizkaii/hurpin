// Simple auth state management using localStorage
// For MVP - no external state library needed

const TOKEN_KEY = 'hurpin_token';
const USER_KEY = 'hurpin_user';
const CHILD_KEY = 'hurpin_active_child';
const CHILD_SESSION_KEY = 'hurpin_child_session';

// Prefix shared by every app-managed localStorage entry.
const APP_KEY_PREFIX = 'hurpin_';

// Device-level preferences that should survive a child logout/login.
// These are tied to the device, not to a specific child.
const PRESERVED_KEYS: readonly string[] = [
  'hurpin_music_volume',
  'hurpin_voice_volume',
];

export interface UserData {
  id: string;
  email: string;
  name: string;
}

export interface ChildSession {
  id: string;
  name: string;
  age: number;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function getUser(): UserData | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(USER_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function setUser(user: UserData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getActiveChildId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CHILD_KEY);
}

export function setActiveChildId(childId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHILD_KEY, childId);
}

export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(CHILD_KEY);
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

// Child session management (code-based login for children)
export function getChildSession(): ChildSession | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(CHILD_SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function setChildSession(child: ChildSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHILD_SESSION_KEY, JSON.stringify(child));
  localStorage.setItem(CHILD_KEY, child.id);
}

export function clearChildSession(): void {
  if (typeof window === 'undefined') return;
  // Wipe all child-scoped local data so a new child starts completely fresh.
  clearAllChildData();
}

/**
 * Remove every app-managed localStorage entry (keys prefixed with `hurpin_`),
 * except device-level preferences listed in PRESERVED_KEYS.
 *
 * This guarantees that game progress, scores, session, and sync state from a
 * previous child never leak into a new child's session. It also catches any
 * future `hurpin_*` keys automatically, without needing to enumerate them here.
 */
export function clearAllChildData(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        key.startsWith(APP_KEY_PREFIX) &&
        !PRESERVED_KEYS.includes(key)
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors (e.g. private mode); nothing else we can do.
  }
}

export function isChildLoggedIn(): boolean {
  return !!getChildSession();
}
