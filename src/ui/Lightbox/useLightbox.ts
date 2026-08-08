import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseLightboxOptions {
  itemCount: number;
  onClose?: () => void;
}

/**
 * Headless lightbox: open/close state, active index, keyboard nav
 * (Escape / ArrowLeft / ArrowRight), and focus return to the trigger on
 * close. Doesn't know what's inside the lightbox — that's the consumer's job.
 */
export function useLightbox({ itemCount, onClose }: UseLightboxOptions) {
  const [index, setIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((i: number, trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setIndex(i);
  }, []);

  const close = useCallback(() => {
    setIndex(null);
    onClose?.();
    triggerRef.current?.focus?.();
  }, [onClose]);

  const next = useCallback(() => {
    setIndex((i) => (i === null ? i : Math.min(i + 1, itemCount - 1)));
  }, [itemCount]);

  const prev = useCallback(() => {
    setIndex((i) => (i === null ? i : Math.max(i - 1, 0)));
  }, []);

  useEffect(() => {
    if (index === null) return;
    containerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, close, next, prev]);

  const getOverlayProps = useCallback(
    () => ({
      role: 'dialog' as const,
      'aria-modal': true as const,
      ref: (node: HTMLElement | null) => {
        containerRef.current = node;
      },
      tabIndex: -1,
    }),
    []
  );

  const getCloseButtonProps = useCallback(() => ({ onClick: close, 'aria-label': 'Close' }), [close]);

  const getNextButtonProps = useCallback(
    () => ({ onClick: next, 'aria-label': 'Next item', disabled: index === null || index >= itemCount - 1 }),
    [next, index, itemCount]
  );

  const getPrevButtonProps = useCallback(
    () => ({ onClick: prev, 'aria-label': 'Previous item', disabled: index === null || index <= 0 }),
    [prev, index]
  );

  return {
    index,
    isOpen: index !== null,
    open,
    close,
    next,
    prev,
    getOverlayProps,
    getCloseButtonProps,
    getNextButtonProps,
    getPrevButtonProps,
  };
}
