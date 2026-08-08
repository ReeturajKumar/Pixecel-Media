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

  // id/kind changed — reset synchronously during render (see useSearch for
  // the same pattern) rather than via setState at the top of the effect.
  const itemKey = `${kind}:${id ?? ''}`;
  const [prevItemKey, setPrevItemKey] = useState(itemKey);
  if (itemKey !== prevItemKey) {
    setPrevItemKey(itemKey);
    setItem(null);
    setError(null);
  }

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- signals fetch-start; see useSearch for why.
    setLoading(true);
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
