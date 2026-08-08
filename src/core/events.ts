// `(string & {})` keeps 'view' | 'download' autocompleting in editors while
// still allowing consumers to emit/listen for their own event names.
export type MediaEventName = 'view' | 'download' | (string & {});

export interface MediaEventPayload {
  itemId: string;
  kind: 'photos' | 'videos';
  [key: string]: unknown;
}

export type MediaEventListener = (payload: MediaEventPayload) => void;

/**
 * Minimal subscribe/unsubscribe emitter. media-core uses this for `view`
 * and `download` activity; nothing here is React- or platform-specific.
 */
export class MediaEventEmitter {
  private listeners = new Map<string, Set<MediaEventListener>>();

  /** Subscribe. Returns an unsubscribe function. */
  on(event: MediaEventName, listener: MediaEventListener): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  off(event: MediaEventName, listener: MediaEventListener): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit(event: MediaEventName, payload: MediaEventPayload): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload));
  }
}

/**
 * The SDK's default listener — logs every `view` and `download` to the
 * console. Wired in automatically by MediaCoreClient; consumers can still
 * subscribe independently on top of this (see useMediaEvents in media-react).
 */
export function createDefaultLogger(emitter: MediaEventEmitter): () => void {
  const unsubView = emitter.on('view', (payload) => console.log('[media-core] view', payload));
  const unsubDownload = emitter.on('download', (payload) => console.log('[media-core] download', payload));
  return () => {
    unsubView();
    unsubDownload();
  };
}
