import { apiFetch } from '../../../api/client';
import { CommentsPage, CommentsResponse } from '../types';

export const COMMENTS_PAGE_SIZE = 6;

export async function fetchCommentsPage(
  postId: string,
  cursor: string | null,
): Promise<CommentsPage> {
  const params = new URLSearchParams({
    limit: String(COMMENTS_PAGE_SIZE),
  });

  if (cursor) {
    params.set('cursor', cursor);
  }

  const response = await apiFetch<CommentsResponse>(
    `/posts/${postId}/comments?${params.toString()}`,
  );

  return response.data;
}
