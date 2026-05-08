import { apiFetch } from '../../../api/client';
import { FeedPage, FeedTierFilter, PostsResponse } from '../types';

export const FEED_PAGE_SIZE = 6;

export async function fetchFeedPage(
  cursor: string | null,
  tierFilter: FeedTierFilter,
): Promise<FeedPage> {
  const params = new URLSearchParams({
    limit: String(FEED_PAGE_SIZE),
  });

  if (cursor) {
    params.set('cursor', cursor);
  }

  if (tierFilter !== 'all') {
    params.set('tier', tierFilter);
  }

  const response = await apiFetch<PostsResponse>(`/posts?${params.toString()}`);

  return response.data;
}
