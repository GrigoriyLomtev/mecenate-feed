import { useMutation, useQueryClient } from '@tanstack/react-query';

import { applyIncomingComment } from '../api/cache-updaters';
import { createComment } from '../api/create-comment';

export function useCreateCommentMutation(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => createComment(postId, text),
    onSuccess: (comment) => {
      applyIncomingComment(queryClient, comment);
    },
  });
}
