'use client';

/**
 * Global background video — rendered once in layout.
 * Uses preload="none" for lazy loading, streams progressively.
 * Persists across page navigations (no re-download).
 */
export default function BackgroundVideo() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="none"
        className="w-full h-full object-cover object-bottom"
      >
        <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
