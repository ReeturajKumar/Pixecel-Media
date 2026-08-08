import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MediaProvider, useMediaEvents, useMediaCoreClient } from '.';
import type { MediaItem } from '../core';

function wrapper({ children }: { children: ReactNode }) {
  return <MediaProvider config={{ apiKey: 'test-key' }}>{children}</MediaProvider>;
}

const fakePhoto = { type: 'photo', id: '1' } as unknown as MediaItem;

describe('useMediaEvents', () => {
  it('invokes the handler when the SDK emits the subscribed event', () => {
    const handler = vi.fn();
    const { result } = renderHook(
      () => {
        useMediaEvents('view', handler);
        return useMediaCoreClient();
      },
      { wrapper }
    );

    act(() => {
      result.current.trackView(fakePhoto);
    });

    expect(handler).toHaveBeenCalledWith({ itemId: '1', kind: 'photos' });
  });

  it('does not invoke the handler for a different event name', () => {
    const handler = vi.fn();
    const { result } = renderHook(
      () => {
        useMediaEvents('download', handler);
        return useMediaCoreClient();
      },
      { wrapper }
    );

    act(() => {
      result.current.trackView(fakePhoto);
    });

    expect(handler).not.toHaveBeenCalled();
  });

  it('keeps using the latest handler without resubscribing on every render', () => {
    let renderCount = 0;
    const seen: string[] = [];

    const { result, rerender } = renderHook(
      ({ tag }: { tag: string }) => {
        renderCount += 1;
        useMediaEvents('view', () => seen.push(tag));
        return useMediaCoreClient();
      },
      { wrapper, initialProps: { tag: 'first' } }
    );

    rerender({ tag: 'second' });

    act(() => {
      result.current.trackView(fakePhoto);
    });

    expect(renderCount).toBe(2);
    expect(seen).toEqual(['second']);
  });
});
