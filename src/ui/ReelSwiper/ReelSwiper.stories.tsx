import type { Meta, StoryObj } from '@storybook/react-vite';
import { useReelSwiper } from './useReelSwiper';

const COLORS = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#588157'];

function ReelDemo() {
  const { getContainerProps, getItemProps, activeIndex } = useReelSwiper(COLORS.length);

  return (
    <div>
      {/* Scroll-snap CSS is the consumer's job — useReelSwiper only tracks
          which item is most visible via IntersectionObserver. */}
      <div
        {...getContainerProps()}
        style={{
          height: 320,
          width: 200,
          overflowY: 'auto',
          scrollSnapType: 'y mandatory',
          borderRadius: 8,
          border: '1px solid #ddd',
        }}
      >
        {COLORS.map((color, i) => (
          <div
            key={color}
            {...getItemProps(i)}
            style={{
              height: 320,
              scrollSnapAlign: 'start',
              background: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            Item {i + 1}
          </div>
        ))}
      </div>
      <p style={{ fontSize: 12, color: '#888' }}>Active index: {activeIndex}. Scroll inside the box.</p>
    </div>
  );
}

const meta: Meta<typeof ReelDemo> = {
  title: 'media-ui-react/Reel Swiper (useReelSwiper)',
  component: ReelDemo,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof ReelDemo>;

export const ActiveItemDetection: Story = { render: () => <ReelDemo /> };
