import { useCallback, useState } from 'react';
import { useSearch, useMediaEvents, type MediaKind, type MediaEventPayload } from '../react';
import { SearchBar } from './components/SearchBar';
import { MediaGrid } from './components/MediaGrid';
import { MediaLightbox } from './components/MediaLightbox';
import { ReelsView } from './components/ReelsView';
import { ActivityLog, type ActivityEntry } from './components/ActivityLog';

type ViewMode = 'grid' | 'reels';

// This file is the only place in the repo that imports both media-react
// (data/auth/events) and media-ui-react (display) and wires one to the other.
export function App() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<MediaKind>('photos');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);

  const { items, loading, error, hasMore, loadMore } = useSearch({ query, kind });

  // App-level subscription — separate from media-core's default console
  // logger, feeding a small "recent activity" panel instead.
  const recordActivity = useCallback(
    (event: string) => (payload: MediaEventPayload) => {
      setActivity((prev) => [{ event, payload, at: Date.now() }, ...prev].slice(0, 5));
    },
    []
  );
  useMediaEvents('view', recordActivity('view'));
  useMediaEvents('download', recordActivity('download'));

  const showReels = kind === 'videos' && viewMode === 'reels';

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pexels Media Browser</h1>
        <p>media-react + media-ui-react, wired together in the one place that's allowed to import both.</p>
      </header>

      <SearchBar query={query} kind={kind} onQueryChange={setQuery} onKindChange={setKind} />

      {kind === 'videos' && (
        <div className="view-toggle" role="radiogroup" aria-label="Video view">
          <button type="button" aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}>
            Grid
          </button>
          <button type="button" aria-pressed={viewMode === 'reels'} onClick={() => setViewMode('reels')}>
            Reels
          </button>
        </div>
      )}

      {error && <p className="app-error">Something went wrong: {error.message}</p>}

      {showReels ? (
        <ReelsView items={items} loading={loading} hasMore={hasMore} onLoadMore={loadMore} />
      ) : (
        <>
          <MediaGrid
            items={items}
            loading={loading}
            hasMore={hasMore}
            onLoadMore={loadMore}
            onOpenItem={setLightboxIndex}
          />
          <MediaLightbox items={items} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
        </>
      )}

      <ActivityLog entries={activity} />
    </div>
  );
}
