import { useEffect, useLayoutEffect, useRef } from 'react';
import { useMediaCoreClient } from './MediaProvider';
import type { MediaEventName, MediaEventPayload } from '../core';

/**
 * Subscribe to SDK activity independently of media-core's built-in console
 * logger — e.g. to drive an in-app "recent activity" panel or analytics.
 * The handler doesn't need to be memoized; identity changes don't resubscribe.
 */
export function useMediaEvents(event: MediaEventName, handler: (payload: MediaEventPayload) => void): void {
  const client = useMediaCoreClient();
  const handlerRef = useRef(handler);

  // Keep the ref fresh via an effect rather than mutating it during render —
  // refs aren't render output, so writing to `.current` while rendering can
  // race with React's own bookkeeping (see react-hooks/refs).
  useLayoutEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    return client.events.on(event, (payload) => handlerRef.current(payload));
  }, [client, event]);
}
