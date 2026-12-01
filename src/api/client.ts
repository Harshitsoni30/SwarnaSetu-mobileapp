import { apiBaseUrl } from '../config';

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export function postJson<T>(path: string, body: object): Promise<T> {
  return sendJson<T>(path, 'POST', null, body);
}

export function getJson<T>(path: string, token: string): Promise<T> {
  return sendJson<T>(path, 'GET', token);
}

export function putJson<T>(path: string, token: string, body: object): Promise<T> {
  return sendJson<T>(path, 'PUT', token, body);
}

async function sendJson<T>(path: string, method: string, token: string | null, body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: headers(token, body !== undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('The service could not be reached.');
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(readMessage(payload));
  }
  return payload as T;
}

function headers(token: string | null, hasBody: boolean): Record<string, string> {
  const result: Record<string, string> = { Accept: 'application/json' };
  if (hasBody) {
    result['Content-Type'] = 'application/json';
  }
  if (token) {
    result.Authorization = `Bearer ${token}`;
  }
  return result;
}

function readMessage(payload: unknown): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = payload.message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return 'The request failed.';
}
