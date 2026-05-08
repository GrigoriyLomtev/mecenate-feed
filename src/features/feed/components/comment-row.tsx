import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../../theme/tokens';
import { Comment } from '../types';
import { HeartFilledIcon, HeartIcon } from './action-icons';
import { Avatar } from './avatar';

type CommentRowProps = {
  comment: Comment;
};

function getFallbackCommentLikes(commentId: string) {
  // TODO: заменить клиентскую генерацию, когда API комментариев начнет отдавать лайки.
  const hash = commentId.split('').reduce((acc, char) => {
    return (acc * 31 + char.charCodeAt(0)) % 997;
  }, 7);

  return (hash % 4) + 1;
}

export function CommentRow({ comment }: CommentRowProps) {
  const likesCount = getFallbackCommentLikes(comment.id);
  const isLikedFallback = likesCount === 3;

  return (
    <View style={styles.row}>
      <Avatar
        displayName={comment.author.displayName}
        size={34}
        uri={comment.author.avatarUrl}
      />
      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.author}>
          {comment.author.displayName}
        </Text>
        <Text style={styles.text}>{comment.text}</Text>
      </View>
      <View style={styles.likes}>
        {isLikedFallback ? (
          <HeartFilledIcon color={colors.like} size={15} />
        ) : (
          <HeartIcon color={colors.icon} size={15} />
        )}
        <Text
          style={[
            styles.likesText,
            isLikedFallback && styles.likesTextActive,
          ]}
        >
          {likesCount}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  author: {
    color: colors.textPrimary,
    flex: 1,
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  text: {
    color: colors.textPrimary,
    fontFamily: typography.body.fontFamily,
    fontSize: 14,
    lineHeight: 20,
  },
  likes: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  likesText: {
    color: colors.icon,
    fontFamily: typography.button.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  likesTextActive: {
    color: colors.icon,
  },
});
