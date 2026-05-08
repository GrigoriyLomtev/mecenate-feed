import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getFeedSnapshot,
  restoreFeedSnapshot,
  updatePostLikeInCaches,
} from '../api/cache-updaters';
import { postDetailQueryKey } from '../api/query-keys';
import { togglePostLike } from '../api/toggle-post-like';
import { Post } from '../types';

export function useTogglePostLikeMutation(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => togglePostLike(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: postDetailQueryKey(postId),
      });

      const previousPost = queryClient.getQueryData<Post>(
        postDetailQueryKey(postId),
      );
      const previousFeed = getFeedSnapshot(queryClient);

      if (previousPost) {
        const isLiked = !previousPost.isLiked;
        const likesCount = Math.max(
          0,
          previousPost.likesCount + (isLiked ? 1 : -1),
        );

        updatePostLikeInCaches(queryClient, postId, {
          isLiked,
          likesCount,
        });
      }

      return {
        previousFeed,
        previousPost,
      };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousPost) {
        queryClient.setQueryData(
          postDetailQueryKey(postId),
          context.previousPost,
        );
      }

      if (context?.previousFeed) {
        restoreFeedSnapshot(queryClient, context.previousFeed);
      }
    },
    onSuccess: (result) => {
      updatePostLikeInCaches(queryClient, postId, result);
    },
  });
}
