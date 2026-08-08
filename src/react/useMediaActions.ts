import { useCallback } from 'react';
import { useMediaCoreClient } from './MediaProvider';
import type { MediaItem } from '../core';

export interface UseMediaActionsResult {
  trackView: (item: MediaItem) => void;
  trackDownload: (item: MediaItem) => void;
}

/** Fire the SDK's `view` / `download` events for a given item. */
export function useMediaActions(): UseMediaActionsResult {
  const client = useMediaCoreClient();
  const trackView = useCallback((item: MediaItem) => client.trackView(item), [client]);
  const trackDownload = useCallback((item: MediaItem) => client.trackDownload(item), [client]);
  return { trackView, trackDownload };
}
