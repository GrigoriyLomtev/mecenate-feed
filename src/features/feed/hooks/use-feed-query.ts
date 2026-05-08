import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchFeedPage } from '../api/fetch-feed-page';
import { feedQueryKey } from '../api/query-keys';
import { FeedTierFilter } from '../types';

export function useFeedQuery(tierFilter: FeedTierFilter) {
  const query = useInfiniteQuery({
    queryKey: feedQueryKey(tierFilter),
    queryFn: ({ pageParam }) => fetchFeedPage(pageParam, tierFilter),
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
