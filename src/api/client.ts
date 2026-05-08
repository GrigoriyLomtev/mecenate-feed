import { sessionStore } from '../stores/session-store';

type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

const API_REQUEST_TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  headers.set('Accept', 'application/json');
  headers.set('Authorization', `Bearer ${sessionStore.authToken}`);

  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_REQUEST_TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  let response: Response;
  let rawText = '';

  if (init?.signal) {
    if (init.signal.aborted) {
      controller.abort();
    } else {
      init.signal.addEventListener('abort', abortFromCaller, { once: true });
    }
  }

  try {
    response = await fetch(`${sessionStore.apiBaseUrl}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });
    rawText = await response.text();
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'Превышено время ожидания ответа',
        408,
        'REQUEST_TIMEOUT',
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
    init?.signal?.removeEventListener('abort', abortFromCaller);
  }

  let payload: unknown = null;

  if (rawText) {
    try {
      payload = JSON.parse(rawText);
    } catch {
      payload = rawText;
    }
  }

  if (!response.ok) {
    const apiPayload = payload as ApiErrorPayload | null;
    const message = apiPayload?.error?.message ?? 'Не удалось загрузить публикации';

    throw new ApiError(message, response.status, apiPayload?.error?.code);
  }

  return payload as T;
}
