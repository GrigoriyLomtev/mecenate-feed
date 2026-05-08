export type Author = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  subscribersCount: number;
  isVerified: boolean;
};

export type Post = {
  id: string;
  author: Author;
  title: string;
  body: string;
  preview: string;
  coverUrl: string;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  tier: 'free' | 'paid';
  createdAt: string;
};

export type FeedTierFilter = 'all' | Post['tier'];

export type FeedPage = {
  posts: Post[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type Comment = {
  id: string;
  postId: string;
  author: Author;
  text: string;
  createdAt: string;
};

export type CommentsPage = {
  comments: Comment[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type PostsResponse = {
  ok: boolean;
  data: FeedPage;
};

export type PostDetailResponse = {
  ok: boolean;
  data: {
    post: Post;
  };
};

export type LikeResponse = {
  ok: boolean;
  data: {
    isLiked: boolean;
    likesCount: number;
  };
};

export type CommentsResponse = {
  ok: boolean;
  data: CommentsPage;
};

export type CommentCreatedResponse = {
  ok: boolean;
  data: {
    comment: Comment;
  };
};
