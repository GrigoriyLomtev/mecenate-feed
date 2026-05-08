import {
  InfiniteData,
  QueryClient,
  QueryKey,
} from '@tanstack/react-query';

import {
  Comment,
  CommentsPage,
  FeedPage,
  Post,
} from '../types';
import {
  commentsQueryKey,
  feedQueryRootKey,
  postDetailQueryKey,
} from './query-keys';

type PostUpdater = (post: Post) => Post;

export type FeedSnapshot = Array<[QueryKey, InfiniteData<FeedPage> | undefined]>;

export function updatePostInCaches(
  queryClient: QueryClient,
  postId: string,
  updater: PostUpdater,
) {
  queryClient.setQueryData<Post>(
    postDetailQueryKey(postId),
    (post) => (post ? updater(post) : post),
  );

  queryClient.setQueriesData<InfiniteData<FeedPage>>(
    { queryKey: feedQueryRootKey() },
    (data) => {
      if (!data) {
        return data;
      }

      let hasChanged = false;
      const pages = data.pages.map((page) => {
        let pageChanged = false;
        const posts = page.posts.map((post) => {
          if (post.id !== postId) {
            return post;
          }

          pageChanged = true;
          hasChanged = true;

          return updater(post);
        });

        return pageChanged ? { ...page, posts } : page;
      });

      return hasChanged ? { ...data, pages } : data;
    },
  );
}

export function updatePostLikeInCaches(
  queryClient: QueryClient,
  postId: string,
  nextState: {
    isLiked?: boolean;
    likesCount: number;
  },
) {
  updatePostInCaches(queryClient, postId, (post) => ({
    ...post,
    isLiked: nextState.isLiked ?? post.isLiked,
    likesCount: nextState.likesCount,
  }));
}

export function incrementCommentsCountInCaches(
  queryClient: QueryClient,
  postId: string,
  delta: number,
) {
  updatePostInCaches(queryClient, postId, (post) => ({
    ...post,
    commentsCount: Math.max(0, post.commentsCount + delta),
  }));
}

export function getFeedSnapshot(queryClient: QueryClient): FeedSnapshot {
  return queryClient.getQueriesData<InfiniteData<FeedPage>>({
    queryKey: feedQueryRootKey(),
  });
}

export function findPostInFeedCaches(
  queryClient: QueryClient,
  postId: string,
) {
  const feedQueries = queryClient.getQueriesData<InfiniteData<FeedPage>>({
    queryKey: feedQueryRootKey(),
  });

  for (const [, data] of feedQueries) {
    const post = data?.pages
      .flatMap((page) => page.posts)
      .find((cachedPost) => cachedPost.id === postId);

    if (post) {
      return post;
    }
  }

  return undefined;
}

export function restoreFeedSnapshot(
  queryClient: QueryClient,
  snapshot: FeedSnapshot,
) {
  snapshot.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}

export function addCommentToCache(
  queryClient: QueryClient,
  postId: string,
  comment: Comment,
) {
  let didFindDuplicate = false;

  queryClient.setQueryData<InfiniteData<CommentsPage>>(
    commentsQueryKey(postId),
    (data) => {
      if (!data) {
        return data;
      }

      const alreadyExists = data.pages.some((page) =>
        page.comments.some((cachedComment) => cachedComment.id === comment.id),
      );

      if (alreadyExists) {
        didFindDuplicate = true;

        return data;
      }

      const lastPageIndex = data.pages.length - 1;

      if (lastPageIndex < 0) {
        return data;
      }

      const pages = data.pages.map((page, index) =>
        index === lastPageIndex
          ? { ...page, comments: [...page.comments, comment] }
          : page,
      );

      return { ...data, pages };
    },
  );

  return didFindDuplicate ? 'duplicate' : 'new-comment';
}

export function applyIncomingComment(
  queryClient: QueryClient,
  comment: Comment,
) {
  const result = addCommentToCache(queryClient, comment.postId, comment);

  if (result === 'new-comment') {
    incrementCommentsCountInCaches(queryClient, comment.postId, 1);
  }
}
