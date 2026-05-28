// Bubble counting game logic utilities

export interface BubbleData {
  id: string;
  count: number;
  emoji: string;
  x: number; // 0-100 percentage
  y: number; // starts at 100+ (below screen)
  speed: number;
  size: number; // px
  color: string;
}

const EMOJIS = ['🍎', '⭐', '🐟', '🎈', '🦋', '🌸', '🍊', '🐱'];

// Palet warna kids-friendly yang harmonis (tidak terlalu banyak warna acak)
const COLOR_PALETTE = [
  'from-pink-300 to-rose-400',
  'from-purple-300 to-violet-400',
  'from-sky-300 to-blue-400',
  'from-cyan-300 to-teal-400',
  'from-amber-300 to-orange-400',
];

let idCounter = 0;

export function generateRandomTarget(level: number): number {
  if (level === 1) return Math.floor(Math.random() * 3) + 1; // 1-3
  if (level === 2) return Math.floor(Math.random() * 5) + 1; // 1-5
  return Math.floor(Math.random() * 10) + 1; // 1-10
}

export function generateBubbleData(target: number, level: number): BubbleData[] {
  const bubbleCount = level === 1 ? 3 : level === 2 ? 4 : 5;
  const bubbles: BubbleData[] = [];

  // Pilih satu emoji untuk semua bubble di ronde ini → konsisten
  const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

  // Acak urutan warna palette agar variatif tapi tetap dari palette terbatas
  const shuffledColors = [...COLOR_PALETTE].sort(() => Math.random() - 0.5);

  // Pastikan satu bubble punya jawaban benar
  const correctIndex = Math.floor(Math.random() * bubbleCount);

  for (let i = 0; i < bubbleCount; i++) {
    let count: number;
    if (i === correctIndex) {
      count = target;
    } else {
      do {
        count = generateRandomTarget(level);
      } while (count === target);
    }

    const color = shuffledColors[i % shuffledColors.length];
    const baseSpeed = level === 1 ? 0.6 : level === 2 ? 0.9 : 1.2;
    const speed = baseSpeed + Math.random() * 0.4;

    bubbles.push({
      id: `bubble-${++idCounter}`,
      count,
      emoji,
      x: 10 + Math.random() * 70,
      y: 110 + i * 20,
      speed,
      size: 95 + Math.random() * 15,
      color,
    });
  }

  return bubbles;
}

export function validateAnswer(bubble: BubbleData, target: number): boolean {
  return bubble.count === target;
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
