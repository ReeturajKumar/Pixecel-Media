import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { useLightbox } from './useLightbox';

// Fake color swatches stand in for photos/videos — useLightbox never sees
// real media, only an item count and open/close/next/prev calls.
const COLORS = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#588157'];

const navBtnStyle: CSSProperties = {
  background: 'rgba(255,255,255,.15)',
  color: '#fff',
  border: 'none',
  width: 40,
  height: 40,
  borderRadius: '50%',
  cursor: 'pointer',
  fontSize: 20,
  margin: '0 16px',
};

function LightboxDemo() {
  const {
    index,
    isOpen,
    open,
    getOverlayProps,
    getCloseButtonProps,
    getNextButtonProps,
    getPrevButtonProps,
  } = useLightbox({ itemCount: COLORS.length });

  return (
    <div>
      <div style={{ display: 'flex', gap: 8 }}>
        {COLORS.map((color, i) => (
          <button
            key={color}
            onClick={() => open(i)}
            style={{
              width: 60,
              height: 60,
              background: color,
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
            aria-label={`Open item ${i + 1}`}
          />
        ))}
      </div>
      {isOpen && index !== null && (
        <div
          {...getOverlayProps()}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <button {...getPrevButtonProps()} style={navBtnStyle}>
            ‹
          </button>
          <div style={{ width: 240, height: 240, background: COLORS[index], borderRadius: 8 }} />
          <button {...getNextButtonProps()} style={navBtnStyle}>
            ›
          </button>
          <button
            {...getCloseButtonProps()}
            style={{ ...navBtnStyle, position: 'absolute', top: 20, right: 20 }}
          >
            ×
          </button>
        </div>
      )}
      <p style={{ fontSize: 12, color: '#888' }}>Click a swatch, then try Escape / ArrowLeft / ArrowRight.</p>
    </div>
  );
}

const meta: Meta<typeof LightboxDemo> = {
  title: 'media-ui-react/Lightbox (useLightbox)',
  component: LightboxDemo,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof LightboxDemo>;

export const KeyboardAndFocus: Story = { render: () => <LightboxDemo /> };
