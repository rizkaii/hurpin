// Kota Kata — game logic
// Mekanisme: tampilkan gambar, anak pilih kata yang benar dari beberapa pilihan

import { ALL_WORDS, getRandomWordEntry, WordEntry, resetUsedWords } from '@/lib/wordBank';

export interface KotaKataQuestion {
  correct: WordEntry;
  options: string[]; // 4 pilihan kata (termasuk yang benar)
}

export interface KotaLevelConfig {
  optionCount: number; // jumlah pilihan (3 atau 4)
  goalCount: number;   // berapa soal harus dijawab
  showHint: boolean;   // tampilkan huruf awal sebagai hint
}

const LEVEL_CONFIGS: Record<number, KotaLevelConfig> = {
  17: { optionCount: 3, goalCount: 5, showHint: true },
  18: { optionCount: 3, goalCount: 6, showHint: true },
  19: { optionCount: 4, goalCount: 6, showHint: true },
  20: { optionCount: 4, goalCount: 7, showHint: false },
  21: { optionCount: 4, goalCount: 7, showHint: false },
  22: { optionCount: 4, goalCount: 8, showHint: false },
  23: { optionCount: 4, goalCount: 8, showHint: false },
  24: { optionCount: 4, goalCount: 10, showHint: false },
};

export function getKotaLevelConfig(levelId: number): KotaLevelConfig {
  return LEVEL_CONFIGS[levelId] ?? LEVEL_CONFIGS[17];
}

export function generateQuestion(config: KotaLevelConfig, exclude?: string): KotaKataQuestion {
  const correct = getRandomWordEntry(exclude);

  // Generate wrong options (kata lain yang berbeda)
  const wrongOptions: string[] = [];
  const pool = ALL_WORDS.filter((w) => w.word !== correct.word);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  for (let i = 0; i < config.optionCount - 1 && i < shuffled.length; i++) {
    wrongOptions.push(shuffled[i].word);
  }

  // Combine and shuffle all options
  const options = [correct.word, ...wrongOptions].sort(() => Math.random() - 0.5);

  return { correct, options };
}
