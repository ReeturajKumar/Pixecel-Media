// Public surface of media-core. media-react is the only module outside this
// folder allowed to import from here (enforced by scripts/check-boundaries.mjs).

export type {
  MediaCoreConfig,
  MediaKind,
  MediaSrcSet,
  Photo,
  VideoFile,
  Video,
  MediaItem,
  SearchResult,
  SearchOptions,
  CuratedOptions,
} from './types';

export { MediaCoreError, AuthError, NotFoundError, NetworkError } from './errors';

export { MediaEventEmitter, createDefaultLogger } from './events';
export type { MediaEventName, MediaEventPayload, MediaEventListener } from './events';

export { RequestCache } from './cache';

export { MediaCoreClient, createMediaCore } from './client';
