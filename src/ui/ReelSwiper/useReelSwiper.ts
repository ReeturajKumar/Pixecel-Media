import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Headless vertical reel: tracks which item is most visible inside the
 * scroll container. Ships no CSS — the consumer applies
 * `scroll-snap-type: y mandatory` (container) and `scroll-snap-align: start`
 * (items) themselves; this hook only observes and reports the active index.
 */
export function useReelSwiper(itemCount: number) {
  const containerRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    itemRefs.current.length = itemCount;
  }, [itemCount]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;
        const idx = itemRefs.current.findIndex((el) => el === mostVisible.target);
        if (idx !== -1) setActiveIndex(idx);
      },
      { root: container, threshold: [0.6] }
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [itemCount]);

  const getContainerProps = useCallback(
    () => ({
      ref: (node: HTMLElement | null) => {
        containerRef.current = node;
      },
      'data-reel-container': true as const,
    }),
    []
  );

  const getItemProps = useCallback(
    (index: number) => ({
      ref: (el: HTMLElement | null) => {
        itemRefs.current[index] = el;
      },
      'data-reel-item': true as const,
      'data-active': index === activeIndex,
    }),
    [activeIndex]
  );

  return { activeIndex, getContainerProps, getItemProps };
}
