export class MediaCoreError extends Error {
  readonly code: string;
  readonly status?: number;

  constructor(message: string, code: string, status?: number) {
    super(message);
    this.name = 'MediaCoreError';
    this.code = code;
    this.status = status;
  }
}

/** The API key is missing or Pexels rejected it (401/403). */
export class AuthError extends MediaCoreError {
  constructor(message = 'media-core: missing or invalid Pexels API key') {
    super(message, 'AUTH_ERROR');
    this.name = 'AuthError';
  }
}

/** The requested item doesn't exist (404). */
export class NotFoundError extends MediaCoreError {
  constructor(message = 'media-core: item not found') {
    super(message, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

/** Anything else — network failure, unexpected status, bad JSON. */
export class NetworkError extends MediaCoreError {
  constructor(message: string, status?: number) {
    super(message, 'NETWORK_ERROR', status);
    this.name = 'NetworkError';
  }
}
