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

  // query/kind changed — start over from page 1.
  useEffect(() => {
    setItems([]);
    setPage(1);
    setNextPage(1);
    setError(null);
  }, [query, kind]);

  useEffect(() => {
    if (nextPage === null) return;
    const id = ++requestId.current;
    setLoading(true);

    const request = query ? client.search({ query, page, perPage, kind }) : client.curated({ page, perPage, kind });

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
  }, [client, query, kind, page, perPage]);

  const loadMore = useCallback(() => {
    if (nextPage !== null && !loading) setPage(nextPage);
  }, [nextPage, loading]);

  return { items, loading, error, hasMore: nextPage !== null, loadMore };
}
