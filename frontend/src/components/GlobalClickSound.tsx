'use client';

import { useEffect } from 'react';

export default function GlobalClickSound() {
  useEffect(() => {
    // Only works in browser
    if (typeof window === 'undefined') return;

    // Load audio once to avoid performance hit on every click
    const clickAudio = new Audio('/audio/pop_up.mp3');
    clickAudio.preload = 'auto';

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Check if the clicked element or its parent is an interactive button/link
      const isInteractive = target.closest('button, a, [role="button"], input[type="button"], input[type="submit"]');

      if (isInteractive) {
        // Reset current time to 0 so spam clicking restarts the audio instead of overlapping
        clickAudio.currentTime = 0;
        clickAudio.play().catch(() => {
          // Browser might block audio play if user hasn't interacted with the document
          // We silently catch this to prevent console errors
        });
      }
    };

    // Attach to the document to catch all clicks globally
    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return null;
}
