// Public surface of media-react. The app is the only module outside this
// folder allowed to import it (alongside media-ui-react). Re-exports the
// core types the app needs so the app never has to reach into media-core
// directly — dependency rule: app -> wrappers -> core.

export { MediaProvider, useMediaCoreClient } from './MediaProvider';
export type { MediaProviderProps } from './MediaProvider';

export { useSearch } from './useSearch';
export type { UseSearchOptions, UseSearchResult } from './useSearch';

export { useMediaItem } from './useMediaItem';
export type { UseMediaItemResult } from './useMediaItem';

export { useMediaEvents } from './useMediaEvents';

export { useMediaActions } from './useMediaActions';
export type { UseMediaActionsResult } from './useMediaActions';

export type {
  MediaCoreConfig,
  MediaItem,
  Photo,
  Video,
  VideoFile,
  MediaKind,
  SearchResult,
  MediaEventName,
  MediaEventPayload,
} from '../core';
export { AuthError, NotFoundError, NetworkError, MediaCoreError } from '../core';
