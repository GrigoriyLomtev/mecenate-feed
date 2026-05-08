import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchCommentsPage } from '../api/fetch-comments-page';
import { commentsQueryKey } from '../api/query-keys';

export function useCommentsQuery(postId: string) {
  const query = useInfiniteQuery({
    queryKey: commentsQueryKey(postId),
    queryFn: ({ pageParam }) => fetchCommentsPage(postId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextCursor : undefined,
    retry: 1,
  });

  return {
    ...query,
    comments: query.data?.pages.flatMap((page) => page.comments) ?? [],
  };
}
