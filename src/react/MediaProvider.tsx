import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { createMediaCore, type MediaCoreClient, type MediaCoreConfig } from '../core';

const MediaCoreContext = createContext<MediaCoreClient | null>(null);

export interface MediaProviderProps {
  config: MediaCoreConfig;
  children: ReactNode;
}

/**
 * Owns one MediaCoreClient for the subtree. This is the only place in
 * media-react that constructs a client — every hook below reads it from
 * context instead. No business logic lives here, only adaptation.
 */
export function MediaProvider({ config, children }: MediaProviderProps) {
  const client = useMemo(
    () => createMediaCore(config),
    // Re-create the client if the key/endpoint actually changes, not on
    // every render (config is usually an inline object literal).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.apiKey, config.baseUrl, config.cacheTtlMs]
  );

  useEffect(() => () => client.destroy(), [client]);

  return <MediaCoreContext.Provider value={client}>{children}</MediaCoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- the provider and its hook are intentionally colocated
export function useMediaCoreClient(): MediaCoreClient {
  const client = useContext(MediaCoreContext);
  if (!client) {
    throw new Error('media-react: this hook must be used inside <MediaProvider>');
  }
  return client;
}
