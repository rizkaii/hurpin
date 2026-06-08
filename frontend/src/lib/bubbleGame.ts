// Bubble counting game logic utilities

export interface BubbleData {
  id: string;
  number: number; // angka yang ditampilkan di dalam bubble
  x: number; // 0-100 percentage
  y: number; // starts at 100+ (below screen)
  speed: number;
  size: number; // px
}

let idCounter = 0;

export function generateRandomTarget(level: number): number {
  if (level === 1) return Math.floor(Math.random() * 3) + 1; // 1-3
  if (level === 2) return Math.floor(Math.random() * 5) + 1; // 1-5
  return Math.floor(Math.random() * 10) + 1; // 1-10
}

export function generateBubbleData(target: number, level: number): BubbleData[] {
  const bubbleCount = level === 1 ? 3 : level === 2 ? 4 : 5;
  const bubbles: BubbleData[] = [];

  // Pastikan satu bubble punya jawaban benar
  const correctIndex = Math.floor(Math.random() * bubbleCount);

  for (let i = 0; i < bubbleCount; i++) {
    let num: number;
    if (i === correctIndex) {
      num = target;
    } else {
      // Generate angka berbeda dari target
      do {
        num = generateRandomTarget(level);
      } while (num === target);
    }

    const baseSpeed = level === 1 ? 0.6 : level === 2 ? 0.9 : 1.2;
    const speed = baseSpeed + Math.random() * 0.4;

    bubbles.push({
      id: `bubble-${++idCounter}`,
      number: num,
      x: 10 + Math.random() * 70,
      y: 110 + i * 25,
      speed,
      size: 200 + Math.random() * 20,
    });
  }

  return bubbles;
}

export function validateAnswer(bubble: BubbleData, target: number): boolean {
  return bubble.number === target;
}

export function calculateScore(streak: number): number {
  const base = 10;
  const bonus = streak >= 3 ? 5 : 0;
  return base + bonus;
}

export function getLevelFromScore(score: number): number {
  if (score >= 100) return 3;
  if (score >= 40) return 2;
  return 1;
}
