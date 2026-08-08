import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

export interface UseGridOptions {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  /** Distance from the sentinel at which the next page is triggered. */
  rootMargin?: string;
}

/**
 * Headless infinite-scroll grid. Doesn't know what a "media item" is — it
 * only tracks a sentinel element and calls onLoadMore() when it's near the
 * viewport. Ships no markup and no styles; wire the prop-getters onto your own.
 */
export function useGrid({ hasMore, loading, onLoadMore, rootMargin = '200px' }: UseGridOptions) {
  const sentinelRef = useRef<HTMLElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  useLayoutEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  });

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loading) onLoadMoreRef.current();
      },
      { rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, rootMargin]);

  const getGridProps = useCallback(() => ({ role: 'list' as const }), []);

  const getItemProps = useCallback(
    (index: number) => ({ role: 'listitem' as const, 'data-grid-index': index }),
    []
  );

  const getLoadMoreTriggerProps = useCallback(
    () => ({
      ref: (node: HTMLElement | null) => {
        sentinelRef.current = node;
      },
      'aria-hidden': true as const,
    }),
    []
  );

  return { getGridProps, getItemProps, getLoadMoreTriggerProps };
}
