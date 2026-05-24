import { GameProgress, Letter } from './types';
import type { ProgressData } from '@/lib/api';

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

export function mergeProgress(local: GameProgress, remote: ProgressData): GameProgress {
  return {
    lettersLearned: [...new Set([...local.lettersLearned, ...remote.letters_learned])] as Letter[],
    lettersTraced: [...new Set([...local.lettersTraced, ...remote.letters_traced])] as Letter[],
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
