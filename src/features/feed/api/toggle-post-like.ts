import { apiFetch } from '../../../api/client';
import { LikeResponse } from '../types';

export type TogglePostLikeResult = {
  isLiked: boolean;
  likesCount: number;
};

export async function togglePostLike(postId: string): Promise<TogglePostLikeResult> {
  const response = await apiFetch<LikeResponse>(`/posts/${postId}/like`, {
    method: 'POST',
  });

  return response.data;
}
