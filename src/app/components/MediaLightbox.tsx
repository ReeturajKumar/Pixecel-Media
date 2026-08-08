import { useEffect } from 'react';
import { useLightbox } from '../../ui';
import { useMediaActions, type MediaItem } from '../../react';
import { downloadFile } from '../lib/downloadFile';

interface MediaLightboxProps {
  items: MediaItem[];
  initialIndex: number | null;
  onClose: () => void;
}

function bestMp4(item: Extract<MediaItem, { type: 'video' }>) {
  return item.files.find((f) => f.fileType === 'video/mp4') ?? item.files[0];
}

/** File to actually fetch/save, and the name to save it as. */
function downloadTargetFor(item: MediaItem): { url: string; filename: string } {
  if (item.type === 'photo') {
    return {
      url: item.src.original,
      filename: `pexels-${item.photographer.replace(/\s+/g, '-').toLowerCase()}-${item.id}.jpg`,
    };
  }
  const file = bestMp4(item);
  return {
    url: file?.link ?? item.thumbnail,
    filename: `pexels-${item.author.replace(/\s+/g, '-').toLowerCase()}-${item.id}.mp4`,
  };
}

/** Renders a photo or a video, per using-components.SKILL.md's contract. */
export function MediaLightbox({ items, initialIndex, onClose }: MediaLightboxProps) {
  const { trackDownload } = useMediaActions();
  const {
    index,
    isOpen,
    open,
    getOverlayProps,
    getCloseButtonProps,
    getNextButtonProps,
    getPrevButtonProps,
  } = useLightbox({ itemCount: items.length, onClose });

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
          <button
            type="button"
            onClick={() => {
              trackDownload(item); // SDK activity event — analytics only
              const { url, filename } = downloadTargetFor(item);
              void downloadFile(url, filename); // the actual file save
            }}
          >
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
