import { apiFetch } from '../../../api/client';
import { FeedPage, PostsResponse } from '../types';

export const FEED_PAGE_SIZE = 6;

export async function fetchFeedPage(cursor: string | null): Promise<FeedPage> {
  const params = new URLSearchParams({
    limit: String(FEED_PAGE_SIZE),
  });

  if (cursor) {
    params.set('cursor', cursor);
  }

  const response = await apiFetch<PostsResponse>(`/posts?${params.toString()}`);

  return response.data;
}
