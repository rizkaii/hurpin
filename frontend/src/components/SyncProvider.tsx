'use client';

import { useEffect } from 'react';
import { getToken, getActiveChildId } from '@/lib/auth';
import { startSession } from '@/lib/progress';
import { initChildAutoSync, stopChildAutoSync, triggerSync, restoreProgressFromServer } from '@/lib/sync';
import { restoreProgressFromServer as restoreAdventureFromServer } from '@/lib/adventure/data';

/**
 * SyncProvider initializes auto-sync when a child session is active.
 * It also tracks session duration and syncs on page unload.
 * Place this in the root layout to enable background syncing.
 */
export default function SyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const token = getToken();
    const childId = getActiveChildId();

    if (!token || !childId) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    // IMPORTANT: restore the child's saved progress from the server BEFORE
    // starting auto-sync. initChildAutoSync() fires an immediate sync that
    // PUSHES local state to the server, so if we don't pull first, a fresh
    // page load (where local storage may be empty) would overwrite the
    // child's real progress on the backend with zeros.
    (async () => {
      await restoreProgressFromServer();
      // Also restore adventure (Petualangan Literasi) progress.
      await restoreAdventureFromServer();
      if (cancelled) return;

      // Start session timer
      startSession();
      // Initialize auto-sync (now safe — local reflects server)
      initChildAutoSync();

      // Sync when page is about to unload
      const handleBeforeUnload = () => {
        triggerSync();
      };

      // Sync when page becomes hidden (mobile tab switch)
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'hidden') {
          triggerSync();
        } else if (document.visibilityState === 'visible') {
          // Re-init when coming back
          initChildAutoSync();
        }
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      cleanup = () => {
        stopChildAutoSync();
        window.removeEventListener('beforeunload', handleBeforeUnload);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    })();

    return () => {
      cancelled = true;
      stopChildAutoSync();
      cleanup?.();
    };
  }, []);

  return <>{children}</>;
}
