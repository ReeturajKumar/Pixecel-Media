import { useEffect } from 'react';
import { useLightbox } from '../../ui';
import { useMediaActions, type MediaItem } from '../../react';

interface MediaLightboxProps {
  items: MediaItem[];
  initialIndex: number | null;
  onClose: () => void;
}

function bestMp4(item: Extract<MediaItem, { type: 'video' }>) {
  return item.files.find((f) => f.fileType === 'video/mp4') ?? item.files[0];
}

/** Renders a photo or a video, per using-components.SKILL.md's contract. */
export function MediaLightbox({ items, initialIndex, onClose }: MediaLightboxProps) {
  const { trackDownload } = useMediaActions();
  const { index, isOpen, open, getOverlayProps, getCloseButtonProps, getNextButtonProps, getPrevButtonProps } =
    useLightbox({ itemCount: items.length, onClose });

  useEffect(() => {
    if (initialIndex !== null) open(initialIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialIndex]);

  if (!isOpen || index === null) return null;
  const item = items[index];
  if (!item) return null;

  return (
    <div className="lightbox" {...getOverlayProps()}>
      <button type="button" className="lightbox__close" {...getCloseButtonProps()}>
        ×
      </button>
      <button type="button" className="lightbox__nav lightbox__nav--prev" {...getPrevButtonProps()}>
        ‹
      </button>
      <figure className="lightbox__figure">
        {item.type === 'photo' ? (
          <img src={item.src.large} alt={item.alt || `Photo by ${item.photographer}`} />
        ) : (
          <video key={item.id} src={bestMp4(item)?.link} poster={item.thumbnail} controls autoPlay />
        )}
        <figcaption>
          {item.type === 'photo' ? item.photographer : item.author}
          <button type="button" onClick={() => trackDownload(item)}>
            Download
          </button>
        </figcaption>
      </figure>
      <button type="button" className="lightbox__nav lightbox__nav--next" {...getNextButtonProps()}>
        ›
      </button>
    </div>
  );
}
