'use client';

import { useState, useEffect, useRef } from 'react';
import { getMusicVolume } from '@/lib/audioSettings';

// Singleton audio instance — persists across page navigations
let globalAudio: HTMLAudioElement | null = null;

function getAudio(): HTMLAudioElement {
  if (!globalAudio) {
    globalAudio = new Audio();
    globalAudio.loop = true;
    globalAudio.volume = getMusicVolume() / 100;
    // Streaming: preload metadata only, load audio data progressively as it plays
    globalAudio.preload = 'none';
    globalAudio.src = '/audio/backsound.mp3';
  }
  return globalAudio;
}

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const hasAutoPlayed = useRef(false);

  useEffect(() => {
    setReady(true);
    const audio = getAudio();

    // Apply saved volume
    audio.volume = getMusicVolume() / 100;

    // Sync state with actual audio state
    setIsPlaying(!audio.paused);

    // Try autoplay on first visit
    if (!hasAutoPlayed.current) {
      hasAutoPlayed.current = true;
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }

    // Listen for play/pause events
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    // Listen for volume change events from settings
    const onVolumeChange = (e: Event) => {
      const vol = (e as CustomEvent).detail;
      audio.volume = vol / 100;
    };
    window.addEventListener('hurpin-music-volume', onVolumeChange);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      window.removeEventListener('hurpin-music-volume', onVolumeChange);
    };
  }, []);

  const toggleMusic = () => {
    const audio = getAudio();
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  if (!ready) return null;

  return (
    <button
      onClick={toggleMusic}
      className="fixed bottom-4 right-4 z-50 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90 hover:scale-105 border-2"
      style={{
        background: isPlaying
          ? 'linear-gradient(135deg, #7c3aed, #6d28d9)'
          : 'linear-gradient(135deg, #6b7280, #4b5563)',
        borderColor: isPlaying ? '#a78bfa' : '#9ca3af',
        boxShadow: isPlaying
          ? '0 4px 0 #4c1d95, 0 8px 20px rgba(124,58,237,0.3)'
          : '0 4px 0 #374151',
      }}
      title={isPlaying ? 'Pause musik' : 'Play musik'}
    >
      {isPlaying ? (
        // Pause icon
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      ) : (
        // Play icon
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
    </button>
  );
}
