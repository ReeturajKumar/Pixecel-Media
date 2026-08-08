import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLightbox } from './useLightbox';

describe('useLightbox', () => {
  it('starts closed', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));
    expect(result.current.isOpen).toBe(false);
    expect(result.current.index).toBeNull();
  });

  it('open(i) sets isOpen and the active index', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));
    act(() => result.current.open(1));

    expect(result.current.isOpen).toBe(true);
    expect(result.current.index).toBe(1);
  });

  it('prev()/next() clamp at the array bounds instead of going out of range', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));

    act(() => result.current.open(0));
    act(() => result.current.prev());
    expect(result.current.index).toBe(0);

    act(() => result.current.open(2));
    act(() => result.current.next());
    expect(result.current.index).toBe(2);
  });

  it('Escape closes and calls onClose', () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useLightbox({ itemCount: 3, onClose }));
    act(() => result.current.open(0));

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    expect(result.current.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ArrowRight/ArrowLeft navigate while open', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));
    act(() => result.current.open(0));

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });
    expect(result.current.index).toBe(1);

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    });
    expect(result.current.index).toBe(0);
  });

  it('keyboard nav is inert while closed', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });

    expect(result.current.index).toBeNull();
  });

  it('getPrevButtonProps()/getNextButtonProps() disable at the bounds', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));

    act(() => result.current.open(0));
    expect(result.current.getPrevButtonProps().disabled).toBe(true);
    expect(result.current.getNextButtonProps().disabled).toBe(false);

    act(() => result.current.open(2));
    expect(result.current.getNextButtonProps().disabled).toBe(true);
  });

  it('getOverlayProps() carries the dialog contract', () => {
    const { result } = renderHook(() => useLightbox({ itemCount: 3 }));
    const overlayProps = result.current.getOverlayProps();

    expect(overlayProps.role).toBe('dialog');
    expect(overlayProps['aria-modal']).toBe(true);
  });
});
