import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchPostDetail } from '../api/fetch-post-detail';
import { postDetailQueryKey } from '../api/query-keys';
import { findPostInFeedCaches } from '../api/cache-updaters';

export function usePostDetailQuery(postId: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: postDetailQueryKey(postId),
    queryFn: () => fetchPostDetail(postId),
    initialData: () => findPostInFeedCaches(queryClient, postId),
  });
}
