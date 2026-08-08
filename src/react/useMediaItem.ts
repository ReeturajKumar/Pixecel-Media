import { useEffect, useState } from 'react';
import { useMediaCoreClient } from './MediaProvider';
import type { MediaItem, MediaKind } from '../core';

export interface UseMediaItemResult {
  item: MediaItem | null;
  loading: boolean;
  error: Error | null;
}

/** Fetch a single photo or video by id. Pass `null` to skip fetching. */
export function useMediaItem(id: string | null, kind: MediaKind = 'photos'): UseMediaItemResult {
  const client = useMediaCoreClient();
  const [item, setItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) {
      setItem(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    client
      .getById(id, kind)
      .then((res) => {
        if (!cancelled) setItem(res);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [client, id, kind]);

  return { item, loading, error };
}
