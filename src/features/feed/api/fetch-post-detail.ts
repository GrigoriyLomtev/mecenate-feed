import { apiFetch } from '../../../api/client';
import { Post, PostDetailResponse } from '../types';

export async function fetchPostDetail(postId: string): Promise<Post> {
  const response = await apiFetch<PostDetailResponse>(`/posts/${postId}`);

  return response.data.post;
}
