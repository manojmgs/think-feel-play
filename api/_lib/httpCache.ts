const NO_STORE_CACHE_CONTROL = 'no-store, private';

function withNoStoreHeaders(headersInit?: HeadersInit): Headers {
  const headers = new Headers(headersInit);
  headers.set('Cache-Control', NO_STORE_CACHE_CONTROL);
  headers.set('Pragma', 'no-cache');
  headers.set('Expires', '0');
  return headers;
}

export function jsonNoStore(body: unknown, init?: ResponseInit): Response {
  return Response.json(body, {
    ...init,
    headers: withNoStoreHeaders(init?.headers),
  });
}
