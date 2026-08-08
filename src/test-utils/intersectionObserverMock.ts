import { vi } from 'vitest';

/**
 * jsdom doesn't implement IntersectionObserver. This installs a minimal,
 * controllable stand-in so headless hooks that observe elements (Grid's
 * load-more sentinel, Reel Swiper's active-item detection) can be unit
 * tested without a real browser — call `trigger()` to fire the callback
 * the hook registered, as if the browser had reported an intersection.
 */
export function installIntersectionObserverMock() {
  let currentCallback: IntersectionObserverCallback | null = null;

  class MockIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin: string = '';
    readonly thresholds: ReadonlyArray<number> = [];

    constructor(callback: IntersectionObserverCallback) {
      currentCallback = callback;
    }

    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

  return {
    trigger(entries: Array<Partial<IntersectionObserverEntry>>) {
      currentCallback?.(entries as IntersectionObserverEntry[], new MockIntersectionObserver(() => {}));
    },
  };
}
