// Storage helpers + shared types for the menulis (writing) flow. Extracted
// from page.tsx so the orchestrator and sub-views import from a single place.

export type View = 'select' | 'draw' | 'complete';
export type LCase = 'lower' | 'upper' | 'number';
export type DrawState = 'idle' | 'error' | 'success';

const MENULIS_LOWER_KEY = 'hurpin_menulis_lower';
const MENULIS_UPPER_KEY = 'hurpin_menulis_upper';
const MENULIS_NUMBER_KEY = 'hurpin_menulis_number';

// Digits 0-9 for the number-tracing mode. Exported for components that render
// progress chips outside the tracing view.
export const numberList = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function getStorageKey(lc: LCase): string {
  if (lc === 'number') return MENULIS_NUMBER_KEY;
  return lc === 'lower' ? MENULIS_LOWER_KEY : MENULIS_UPPER_KEY;
}

export function loadIndex(lc: LCase): number {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(getStorageKey(lc));
    if (!stored) return 0;
    const idx = parseInt(stored, 10);
    return isNaN(idx) ? 0 : idx;
  } catch {
    return 0;
  }
}

export function saveIndex(lc: LCase, index: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(lc), index.toString());
  } catch {
    // localStorage may throw in private mode / when full; the tracing flow
    // continues to work in-memory so we silently ignore.
  }
}

export function resetIndex(lc: LCase): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(getStorageKey(lc));
  } catch {
    // ignore (see saveIndex)
  }
}
