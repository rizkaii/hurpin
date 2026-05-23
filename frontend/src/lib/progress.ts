import { GameProgress, Letter } from './types';

const STORAGE_KEY = 'hurpin_progress';

const defaultProgress: GameProgress = {
  lettersLearned: [],
  lettersTraced: [],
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

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
