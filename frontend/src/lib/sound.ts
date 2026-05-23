// Sound utility - plays audio from asset paths
// When real audio files are added, this will work automatically

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

export async function playSound(src: string): Promise<void> {
  try {
    const audio = new Audio(src);
    await audio.play();
  } catch {
    // Fallback: use Web Speech API for letter pronunciation
    if ('speechSynthesis' in window) {
      const letter = src.split('/').pop()?.replace('.mp3', '') || '';
      speakLetter(letter);
    }
  }
}

export function speakLetter(text: string): void {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.8;
    utterance.pitch = 1.2;
    speechSynthesis.speak(utterance);
  }
}

export function speakWord(word: string): void {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'id-ID';
    utterance.rate = 0.7;
    utterance.pitch = 1.1;
    speechSynthesis.speak(utterance);
  }
}
