import { ALL_WORDS, getRandomWordBySyllables, WordEntry } from '@/lib/wordBank';

export interface WordData {
  word: string;
  syllables: string[];
  emoji: string;
  imageQuery: string;
}

export interface FloatingStone {
  id: string;
  syllable: string;
  x: number;
  y: number;
  color: string;
  isCorrect: boolean;
  placed: boolean;
}

export interface SungaiLevelConfig {
  syllableCount: number; // 2 or 3 syllable words
  distractorCount: number;
  stoneSpeed: number;
  goalCount: number;
}

const STONE_COLORS = ['#fbbf24', '#60a5fa', '#4ade80', '#f472b6', '#a78bfa', '#fb923c', '#34d399', '#818cf8'];

// Distraktor suku kata
const DISTRACTORS = ['BA', 'LI', 'NU', 'RI', 'DA', 'TU', 'MA', 'SI', 'KE', 'PO', 'LU', 'NI', 'GO', 'HA', 'WA', 'TA', 'MI', 'NA', 'SO', 'DI'];

// Level configs
const LEVEL_CONFIGS: Record<number, SungaiLevelConfig> = {
  9:  { syllableCount: 2, distractorCount: 1, stoneSpeed: 0.15, goalCount: 4 },
  10: { syllableCount: 2, distractorCount: 2, stoneSpeed: 0.18, goalCount: 5 },
  11: { syllableCount: 2, distractorCount: 2, stoneSpeed: 0.18, goalCount: 5 },
  12: { syllableCount: 2, distractorCount: 2, stoneSpeed: 0.2, goalCount: 6 },
  13: { syllableCount: 2, distractorCount: 3, stoneSpeed: 0.2, goalCount: 6 },
  14: { syllableCount: 3, distractorCount: 2, stoneSpeed: 0.22, goalCount: 5 },
  15: { syllableCount: 3, distractorCount: 3, stoneSpeed: 0.22, goalCount: 6 },
  16: { syllableCount: 3, distractorCount: 3, stoneSpeed: 0.25, goalCount: 7 },
};

export function getSungaiLevelConfig(levelId: number): SungaiLevelConfig {
  return LEVEL_CONFIGS[levelId] ?? LEVEL_CONFIGS[9];
}

export function getRandomWord(config: SungaiLevelConfig, exclude?: string): WordData {
  const entry = getRandomWordBySyllables(config.syllableCount, exclude);
  return {
    word: entry.word,
    syllables: entry.syllables,
    emoji: entry.emoji,
    imageQuery: entry.imageQuery,
  };
}

let stoneId = 0;

export function generateStones(word: WordData, distractorCount: number): FloatingStone[] {
  const stones: FloatingStone[] = [];

  // Add correct syllables
  word.syllables.forEach((syl) => {
    stones.push({
      id: `stone-${++stoneId}`,
      syllable: syl,
      x: 0,
      y: 0,
      color: STONE_COLORS[Math.floor(Math.random() * STONE_COLORS.length)],
      isCorrect: true,
      placed: false,
    });
  });

  // Add distractors (yang tidak sama dengan syllables)
  const available = DISTRACTORS.filter((d) => !word.syllables.includes(d));
  for (let i = 0; i < distractorCount && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    stones.push({
      id: `stone-${++stoneId}`,
      syllable: available.splice(idx, 1)[0],
      x: 0,
      y: 0,
      color: STONE_COLORS[Math.floor(Math.random() * STONE_COLORS.length)],
      isCorrect: false,
      placed: false,
    });
  }

  // Shuffle
  for (let i = stones.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [stones[i], stones[j]] = [stones[j], stones[i]];
  }

  // Assign positions — spread horizontally
  const step = 85 / stones.length;
  stones.forEach((s, i) => {
    s.x = 5 + i * step + Math.random() * (step * 0.4);
    s.y = 35 + Math.random() * 25; // in the "river" area (middle section)
  });

  return stones;
}
