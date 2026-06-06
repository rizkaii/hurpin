// Sound utility — selalu menggunakan bahasa Indonesia
// Memilih voice Indonesia secara eksplisit agar tidak terpengaruh device language

import { getVoiceVolume } from './audioSettings';

// Cache voice Indonesia
let cachedVoice: SpeechSynthesisVoice | null = null;
let voiceLoaded = false;

// Global success sound preloaded automatically
let successAudio: HTMLAudioElement | null = null;
if (typeof window !== 'undefined') {
  successAudio = new Audio('/audio/success_sound.m4a');
  successAudio.preload = 'auto'; // Pastikan tidak delay
  successAudio.load();
}

/** Cari dan cache voice Indonesia */
function getIndonesianVoice(): SpeechSynthesisVoice | null {
  if (voiceLoaded) return cachedVoice;
  if (!('speechSynthesis' in window)) return null;

  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Prioritas: cari voice dengan lang id-ID
  cachedVoice = voices.find((v) => v.lang === 'id-ID') ??
    voices.find((v) => v.lang.startsWith('id')) ??
    voices.find((v) => v.lang === 'ms-MY') ?? // Malay sebagai fallback terdekat
    null;

  voiceLoaded = true;
  return cachedVoice;
}

// Load voices saat tersedia (beberapa browser load async)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = () => {
    voiceLoaded = false;
    getIndonesianVoice();
  };
}

/** Buat utterance dengan voice Indonesia yang benar */
function createUtterance(text: string, rate = 0.8, pitch = 1.2): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = rate;
  utterance.pitch = pitch;
  utterance.volume = getVoiceVolume() / 100;

  // Set voice Indonesia secara eksplisit
  const voice = getIndonesianVoice();
  if (voice) {
    utterance.voice = voice;
  }

  return utterance;
}

/** Cancel speech yang sedang berjalan */
export function cancelSpeech(): void {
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

export function playSuccessSound(): void {
  if (successAudio) {
    successAudio.currentTime = 0;
    successAudio.volume = getVoiceVolume() / 100;
    successAudio.play().catch(() => {});
  }
}

export function speakLetter(text: string): void {
  if ('speechSynthesis' in window) {
    cancelSpeech();
    const utterance = createUtterance(text, 0.8, 1.2);
    speechSynthesis.speak(utterance);
  }
}

export function speakWord(word: string): void {
  if ('speechSynthesis' in window) {
    cancelSpeech();
    const utterance = createUtterance(word, 0.7, 1.1);
    speechSynthesis.speak(utterance);
  }
}

/** Speak kalimat panjang (untuk instruksi game) */
export function speakSentence(text: string): void {
  if ('speechSynthesis' in window) {
    cancelSpeech();
    const utterance = createUtterance(text, 0.8, 1.2);
    speechSynthesis.speak(utterance);
  }
}
