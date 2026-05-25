// Sound utility - plays audio from asset paths
// When real audio files are added, this will work automatically

import { getVoiceVolume } from './audioSettings';

// Cancel any ongoing speech before speaking new one
function cancelSpeech() {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

export async function playSound(src: string): Promise<void> {
  try {
    cancelSpeech();
    const audio = new Audio(src);
    audio.volume = getVoiceVolume() / 100;
    await audio.play();
  } catch {
    if ('speechSynthesis' in window) {
      const letter = src.split('/').pop()?.replace('.mp3', '') || '';
      speakLetter(letter);
    }
  }
}

export function speakLetter(text: string): void {
  if ('speechSynthesis' in window) {
    cancelSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.8;
    utterance.pitch = 1.2;
    utterance.volume = getVoiceVolume() / 100;
    speechSynthesis.speak(utterance);
  }
}

export function speakWord(word: string): void {
  if ('speechSynthesis' in window) {
    cancelSpeech();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'id-ID';
    utterance.rate = 0.7;
    utterance.pitch = 1.1;
    utterance.volume = getVoiceVolume() / 100;
    speechSynthesis.speak(utterance);
  }
}
