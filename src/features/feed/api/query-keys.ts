import { sessionStore } from '../../../stores/session-store';
import { FeedTierFilter } from '../types';

export function feedQueryRootKey() {
  return sessionStore.feedQueryKey;
}

export function feedQueryKey(tierFilter: FeedTierFilter) {
  return [...feedQueryRootKey(), tierFilter] as const;
}

export function postDetailQueryKey(postId: string) {
  return ['post-detail', sessionStore.apiBaseUrl, sessionStore.authToken, postId] as const;
}

export function commentsQueryKey(postId: string) {
  return ['comments', sessionStore.apiBaseUrl, sessionStore.authToken, postId] as const;
}
