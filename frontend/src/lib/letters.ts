import { Letter, LetterCategory, LetterData, QuizQuestion } from './types';
import assetsConfig from '@/config/assets.json';

const VOWELS: Letter[] = ['a', 'i', 'u', 'e', 'o'];

export function getLetterCategory(letter: Letter): LetterCategory {
  return VOWELS.includes(letter) ? 'vowel' : 'consonant';
}

export function getAllLetters(): LetterData[] {
  return Object.entries(assetsConfig.letters).map(([key, value]) => ({
    letter: key as Letter,
    image: value.image,
    sound: value.sound,
    word: value.word,
    wordImage: value.wordImage,
    category: getLetterCategory(key as Letter),
  }));
}

export function getLetterData(letter: Letter): LetterData {
  const data = assetsConfig.letters[letter];
  return {
    letter,
    image: data.image,
    sound: data.sound,
    word: data.word,
    wordImage: data.wordImage,
    category: getLetterCategory(letter),
  };
}

export function getVowels(): LetterData[] {
  return getAllLetters().filter((l) => l.category === 'vowel');
}

export function getConsonants(): LetterData[] {
  return getAllLetters().filter((l) => l.category === 'consonant');
}

export function generateQuizQuestion(targetLetter: Letter): QuizQuestion {
  const allLetters = getAllLetters();
  const target = getLetterData(targetLetter);

  // Get 2 random wrong options (total 3 options to match reference design)
  const wrongOptions = allLetters
    .filter((l) => l.letter !== targetLetter)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((l) => l.letter);

  // Combine and shuffle options
  const options = [...wrongOptions, targetLetter].sort(() => Math.random() - 0.5);

  return {
    letter: targetLetter,
    options,
    correctAnswer: targetLetter,
    wordImage: target.wordImage,
    word: target.word,
  };
}
