// Simple auth state management using localStorage
// For MVP - no external state library needed

const TOKEN_KEY = 'hurpin_token';
const USER_KEY = 'hurpin_user';
const CHILD_KEY = 'hurpin_active_child';
const CHILD_SESSION_KEY = 'hurpin_child_session';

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
  localStorage.removeItem(CHILD_SESSION_KEY);
  localStorage.removeItem(CHILD_KEY);
}

export function isChildLoggedIn(): boolean {
  return !!getChildSession();
}
