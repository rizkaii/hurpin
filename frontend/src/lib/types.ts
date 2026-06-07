export type Letter = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l' | 'm' | 'n' | 'o' | 'p' | 'q' | 'r' | 's' | 't' | 'u' | 'v' | 'w' | 'x' | 'y' | 'z';

export type LetterCategory = 'vowel' | 'consonant';

export interface LetterData {
  letter: Letter;
  image: string;
  sound: string;
  word: string;
  wordImage: string;
  category: LetterCategory;
}

export interface GameProgress {
  lettersLearned: Letter[];
  lettersTraced: Letter[];
  numbersTraced: string[];  // digits '0'-'9' that have been traced
  quizCorrect: number;
  quizTotal: number;
  stars: number;
}

export interface QuizQuestion {
  letter: Letter;
  options: Letter[];
  correctAnswer: Letter;
  wordImage: string;
  word: string;
}
