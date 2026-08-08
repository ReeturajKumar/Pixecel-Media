import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useGrid } from './useGrid';

// The demo data below is entirely fake — colored tiles, not Pexels photos —
// proving media-ui-react doesn't know Pexels or media-core exist. Real apps
// wire real data in at the app layer (see src/app/components/MediaGrid.tsx).
interface DemoItem {
  id: string;
  color: string;
  label: string;
}

function makeItems(page: number, count = 12): DemoItem[] {
  return Array.from({ length: count }, (_, i) => {
    const n = (page - 1) * count + i;
    return { id: String(n), color: `hsl(${(n * 47) % 360} 70% 55%)`, label: `Item ${n + 1}` };
  });
}

function GridDemo() {
  const [items, setItems] = useState<DemoItem[]>(() => makeItems(1));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const hasMore = page < 4;

  const onLoadMore = () => {
    setLoading(true);
    setTimeout(() => {
      const next = page + 1;
      setItems((prev) => [...prev, ...makeItems(next)]);
      setPage(next);
      setLoading(false);
    }, 400);
  };

  const { getGridProps, getItemProps, getLoadMoreTriggerProps } = useGrid({ hasMore, loading, onLoadMore });

  return (
    <div>
      <ul
        {...getGridProps()}
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
          gap: 8,
        }}
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            {...getItemProps(index)}
            style={{
              background: item.color,
              height: 80,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 12,
            }}
          >
            {item.label}
          </li>
        ))}
      </ul>
      <div {...getLoadMoreTriggerProps()} />
      <p style={{ textAlign: 'center', fontSize: 12, color: '#888' }}>
        {loading ? 'Loading…' : hasMore ? 'Scroll to load more' : 'End of list'}
      </p>
    </div>
  );
}

const meta: Meta<typeof GridDemo> = {
  title: 'media-ui-react/Grid (useGrid)',
  component: GridDemo,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof GridDemo>;

export const InfiniteScroll: Story = { render: () => <GridDemo /> };
