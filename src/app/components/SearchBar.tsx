import type { MediaKind } from '../../react';

interface SearchBarProps {
  query: string;
  kind: MediaKind;
  onQueryChange: (query: string) => void;
  onKindChange: (kind: MediaKind) => void;
}

export function SearchBar({ query, kind, onQueryChange, onKindChange }: SearchBarProps) {
  return (
    <form className="search-bar" onSubmit={(e) => e.preventDefault()}>
      <input
        type="search"
        value={query}
        placeholder="Search Pexels… (empty = browse curated)"
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label="Search media"
      />
      <div className="kind-toggle" role="radiogroup" aria-label="Media type">
        <button type="button" aria-pressed={kind === 'photos'} onClick={() => onKindChange('photos')}>
          Photos
        </button>
        <button type="button" aria-pressed={kind === 'videos'} onClick={() => onKindChange('videos')}>
          Videos
        </button>
      </div>
    </form>
  );
}
