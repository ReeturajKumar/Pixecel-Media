import { describe, it, expect, vi, afterEach } from 'vitest';
import { createMediaCore } from './client';
import { AuthError, NotFoundError, NetworkError } from './errors';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

const rawPhoto = {
  id: 111,
  width: 200,
  height: 300,
  alt: 'A cat',
  avg_color: '#abcdef',
  photographer: 'Jane Doe',
  photographer_url: 'https://example.com/jane',
  src: { original: 'o.jpg', large: 'l.jpg', medium: 'm.jpg', small: 's.jpg', tiny: 't.jpg' },
};

const rawSearchResponse = {
  page: 1,
  per_page: 20,
  total_results: 40,
  next_page: 'https://api.pexels.com/v1/search?page=2',
  photos: [rawPhoto],
};

describe('MediaCoreClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws AuthError when constructed without an API key', () => {
    expect(() => createMediaCore({ apiKey: '' })).toThrow(AuthError);
  });

  it('sends the API key as the Authorization header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse));
    vi.stubGlobal('fetch', fetchMock);

    const client = createMediaCore({ apiKey: 'test-key' });
    await client.search({ query: 'cats' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
    expect(init.headers.Authorization).toBe('test-key');
  });

  it('normalizes a Pexels photo search response into typed Photo items', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse)));
    const client = createMediaCore({ apiKey: 'test-key' });

    const result = await client.search({ query: 'cats' });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      type: 'photo',
      id: '111',
      photographer: 'Jane Doe',
      src: { original: 'o.jpg' },
    });
    expect(result.nextPage).toBe(2);
  });

  it('reports nextPage as null on the last page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ ...rawSearchResponse, next_page: undefined }))
    );
    const client = createMediaCore({ apiKey: 'test-key' });

    const result = await client.search({ query: 'cats' });

    expect(result.nextPage).toBeNull();
  });

  it('throws AuthError when Pexels rejects the key (401)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 401)));
    const client = createMediaCore({ apiKey: 'bad-key' });

    await expect(client.search({ query: 'cats' })).rejects.toThrow(AuthError);
  });

  it('throws NotFoundError on a 404', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 404)));
    const client = createMediaCore({ apiKey: 'test-key' });

    await expect(client.getById('missing')).rejects.toThrow(NotFoundError);
  });

  it('throws NetworkError on other non-2xx statuses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    const client = createMediaCore({ apiKey: 'test-key' });

    await expect(client.search({ query: 'cats' })).rejects.toThrow(NetworkError);
  });

  it('de-dupes two concurrent identical searches into a single fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse));
    vi.stubGlobal('fetch', fetchMock);
    const client = createMediaCore({ apiKey: 'test-key' });

    await Promise.all([client.search({ query: 'cats' }), client.search({ query: 'cats' })]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('issues a separate fetch for a different query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse));
    vi.stubGlobal('fetch', fetchMock);
    const client = createMediaCore({ apiKey: 'test-key' });

    await client.search({ query: 'cats' });
    await client.search({ query: 'dogs' });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('emits a view event through trackView', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse)));
    const client = createMediaCore({ apiKey: 'test-key' });
    const listener = vi.fn();
    client.events.on('view', listener);

    const result = await client.search({ query: 'cats' });
    client.trackView(result.items[0]);

    expect(listener).toHaveBeenCalledWith({ itemId: '111', kind: 'photos' });
  });

  it('emits a download event through trackDownload', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(rawSearchResponse)));
    const client = createMediaCore({ apiKey: 'test-key' });
    const listener = vi.fn();
    client.events.on('download', listener);

    const result = await client.search({ query: 'cats' });
    client.trackDownload(result.items[0]);

    expect(listener).toHaveBeenCalledWith({ itemId: '111', kind: 'photos' });
  });
});
