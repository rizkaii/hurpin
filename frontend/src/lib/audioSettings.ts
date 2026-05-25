// Audio settings utility — persists volume preferences

const MUSIC_VOLUME_KEY = 'hurpin_music_volume';
const VOICE_VOLUME_KEY = 'hurpin_voice_volume';

export function getMusicVolume(): number {
  if (typeof window === 'undefined') return 30;
  try {
    const val = localStorage.getItem(MUSIC_VOLUME_KEY);
    if (val === null) return 30;
    return Math.max(0, Math.min(100, parseInt(val, 10)));
  } catch {
    return 30;
  }
}

export function setMusicVolume(vol: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUSIC_VOLUME_KEY, String(Math.max(0, Math.min(100, vol))));
  // Dispatch event so MusicPlayer can react
  window.dispatchEvent(new CustomEvent('hurpin-music-volume', { detail: vol }));
}

export function getVoiceVolume(): number {
  if (typeof window === 'undefined') return 80;
  try {
    const val = localStorage.getItem(VOICE_VOLUME_KEY);
    if (val === null) return 80;
    return Math.max(0, Math.min(100, parseInt(val, 10)));
  } catch {
    return 80;
  }
}

export function setVoiceVolume(vol: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(VOICE_VOLUME_KEY, String(Math.max(0, Math.min(100, vol))));
}
