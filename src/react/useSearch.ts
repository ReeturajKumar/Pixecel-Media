import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaCoreClient } from './MediaProvider';
import type { MediaItem, MediaKind } from '../core';

export interface UseSearchOptions {
  /** Empty string (or omitted) browses the curated/popular feed instead of searching. */
  query?: string;
  kind?: MediaKind;
  perPage?: number;
}

export interface UseSearchResult {
  items: MediaItem[];
  loading: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
}

/**
 * Search or browse Pexels with pagination built in. Resets and refetches
 * from page 1 whenever `query` or `kind` change; `loadMore()` appends the
 * next page onto `items`.
 */
export function useSearch({ query = '', kind = 'photos', perPage = 20 }: UseSearchOptions): UseSearchResult {
  const client = useMediaCoreClient();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1);
  const [nextPage, setNextPage] = useState<number | null>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const requestId = useRef(0);

  // query/kind changed — reset synchronously during render (React's
  // documented "adjusting state" pattern) instead of in an effect, so there's
  // no extra render showing the previous query's stale items first.
  const queryKey = `${kind}:${query}`;
  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    setItems([]);
    setPage(1);
    setNextPage(1);
    setError(null);
  }

  useEffect(() => {
    if (nextPage === null) return;
    const id = ++requestId.current;

    const request = query
      ? client.search({ query, page, perPage, kind })
      : client.curated({ page, perPage, kind });

    // Signals "a fetch just started" — the actual result state (items /
    // nextPage / error) is only ever set from the async callbacks below,
    // which is the pattern react-hooks/set-state-in-effect wants; there's no
    // cleaner way to flip `loading` on synchronously at the start of a fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    request
      .then((res) => {
        if (id !== requestId.current) return; // a newer request already landed
        setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setNextPage(res.nextPage);
      })
      .catch((err: Error) => {
        if (id === requestId.current) setError(err);
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
    // nextPage is read only as a start-of-effect guard; it's set by this same
    // effect's .then(), so including it as a dep would re-run this effect a
    // second time for the same page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, query, kind, page, perPage]);

  const loadMore = useCallback(() => {
    if (nextPage !== null && !loading) setPage(nextPage);
  }, [nextPage, loading]);

  return { items, loading, error, hasMore: nextPage !== null, loadMore };
}
