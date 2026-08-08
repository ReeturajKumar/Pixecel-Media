// media-core is pure TypeScript. Nothing in this folder imports React, the
// DOM, or React Native — that's what keeps it portable to a CLI, a server,
// or any future UI with zero changes.

export interface MediaCoreConfig {
  /** Pexels API key. Get one free at https://www.pexels.com/api/ */
  apiKey: string;
  /** Override the Pexels base URL — mainly useful for tests. */
  baseUrl?: string;
  /** How long a cached response stays fresh, in ms. Defaults to 60s. */
  cacheTtlMs?: number;
}

export type MediaKind = 'photos' | 'videos';

export interface MediaSrcSet {
  original: string;
  large: string;
  medium: string;
  small: string;
  thumbnail: string;
}

export interface Photo {
  type: 'photo';
  id: string;
  width: number;
  height: number;
  alt: string;
  avgColor: string | null;
  photographer: string;
  photographerUrl: string;
  src: MediaSrcSet;
}

export interface VideoFile {
  id: number;
  quality: string;
  fileType: string;
  width: number | null;
  height: number | null;
  link: string;
}

export interface Video {
  type: 'video';
  id: string;
  width: number;
  height: number;
  duration: number;
  thumbnail: string;
  author: string;
  authorUrl: string;
  files: VideoFile[];
}

export type MediaItem = Photo | Video;

export interface SearchResult {
  items: MediaItem[];
  page: number;
  perPage: number;
  totalResults: number;
  /** Next page number to request, or null when there's nothing more. */
  nextPage: number | null;
}

export interface SearchOptions {
  /** Empty/omitted means "browse the curated feed" rather than search. */
  query?: string;
  page?: number;
  perPage?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  kind?: MediaKind;
}

export interface CuratedOptions {
  page?: number;
  perPage?: number;
  kind?: MediaKind;
}
