import { apiFetch } from '../../../api/client';
import { Comment, CommentCreatedResponse } from '../types';

export async function createComment(
  postId: string,
  text: string,
): Promise<Comment> {
  const response = await apiFetch<CommentCreatedResponse>(
    `/posts/${postId}/comments`,
    {
      body: JSON.stringify({ text }),
      method: 'POST',
    },
  );

  return response.data.comment;
}
