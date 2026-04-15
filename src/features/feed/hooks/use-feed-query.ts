import { useInfiniteQuery } from '@tanstack/react-query';

import { sessionStore } from '../../../stores/session-store';
import { fetchFeedPage } from '../api/fetch-feed-page';

export function useFeedQuery() {
  const query = useInfiniteQuery({
    queryKey: sessionStore.feedQueryKey,
    queryFn: ({ pageParam }) => fetchFeedPage(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextCursor : undefined,
    retry: 1,
  });

  return {
    ...query,
    posts: query.data?.pages.flatMap((page) => page.posts) ?? [],
  };
}
