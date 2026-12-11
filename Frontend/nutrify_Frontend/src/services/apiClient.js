export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://nutrify-2-76s5.onrender.com'
).replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'token';

/**
 * Shared HTTP client for Nutrify backend APIs.
 * Attaches JWT Bearer token when present and enforces a request timeout
 * so backend routes with unreturned error catches do not hang indefinitely.
 */
export async function apiRequest(
  endpoint,
  { method = 'GET', body, auth = true, timeoutMs = 30000 } = {}
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(
        'Request timed out. If you are creating a record, please verify it does not already exist and try again.',
        { cause: error }
      );
    }
    throw new Error(
      'Unable to reach the Nutrify server. Please check your connection and try again.',
      { cause: error }
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const contentType = response.headers.get('content-type') || '';
  let payload;

  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    payload = { message: text };
  }

  if (!response.ok) {
    if (auth && response.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('nutrify:unauthorized'));
    }

    const errorMessage =
      payload?.message ||
      payload?.Message ||
      (typeof payload === 'string' ? payload : null) ||
      (response.status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : `Request failed (status ${response.status}).`);

    const err = new Error(errorMessage);
    err.status = response.status;
    throw err;
  }

  return payload;
}
