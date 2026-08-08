import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act, screen } from '@testing-library/react';
import { useGrid, type UseGridOptions } from './useGrid';
import { installIntersectionObserverMock } from '../../test-utils/intersectionObserverMock';

function TestGrid(props: UseGridOptions) {
  const { getLoadMoreTriggerProps } = useGrid(props);
  return <div {...getLoadMoreTriggerProps()} data-testid="sentinel" />;
}

describe('useGrid', () => {
  let io: ReturnType<typeof installIntersectionObserverMock>;

  beforeEach(() => {
    io = installIntersectionObserverMock();
  });

  it('calls onLoadMore when the sentinel intersects and more items are available', () => {
    const onLoadMore = vi.fn();
    render(<TestGrid hasMore loading={false} onLoadMore={onLoadMore} />);

    act(() => {
      io.trigger([{ isIntersecting: true }]);
    });

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('does not call onLoadMore while already loading', () => {
    const onLoadMore = vi.fn();
    render(<TestGrid hasMore loading onLoadMore={onLoadMore} />);

    act(() => {
      io.trigger([{ isIntersecting: true }]);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('does not call onLoadMore once hasMore is false', () => {
    const onLoadMore = vi.fn();
    render(<TestGrid hasMore={false} loading={false} onLoadMore={onLoadMore} />);

    act(() => {
      io.trigger([{ isIntersecting: true }]);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('does not call onLoadMore when the sentinel is not intersecting', () => {
    const onLoadMore = vi.fn();
    render(<TestGrid hasMore loading={false} onLoadMore={onLoadMore} />);

    act(() => {
      io.trigger([{ isIntersecting: false }]);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('getGridProps() carries list semantics', () => {
    const onLoadMore = vi.fn();
    function Probe() {
      const { getGridProps } = useGrid({ hasMore: true, loading: false, onLoadMore });
      // Render the prop-getter's output into the DOM rather than capturing it
      // in an outer variable — mutating outer state during render is itself
      // the kind of thing react-hooks/globals flags.
      return <div data-testid="probe" data-role={getGridProps().role} />;
    }
    render(<Probe />);

    expect(screen.getByTestId('probe').getAttribute('data-role')).toBe('list');
  });
});
