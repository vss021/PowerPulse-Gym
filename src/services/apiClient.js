import { API_BASE_URL } from '../config/env';

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export function apiUrl(path, params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ).toString();
  return `${API_BASE_URL}/api${path}${query ? `?${query}` : ''}`;
}

/** GETs JSON, unwraps `{ data }`, and turns every failure into an ApiClientError. */
export async function apiGet(path, { params, signal } = {}) {
  let response;
  try {
    response = await fetch(apiUrl(path, params), { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiClientError('We could not reach the server. Check your connection and try again.');
  }

  // A proxy or a static host may answer with HTML instead of our envelope.
  const body = await response.json().catch(() => null);
  if (response.ok && body && 'data' in body) return body.data;
  throw new ApiClientError(
    body?.error?.message ?? 'The server sent an unexpected answer. Please try again.',
    { status: response.status, code: body?.error?.code ?? 'BAD_RESPONSE' },
  );
}
