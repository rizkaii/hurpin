// Gunung Angka — game logic
// Mekanisme: soal matematika sederhana, anak pilih jawaban yang benar

export interface MathQuestion {
  num1: number;
  num2: number;
  operator: '+' | '-';
  answer: number;
  options: number[];
}

export interface GunungLevelConfig {
  maxNumber: number;    // angka maksimal
  operators: ('+' | '-')[];
  optionCount: number;
  goalCount: number;
}

const LEVEL_CONFIGS: Record<number, GunungLevelConfig> = {
  25: { maxNumber: 5, operators: ['+'], optionCount: 3, goalCount: 5 },
  26: { maxNumber: 5, operators: ['+'], optionCount: 3, goalCount: 6 },
  27: { maxNumber: 5, operators: ['+', '-'], optionCount: 3, goalCount: 6 },
  28: { maxNumber: 10, operators: ['+'], optionCount: 4, goalCount: 7 },
  29: { maxNumber: 10, operators: ['+', '-'], optionCount: 4, goalCount: 7 },
  30: { maxNumber: 10, operators: ['+', '-'], optionCount: 4, goalCount: 8 },
  31: { maxNumber: 15, operators: ['+', '-'], optionCount: 4, goalCount: 8 },
  32: { maxNumber: 20, operators: ['+', '-'], optionCount: 4, goalCount: 10 },
};

export function getGunungLevelConfig(levelId: number): GunungLevelConfig {
  return LEVEL_CONFIGS[levelId] ?? LEVEL_CONFIGS[25];
}

export function generateMathQuestion(config: GunungLevelConfig): MathQuestion {
  const operator = config.operators[Math.floor(Math.random() * config.operators.length)];

  let num1: number, num2: number, answer: number;

  if (operator === '+') {
    num1 = Math.floor(Math.random() * (config.maxNumber - 1)) + 1;
    num2 = Math.floor(Math.random() * (config.maxNumber - num1)) + 1;
    answer = num1 + num2;
  } else {
    // Pengurangan — pastikan hasilnya positif
    num1 = Math.floor(Math.random() * config.maxNumber) + 2;
    num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
    answer = num1 - num2;
  }

  // Generate wrong options
  const options = new Set<number>([answer]);
  while (options.size < config.optionCount) {
    const wrong = answer + Math.floor(Math.random() * 5) - 2;
    if (wrong >= 0 && wrong !== answer && wrong <= config.maxNumber * 2) {
      options.add(wrong);
    }
  }

  // Shuffle options
  const shuffled = [...options].sort(() => Math.random() - 0.5);

  return { num1, num2, operator, answer, options: shuffled };
}
