// Simple auth state management using localStorage
// For MVP - no external state library needed

const TOKEN_KEY = 'hurpin_token';
const USER_KEY = 'hurpin_user';
const CHILD_KEY = 'hurpin_active_child';

export interface UserData {
  id: string;
  email: string;
  name: string;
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
