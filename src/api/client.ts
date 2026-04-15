import { sessionStore } from '../stores/session-store';

type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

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

  const response = await fetch(`${sessionStore.apiBaseUrl}${path}`, {
    ...init,
    headers,
  });

  const rawText = await response.text();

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
