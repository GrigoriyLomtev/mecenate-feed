import { makeAutoObservable } from 'mobx';

const DEFAULT_API_BASE_URL = 'https://k8s.mectest.ru/test-app';
const DEFAULT_API_TOKEN = '550e8400-e29b-41d4-a716-446655440000';

function resolveEnvValue(value: string | undefined, defaultValue: string) {
  const normalized = value?.trim();

  return normalized ? normalized : defaultValue;
}

class SessionStore {
  apiBaseUrl = resolveEnvValue(
    process.env.EXPO_PUBLIC_API_BASE_URL,
    DEFAULT_API_BASE_URL,
  );

  authToken = resolveEnvValue(
    process.env.EXPO_PUBLIC_API_TOKEN,
    DEFAULT_API_TOKEN,
  );

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get feedQueryKey() {
    return ['feed', this.apiBaseUrl, this.authToken] as const;
  }

  get realtimeUrl() {
    const url = new URL(this.apiBaseUrl);
    const basePath = url.pathname.replace(/\/$/, '');

    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.pathname = `${basePath}/ws`;
    url.searchParams.set('token', this.authToken);

    return url.toString();
  }
}

export const sessionStore = new SessionStore();
