// Hutan Huruf — Tangkap Huruf game logic
// Owl terbang bolak-balik, menjatuhkan huruf terus menerus
// Anak harus tangkap sejumlah huruf target untuk menyelesaikan level

export interface FallingLetter {
  id: string;
  letter: string;
  x: number;
  y: number;
  speed: number;
  size: number;
  color: string;
  caught: boolean;
}

export interface LevelConfig {
  targetLetter: string;
  targetGoal: number; // berapa huruf target yang harus ditangkap untuk selesai
  fallSpeed: number;
  dropInterval: number; // frames between drops (higher = slower)
  owlSpeed: number;
}

const LETTER_COLORS = ['#f472b6', '#60a5fa', '#fbbf24', '#a78bfa', '#fb923c', '#818cf8', '#fb7185', '#34d399'];

// Level 1-8: makin sulit
const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: { targetLetter: 'A', targetGoal: 10, fallSpeed: 0.25, dropInterval: 80, owlSpeed: 0.2 },
  2: { targetLetter: 'B', targetGoal: 12, fallSpeed: 0.28, dropInterval: 75, owlSpeed: 0.22 },
  3: { targetLetter: 'C', targetGoal: 12, fallSpeed: 0.3, dropInterval: 70, owlSpeed: 0.24 },
  4: { targetLetter: 'D', targetGoal: 14, fallSpeed: 0.32, dropInterval: 65, owlSpeed: 0.25 },
  5: { targetLetter: 'E', targetGoal: 14, fallSpeed: 0.34, dropInterval: 60, owlSpeed: 0.26 },
  6: { targetLetter: 'F', targetGoal: 16, fallSpeed: 0.36, dropInterval: 55, owlSpeed: 0.28 },
  7: { targetLetter: 'G', targetGoal: 16, fallSpeed: 0.38, dropInterval: 50, owlSpeed: 0.3 },
  8: { targetLetter: 'H', targetGoal: 18, fallSpeed: 0.4, dropInterval: 45, owlSpeed: 0.3 },
};

export function getLevelConfig(levelId: number): LevelConfig {
  return LEVEL_CONFIGS[levelId] ?? LEVEL_CONFIGS[1];
}

let idCounter = 0;

// Generate satu huruf random — muncul dari posisi owl
export function dropRandomLetter(config: LevelConfig, owlX: number): FallingLetter {
  const allLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const distractors = allLetters.filter((l) => l !== config.targetLetter);

  // 25% chance target letter, 75% distractor — biar ga cepet selesai
  const isTarget = Math.random() < 0.25;
  const letter = isTarget ? config.targetLetter : distractors[Math.floor(Math.random() * distractors.length)];

  return {
    id: `letter-${++idCounter}`,
    letter,
    x: owlX, // tepat di posisi owl
    y: 0, // mulai dari 0 (akan di-offset di component sesuai posisi owl)
    speed: config.fallSpeed + Math.random() * 0.1,
    size: 60,
    color: LETTER_COLORS[Math.floor(Math.random() * LETTER_COLORS.length)],
    caught: false,
  };
}
