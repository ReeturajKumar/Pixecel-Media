import { describe, it, expect, vi, afterEach } from 'vitest';
import { MediaEventEmitter, createDefaultLogger } from './events';

describe('MediaEventEmitter', () => {
  it('calls subscribed listeners with the emitted payload', () => {
    const emitter = new MediaEventEmitter();
    const listener = vi.fn();
    emitter.on('view', listener);

    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(listener).toHaveBeenCalledWith({ itemId: '1', kind: 'photos' });
  });

  it('stops calling a listener after its unsubscribe function runs', () => {
    const emitter = new MediaEventEmitter();
    const listener = vi.fn();
    const unsubscribe = emitter.on('view', listener);

    unsubscribe();
    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(listener).not.toHaveBeenCalled();
  });

  it('off() removes only the given listener, not others on the same event', () => {
    const emitter = new MediaEventEmitter();
    const a = vi.fn();
    const b = vi.fn();
    emitter.on('view', a);
    emitter.on('view', b);

    emitter.off('view', a);
    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
  });

  it('keeps view and download listeners independent', () => {
    const emitter = new MediaEventEmitter();
    const viewListener = vi.fn();
    const downloadListener = vi.fn();
    emitter.on('view', viewListener);
    emitter.on('download', downloadListener);

    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(viewListener).toHaveBeenCalledTimes(1);
    expect(downloadListener).not.toHaveBeenCalled();
  });

  it('supports a custom event name beyond view/download', () => {
    const emitter = new MediaEventEmitter();
    const listener = vi.fn();
    emitter.on('favorite', listener);

    emitter.emit('favorite', { itemId: '1', kind: 'photos' });

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('createDefaultLogger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs view and download events to the console by default', () => {
    const emitter = new MediaEventEmitter();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    createDefaultLogger(emitter);

    emitter.emit('view', { itemId: '1', kind: 'photos' });
    emitter.emit('download', { itemId: '2', kind: 'videos' });

    expect(logSpy).toHaveBeenCalledWith('[media-core] view', { itemId: '1', kind: 'photos' });
    expect(logSpy).toHaveBeenCalledWith('[media-core] download', { itemId: '2', kind: 'videos' });
  });

  it('stops logging once the returned teardown function runs', () => {
    const emitter = new MediaEventEmitter();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const teardown = createDefaultLogger(emitter);

    teardown();
    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(logSpy).not.toHaveBeenCalled();
  });

  it('does not interfere with an independent subscriber on the same event', () => {
    const emitter = new MediaEventEmitter();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const appListener = vi.fn();
    createDefaultLogger(emitter);
    emitter.on('view', appListener);

    emitter.emit('view', { itemId: '1', kind: 'photos' });

    expect(appListener).toHaveBeenCalledTimes(1);
  });
});
