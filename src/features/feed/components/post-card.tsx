import { LinearGradient } from 'expo-linear-gradient';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { feedUiStore } from '../../../stores/feed-ui-store';
import {
  colors,
  fontFamilies,
  radius,
  spacing,
  typography,
} from '../../../theme/tokens';
import { Post } from '../types';
import { PrimaryButton } from './primary-button';
import { StatPill } from './stat-pill';
import { DonateIcon } from './donate-icon';

type PostCardProps = {
  post: Post;
};

const PREVIEW_COLLAPSED_LINES = 2;
const PREVIEW_EXPAND_THRESHOLD = 110;

function getInitials(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function Avatar({
  displayName,
  uri,
}: {
  displayName: string;
  uri: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <View style={styles.avatarFallback}>
        <Text style={styles.avatarInitials}>{getInitials(displayName)}</Text>
      </View>
    );
  }

  return (
    <Image
      onError={() => setHasError(true)}
      source={{ uri }}
      style={styles.avatar}
    />
  );
}

export const PostCard = observer(function PostCard({ post }: PostCardProps) {
  const isPaid = post.tier === 'paid';
  const isExpanded = feedUiStore.isPreviewExpanded(post.id);
  const canExpandPreview =
    !isPaid && post.preview.length > PREVIEW_EXPAND_THRESHOLD;
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);

  useEffect(() => {
    setIsLiked(post.isLiked);
    setLikesCount(post.likesCount);
  }, [post.id, post.isLiked, post.likesCount]);

  const handleLikePress = () => {
    setIsLiked((current) => {
      const next = !current;

      setLikesCount((count) => Math.max(0, count + (next ? 1 : -1)));

      return next;
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar displayName={post.author.displayName} uri={post.author.avatarUrl} />
        <Text style={styles.authorName}>{post.author.displayName}</Text>
      </View>

      <ImageBackground
        imageStyle={styles.coverImage}
        source={{ uri: post.coverUrl }}
        style={styles.cover}
      >
        {isPaid ? (
          <View style={styles.paidOverlay}>
            <DonateIcon />

            <Text style={styles.paidText}>
              Контент скрыт пользователем. Доступ откроется после доната
            </Text>

            <View style={styles.paidButtonWrap}>
              <PrimaryButton label="Отправить донат" onPress={() => undefined} />
            </View>
          </View>
        ) : null}
      </ImageBackground>

      <View style={styles.body}>
        {isPaid ? (
          <>
            <View style={styles.skeletonTitle} />
            <View style={styles.skeletonText} />
          </>
        ) : (
          <>
            <Text style={styles.title}>{post.title}</Text>
            {canExpandPreview && !isExpanded ? (
              <View style={styles.previewContainer}>
                <Text
                  numberOfLines={PREVIEW_COLLAPSED_LINES}
                  style={styles.preview}
                >
                  {post.preview}
                </Text>
                <View pointerEvents="box-none" style={styles.expandOverlay}>
                  <LinearGradient
                    colors={[
                      'rgba(255, 255, 255, 0)',
                      'rgba(255, 255, 255, 0.84)',
                      colors.surface,
                    ]}
                    end={{ x: 1, y: 0.5 }}
                    pointerEvents="none"
                    start={{ x: 0, y: 0.5 }}
                    style={styles.expandFade}
                  />
                  <Pressable
                    hitSlop={8}
                    onPress={() => feedUiStore.expandPreview(post.id)}
                    style={({ pressed }) => [
                      styles.expandButton,
                      pressed && styles.expandButtonPressed,
                    ]}
                  >
                    <Text style={styles.expandButtonText}>Показать ещё</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Text style={styles.preview}>{post.preview}</Text>
            )}
          </>
        )}
      </View>

      <View style={styles.actions}>
        <StatPill
          active={isLiked}
          kind="like"
          onPress={handleLikePress}
          value={likesCount}
        />
        <StatPill kind="comment" value={post.commentsCount} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  avatar: {
    borderRadius: radius.full,
    height: 40,
    width: 40,
  },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.full,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  avatarInitials: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  authorName: {
    color: colors.textPrimary,
    flexShrink: 1,
    fontFamily: typography.bodyStrong.fontFamily,
    fontSize: typography.bodyStrong.fontSize,
    lineHeight: typography.bodyStrong.lineHeight,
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
  paidOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    rowGap: spacing.md,
  },
  paidText: {
    color: colors.surface,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    maxWidth: 260,
    textAlign: 'center',
  },
  paidButtonWrap: {
    minWidth: 220,
  },
  body: {
    minHeight: 92,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    rowGap: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.title.fontFamily,
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
  },
  preview: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  previewContainer: {
    justifyContent: 'flex-end',
    minHeight: typography.body.lineHeight * PREVIEW_COLLAPSED_LINES,
    position: 'relative',
  },
  expandOverlay: {
    bottom: 0,
    flexDirection: 'row',
    position: 'absolute',
    right: 0,
  },
  expandButton: {
    backgroundColor: colors.surface,
    minHeight: typography.body.lineHeight,
    paddingLeft: spacing.sm,
  },
  expandButtonPressed: {
    opacity: 1,
  },
  expandFade: {
    height: typography.body.lineHeight,
    width: 88,
  },
  expandButtonText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  skeletonTitle: {
    backgroundColor: colors.skeleton,
    borderRadius: 22,
    height: 26,
    width: 164,
  },
  skeletonText: {
    backgroundColor: colors.skeleton,
    borderRadius: 22,
    height: 42,
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
