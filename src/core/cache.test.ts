import { describe, it, expect, vi } from 'vitest';
import { RequestCache } from './cache';

describe('RequestCache', () => {
  it('returns the cached value without calling the fetcher again within the TTL', async () => {
    const cache = new RequestCache(1000);
    const fetcher = vi.fn().mockResolvedValue('value-1');

    const first = await cache.dedupe('key', fetcher);
    const second = await cache.dedupe('key', fetcher);

    expect(first).toBe('value-1');
    expect(second).toBe('value-1');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('de-dupes two concurrent requests for the same key into a single fetch', async () => {
    const cache = new RequestCache(1000);
    let resolveFetch!: (v: string) => void;
    const fetcher = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveFetch = resolve;
        })
    );

    const p1 = cache.dedupe('key', fetcher);
    const p2 = cache.dedupe('key', fetcher);
    resolveFetch('shared-value');

    await expect(p1).resolves.toBe('shared-value');
    await expect(p2).resolves.toBe('shared-value');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('refetches once the TTL has expired', async () => {
    const cache = new RequestCache(10);
    const fetcher = vi.fn().mockResolvedValueOnce('v1').mockResolvedValueOnce('v2');

    const first = await cache.dedupe('key', fetcher);
    await new Promise((resolve) => setTimeout(resolve, 25));
    const second = await cache.dedupe('key', fetcher);

    expect(first).toBe('v1');
    expect(second).toBe('v2');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('does not cache a rejected fetch, so the next call retries', async () => {
    const cache = new RequestCache(1000);
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('recovered');

    await expect(cache.dedupe('key', fetcher)).rejects.toThrow('boom');
    await expect(cache.dedupe('key', fetcher)).resolves.toBe('recovered');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('clear() forces the next call to refetch', async () => {
    const cache = new RequestCache(1000);
    const fetcher = vi.fn().mockResolvedValueOnce('v1').mockResolvedValueOnce('v2');

    await cache.dedupe('key', fetcher);
    cache.clear();
    const second = await cache.dedupe('key', fetcher);

    expect(second).toBe('v2');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('keeps different keys independent', async () => {
    const cache = new RequestCache(1000);
    const fetcher = vi.fn((key: string) => Promise.resolve(`value-for-${key}`));

    const a = await cache.dedupe('a', () => fetcher('a'));
    const b = await cache.dedupe('b', () => fetcher('b'));

    expect(a).toBe('value-for-a');
    expect(b).toBe('value-for-b');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
