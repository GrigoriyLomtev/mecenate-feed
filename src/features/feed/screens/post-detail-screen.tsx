import { StatusBar } from 'expo-status-bar';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { navigationStore } from '../../../stores/navigation-store';
import {
  colors,
  fontFamilies,
  spacing,
  typography,
} from '../../../theme/tokens';
import { PaperPlaneIcon } from '../components/action-icons';
import { Avatar } from '../components/avatar';
import { CommentRow } from '../components/comment-row';
import { DonateIcon } from '../components/donate-icon';
import { PrimaryButton } from '../components/primary-button';
import { StatPill } from '../components/stat-pill';
import { useCommentsQuery } from '../hooks/use-comments-query';
import { useCreateCommentMutation } from '../hooks/use-create-comment-mutation';
import { usePostDetailQuery } from '../hooks/use-post-detail-query';
import { usePostRealtime } from '../hooks/use-post-realtime';
import { useTogglePostLikeMutation } from '../hooks/use-toggle-post-like-mutation';
import { Comment, Post } from '../types';

type PostDetailScreenProps = {
  postId: string;
};

function renderCommentsFooter({
  hasNextPage,
  isFetchNextPageError,
  isFetchingNextPage,
  onRetry,
}: {
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
  onRetry: () => void;
}) {
  if (isFetchingNextPage) {
    return (
      <View style={styles.commentsFooter}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isFetchNextPageError) {
    return (
      <View style={styles.commentsFooter}>
        <PrimaryButton label="Повторить" onPress={onRetry} />
      </View>
    );
  }

  return hasNextPage ? <View style={styles.commentsFooterSpacer} /> : null;
}

function renderCommentsEmptyState({
  isError,
  isPending,
  onRetry,
}: {
  isError: boolean;
  isPending: boolean;
  onRetry: () => void;
}) {
  if (isPending) {
    return (
      <View style={styles.commentsFooter}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.commentsEmptyState}>
        <Text style={styles.commentsErrorTitle}>
          Не удалось загрузить комментарии
        </Text>
        <PrimaryButton label="Повторить" onPress={onRetry} />
      </View>
    );
  }

  return <Text style={styles.emptyComments}>Комментариев пока нет</Text>;
}

function formatCommentsCount(count: number) {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return `${count} комментарий`;
  }

  if (
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
  ) {
    return `${count} комментария`;
  }

  return `${count} комментариев`;
}

function PostContent({
  isLikePending,
  onLikePress,
  post,
}: {
  isLikePending: boolean;
  onLikePress: () => void;
  post: Post;
}) {
  const isPaid = post.tier === 'paid';
  const text = post.body.trim() || post.preview;

  return (
    <View style={styles.postSection}>
      <View style={styles.authorBlock}>
        <Avatar displayName={post.author.displayName} uri={post.author.avatarUrl} />
        <View style={styles.authorCopy}>
          <Text style={styles.authorName}>{post.author.displayName}</Text>
        </View>
      </View>

      <ImageBackground
        imageStyle={styles.coverImage}
        source={{ uri: post.coverUrl }}
        style={styles.cover}
      >
        {isPaid ? (
          <View style={styles.paidOverlay}>
            <DonateIcon />
            <Text style={styles.paidOverlayText}>
              Контент скрыт пользователем. Доступ откроется после доната
            </Text>
          </View>
        ) : null}
      </ImageBackground>

      <View style={styles.postCopy}>
        <Text style={styles.title}>{post.title}</Text>
        {isPaid ? (
          <View style={styles.paidBody}>
            <Text style={styles.paidBodyTitle}>Платная публикация</Text>
            <Text style={styles.paidBodyText}>
              Полный текст недоступен без доната. Можно следить за обновлениями,
              лайками и комментариями к публикации.
            </Text>
          </View>
        ) : (
          <Text style={styles.body}>{text}</Text>
        )}
      </View>

      <View style={styles.stats}>
        <StatPill
          active={post.isLiked}
          animateValue
          haptic
          kind="like"
          onPress={isLikePending ? undefined : onLikePress}
          value={post.likesCount}
        />
        <StatPill disabled kind="comment" value={post.commentsCount} />
      </View>

      <View style={styles.commentsHeader}>
        <Text style={styles.commentsTitle}>
          {formatCommentsCount(post.commentsCount)}
        </Text>
        <Text style={styles.commentsSort}>Сначала новые</Text>
      </View>
    </View>
  );
}

export const PostDetailScreen = observer(function PostDetailScreen({
  postId,
}: PostDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const postQuery = usePostDetailQuery(postId);
  const commentsQuery = useCommentsQuery(postId);
  const likeMutation = useTogglePostLikeMutation(postId);
  const createCommentMutation = useCreateCommentMutation(postId);

  usePostRealtime(postId);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      navigationStore.closePost();

      return true;
    });

    return () => subscription.remove();
  }, []);

  const handleSendComment = async () => {
    const text = draft.trim();

    if (!text || createCommentMutation.isPending) {
      return;
    }

    setSubmitError(null);

    try {
      await createCommentMutation.mutateAsync(text);
      setDraft('');
    } catch {
      setSubmitError('Не удалось отправить комментарий');
    }
  };

  const composerDisabled = createCommentMutation.isPending || !draft.trim();

  if (postQuery.isPending) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <StatusBar
          backgroundColor={colors.background}
          style="dark"
          translucent={false}
        />
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
  }

  if (postQuery.isError || !postQuery.data) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <StatusBar
          backgroundColor={colors.background}
          style="dark"
          translucent={false}
        />
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>Не удалось загрузить публикацию</Text>
          <PrimaryButton label="Повторить" onPress={() => void postQuery.refetch()} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
      style={[styles.screen, { paddingTop: insets.top }]}
    >
      <StatusBar
        backgroundColor={colors.background}
        style="dark"
        translucent={false}
      />
      <FlatList
        contentContainerStyle={styles.listContent}
        data={commentsQuery.comments}
        keyExtractor={(item: Comment) => item.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={renderCommentsEmptyState({
          isError: commentsQuery.isError,
          isPending: commentsQuery.isPending,
          onRetry: () => void commentsQuery.refetch(),
        })}
        ListFooterComponent={renderCommentsFooter({
          hasNextPage: Boolean(commentsQuery.hasNextPage),
          isFetchNextPageError: commentsQuery.isFetchNextPageError,
          isFetchingNextPage: commentsQuery.isFetchingNextPage,
          onRetry: () => void commentsQuery.fetchNextPage(),
        })}
        ListHeaderComponent={
          <PostContent
            isLikePending={likeMutation.isPending}
            onLikePress={() => likeMutation.mutate()}
            post={postQuery.data}
          />
        }
        onEndReached={() => {
          if (commentsQuery.hasNextPage && !commentsQuery.isFetchingNextPage) {
            void commentsQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        renderItem={({ item }) => <CommentRow comment={item} />}
        showsVerticalScrollIndicator={false}
      />
      <View
        style={[
          styles.composer,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
        <View style={styles.composerRow}>
          <TextInput
            maxLength={500}
            multiline
            onChangeText={setDraft}
            placeholder="Ваш комментарий"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityRole="button"
            disabled={composerDisabled}
            onPress={() => void handleSendComment()}
            style={({ pressed }) => [
              styles.sendButton,
              pressed && !composerDisabled && styles.sendButtonPressed,
              composerDisabled && styles.sendButtonDisabled,
            ]}
          >
            {createCommentMutation.isPending ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <PaperPlaneIcon
                color={composerDisabled ? colors.primaryMuted : colors.primary}
                size={20}
              />
            )}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
});

const styles = StyleSheet.create({
  authorBlock: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  authorCopy: {
    flex: 1,
  },
  authorName: {
    color: colors.textPrimary,
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  body: {
    color: colors.textPrimary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  centerState: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.lg,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  commentsFooter: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  commentsFooterSpacer: {
    height: spacing.lg,
  },
  commentsEmptyState: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  commentsErrorTitle: {
    color: colors.textPrimary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  commentsHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  commentsSort: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 20,
  },
  commentsTitle: {
    color: colors.textSecondary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
  },
  composer: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  composerRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cover: {
    aspectRatio: 1,
    backgroundColor: colors.skeleton,
    marginTop: spacing.lg,
    width: '100%',
  },
  coverImage: {
    width: '100%',
  },
  emptyComments: {
    color: colors.textMuted,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    textAlign: 'center',
  },
  errorTitle: {
    color: colors.textPrimary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 2,
    color: colors.textPrimary,
    flex: 1,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    maxHeight: 104,
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    paddingVertical: 9,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  paidBody: {
    backgroundColor: colors.likeSoft,
    borderRadius: 12,
    gap: spacing.xs,
    padding: spacing.md,
  },
  paidBodyText: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: 14,
    lineHeight: 20,
  },
  paidBodyTitle: {
    color: colors.textPrimary,
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  paidOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    rowGap: spacing.md,
  },
  paidOverlayText: {
    color: colors.surface,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    maxWidth: 260,
    textAlign: 'center',
  },
  postCopy: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  postSection: {
    backgroundColor: colors.surface,
    paddingBottom: spacing.lg,
  },
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  sendButton: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
    marginBottom: 5,
    width: 30,
  },
  sendButtonDisabled: {
    opacity: 0.35,
  },
  sendButtonPressed: {
    transform: [{ scale: 0.94 }],
  },
  submitError: {
    color: colors.likePressed,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.title.fontFamily,
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
  },
});
