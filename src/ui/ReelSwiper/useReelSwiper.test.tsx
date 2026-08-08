import { describe, it, expect, beforeEach } from 'vitest';
import { render, act, screen } from '@testing-library/react';
import { useReelSwiper } from './useReelSwiper';
import { installIntersectionObserverMock } from '../../test-utils/intersectionObserverMock';

function TestReel({ count }: { count: number }) {
  const { getContainerProps, getItemProps, activeIndex } = useReelSwiper(count);
  return (
    <div {...getContainerProps()} data-testid="container">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} {...getItemProps(i)} data-testid={`item-${i}`} />
      ))}
      <output data-testid="active-index">{activeIndex}</output>
    </div>
  );
}

describe('useReelSwiper', () => {
  let io: ReturnType<typeof installIntersectionObserverMock>;

  beforeEach(() => {
    io = installIntersectionObserverMock();
  });

  it('starts with the first item active', () => {
    render(<TestReel count={3} />);
    expect(screen.getByTestId('active-index').textContent).toBe('0');
  });

  it('updates the active index to whichever item becomes visible', () => {
    render(<TestReel count={3} />);
    const item1 = screen.getByTestId('item-1');

    act(() => {
      io.trigger([{ isIntersecting: true, intersectionRatio: 0.9, target: item1 }]);
    });

    expect(screen.getByTestId('active-index').textContent).toBe('1');
  });

  it('picks the entry with the highest intersection ratio among several candidates', () => {
    render(<TestReel count={3} />);
    const item0 = screen.getByTestId('item-0');
    const item2 = screen.getByTestId('item-2');

    act(() => {
      io.trigger([
        { isIntersecting: true, intersectionRatio: 0.4, target: item0 },
        { isIntersecting: true, intersectionRatio: 0.95, target: item2 },
      ]);
    });

    expect(screen.getByTestId('active-index').textContent).toBe('2');
  });

  it('ignores entries that are not intersecting', () => {
    render(<TestReel count={3} />);
    const item1 = screen.getByTestId('item-1');

    act(() => {
      io.trigger([{ isIntersecting: false, intersectionRatio: 1, target: item1 }]);
    });

    expect(screen.getByTestId('active-index').textContent).toBe('0');
  });

  it('marks only the active item with data-active="true"', () => {
    render(<TestReel count={2} />);
    const item1 = screen.getByTestId('item-1');

    act(() => {
      io.trigger([{ isIntersecting: true, intersectionRatio: 1, target: item1 }]);
    });

    expect(item1.getAttribute('data-active')).toBe('true');
    expect(screen.getByTestId('item-0').getAttribute('data-active')).toBe('false');
  });
});
