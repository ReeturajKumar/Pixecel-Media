import { useGrid } from '../../ui';
import { useMediaActions, type MediaItem } from '../../react';

interface MediaGridProps {
  items: MediaItem[];
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onOpenItem: (index: number) => void;
}

function thumbnailFor(item: MediaItem): string {
  return item.type === 'photo' ? item.src.medium : item.thumbnail;
}

function creditFor(item: MediaItem): string {
  return item.type === 'photo' ? item.photographer : item.author;
}

function altFor(item: MediaItem): string {
  return item.type === 'photo' ? item.alt || `Photo by ${item.photographer}` : `Video by ${item.author}`;
}

/** Renders whatever kind of MediaItem it's given — photo or video thumbnail. */
export function MediaGrid({ items, loading, hasMore, onLoadMore, onOpenItem }: MediaGridProps) {
  const { getGridProps, getItemProps, getLoadMoreTriggerProps } = useGrid({ hasMore, loading, onLoadMore });
  const { trackView } = useMediaActions();

  return (
    <div>
      <ul className="media-grid" {...getGridProps()}>
        {items.map((item, index) => (
          <li key={item.id} className="media-grid__item" {...getItemProps(index)}>
            <button
              type="button"
              className="media-grid__button"
              onClick={() => {
                trackView(item);
                onOpenItem(index);
              }}
            >
              <img src={thumbnailFor(item)} alt={altFor(item)} loading="lazy" />
              {item.type === 'video' && (
                <span className="media-grid__play" aria-hidden="true">
                  ▶
                </span>
              )}
              <span className="media-grid__credit">{creditFor(item)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div {...getLoadMoreTriggerProps()} />
      {loading && <p className="media-grid__status">Loading…</p>}
      {!loading && !hasMore && items.length > 0 && <p className="media-grid__status">That's everything.</p>}
      {!loading && items.length === 0 && <p className="media-grid__status">No results yet.</p>}
    </div>
  );
}
