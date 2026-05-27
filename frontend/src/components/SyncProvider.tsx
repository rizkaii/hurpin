'use client';

import { useEffect } from 'react';
import { getToken, getActiveChildId } from '@/lib/auth';
import { startSession } from '@/lib/progress';
import { initChildAutoSync, stopChildAutoSync, triggerSync } from '@/lib/sync';

/**
 * SyncProvider initializes auto-sync when a child session is active.
 * It also tracks session duration and syncs on page unload.
 * Place this in the root layout to enable background syncing.
 */
export default function SyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const token = getToken();
    const childId = getActiveChildId();

    if (token && childId) {
      // Start session timer
      startSession();
      // Initialize auto-sync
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

      return () => {
        stopChildAutoSync();
        window.removeEventListener('beforeunload', handleBeforeUnload);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, []);

  return <>{children}</>;
}
