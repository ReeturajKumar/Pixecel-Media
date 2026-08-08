import type {
  CuratedOptions,
  MediaCoreConfig,
  MediaItem,
  MediaKind,
  Photo,
  SearchOptions,
  SearchResult,
  Video,
} from './types';
import { AuthError, NetworkError, NotFoundError } from './errors';
import { MediaEventEmitter, createDefaultLogger, type MediaEventPayload } from './events';
import { RequestCache } from './cache';

const PHOTOS_BASE_URL = 'https://api.pexels.com/v1';
const VIDEOS_BASE_URL = 'https://api.pexels.com/videos';

/* eslint-disable @typescript-eslint/no-explicit-any */

function normalizePhoto(raw: any): Photo {
  return {
    type: 'photo',
    id: String(raw.id),
    width: raw.width,
    height: raw.height,
    alt: raw.alt ?? '',
    avgColor: raw.avg_color ?? null,
    photographer: raw.photographer ?? 'Unknown',
    photographerUrl: raw.photographer_url ?? '',
    src: {
      original: raw.src?.original,
      large: raw.src?.large,
      medium: raw.src?.medium,
      small: raw.src?.small,
      thumbnail: raw.src?.tiny,
    },
  };
}

function normalizeVideo(raw: any): Video {
  return {
    type: 'video',
    id: String(raw.id),
    width: raw.width,
    height: raw.height,
    duration: raw.duration,
    thumbnail: raw.image,
    author: raw.user?.name ?? 'Unknown',
    authorUrl: raw.user?.url ?? '',
    files: (raw.video_files ?? []).map((f: any) => ({
      id: f.id,
      quality: f.quality,
      fileType: f.file_type,
      width: f.width ?? null,
      height: f.height ?? null,
      link: f.link,
    })),
  };
}

function normalizeSearchResult(raw: any, kind: MediaKind): SearchResult {
  const items: MediaItem[] =
    kind === 'videos' ? (raw.videos ?? []).map(normalizeVideo) : (raw.photos ?? []).map(normalizePhoto);
  return {
    items,
    page: raw.page,
    perPage: raw.per_page,
    totalResults: raw.total_results,
    nextPage: raw.next_page ? raw.page + 1 : null,
  };
}

/* eslint-enable @typescript-eslint/no-explicit-any */

export class MediaCoreClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly cache: RequestCache;
  private readonly removeDefaultLogger: () => void;

  /** Subscribe to SDK activity (`view`, `download`, ...) here. */
  readonly events = new MediaEventEmitter();

  constructor(config: MediaCoreConfig) {
    if (!config.apiKey) throw new AuthError();
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? PHOTOS_BASE_URL;
    this.cache = new RequestCache(config.cacheTtlMs);
    this.removeDefaultLogger = createDefaultLogger(this.events);
  }

  private async request<T>(url: string): Promise<T> {
    let res: Response;
    try {
      res = await fetch(url, { headers: { Authorization: this.apiKey } });
    } catch (err) {
      throw new NetworkError(err instanceof Error ? err.message : 'media-core: request failed');
    }
    if (res.status === 401 || res.status === 403) throw new AuthError();
    if (res.status === 404) throw new NotFoundError();
    if (!res.ok) throw new NetworkError(`media-core: request failed with status ${res.status}`, res.status);
    return (await res.json()) as T;
  }

  private baseUrlFor(kind: MediaKind): string {
    return kind === 'videos' ? VIDEOS_BASE_URL : this.baseUrl;
  }

  /** Search Pexels. */
  async search(options: SearchOptions = {}): Promise<SearchResult> {
    const { query = '', page = 1, perPage = 20, orientation, kind = 'photos' } = options;
    const cacheKey = `search:${kind}:${query}:${page}:${perPage}:${orientation ?? ''}`;
    return this.cache.dedupe(cacheKey, async () => {
      const params = new URLSearchParams({ query, page: String(page), per_page: String(perPage) });
      if (orientation) params.set('orientation', orientation);
      const raw = await this.request<unknown>(`${this.baseUrlFor(kind)}/search?${params}`);
      return normalizeSearchResult(raw, kind);
    });
  }

  /** Curated (photos) / popular (videos) feed — the default "browse" list. */
  async curated(options: CuratedOptions = {}): Promise<SearchResult> {
    const { page = 1, perPage = 20, kind = 'photos' } = options;
    const cacheKey = `curated:${kind}:${page}:${perPage}`;
    return this.cache.dedupe(cacheKey, async () => {
      const endpoint = kind === 'videos' ? 'popular' : 'curated';
      const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
      const raw = await this.request<unknown>(`${this.baseUrlFor(kind)}/${endpoint}?${params}`);
      return normalizeSearchResult(raw, kind);
    });
  }

  /** Fetch a single photo or video by id. */
  async getById(id: string, kind: MediaKind = 'photos'): Promise<MediaItem> {
    const cacheKey = `item:${kind}:${id}`;
    return this.cache.dedupe(cacheKey, async () => {
      const endpoint = kind === 'videos' ? 'videos' : 'photos';
      const raw = await this.request<unknown>(`${this.baseUrlFor(kind)}/${endpoint}/${id}`);
      return kind === 'videos' ? normalizeVideo(raw) : normalizePhoto(raw);
    });
  }

  /** Emit a `view` event for an item — call this when it's actually shown to the user. */
  trackView(item: MediaItem): void {
    this.emitActivity('view', item);
  }

  /** Emit a `download` event for an item — call this on the actual download action. */
  trackDownload(item: MediaItem): void {
    this.emitActivity('download', item);
  }

  private emitActivity(event: 'view' | 'download', item: MediaItem): void {
    const payload: MediaEventPayload = {
      itemId: item.id,
      kind: item.type === 'video' ? 'videos' : 'photos',
    };
    this.events.emit(event, payload);
  }

  /** Release the default logger and clear the cache. Call on teardown. */
  destroy(): void {
    this.removeDefaultLogger();
    this.cache.clear();
  }
}

export function createMediaCore(config: MediaCoreConfig): MediaCoreClient {
  return new MediaCoreClient(config);
}
