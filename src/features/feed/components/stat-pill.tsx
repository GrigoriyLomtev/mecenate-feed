import {
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../../theme/tokens';
import { CommentIcon, HeartFilledIcon, HeartIcon } from './action-icons';

type StatPillProps = {
  kind: 'comment' | 'like';
  active?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  value: number;
};

type ActionState = {
  hovered?: boolean;
  pressed: boolean;
};

function isHovered(state: ActionState) {
  return Boolean((state as ActionState & { hovered?: boolean }).hovered);
}

function getActionPalette({
  active,
  disabled,
  hovered,
  pressed,
}: ActionState & { active: boolean; disabled: boolean }) {
  if (disabled) {
    return {
      backgroundColor: active ? colors.likeMuted : colors.actionDisabled,
      foregroundColor: active ? colors.surface : colors.actionDisabledText,
    };
  }

  if (active) {
    if (pressed) {
      return {
        backgroundColor: colors.likePressed,
        foregroundColor: colors.surface,
      };
    }

    if (hovered) {
      return {
        backgroundColor: colors.likeHover,
        foregroundColor: colors.surface,
      };
    }

    return {
      backgroundColor: colors.like,
      foregroundColor: colors.surface,
    };
  }

  if (pressed) {
    return {
      backgroundColor: colors.actionPressed,
      foregroundColor: colors.icon,
    };
  }

  if (hovered) {
    return {
      backgroundColor: colors.actionHover,
      foregroundColor: colors.icon,
    };
  }

  return {
    backgroundColor: colors.surfaceMuted,
    foregroundColor: colors.icon,
  };
}

export function StatPill({
  kind,
  active = false,
  disabled = false,
  onPress,
  value,
}: StatPillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={disabled ? undefined : (onPress ?? (() => undefined))}
      style={(state) => {
        const actionState: ActionState = {
          hovered: isHovered(state),
          pressed: state.pressed,
        };
        const palette = getActionPalette({
          active,
          disabled,
          hovered: actionState.hovered,
          pressed: actionState.pressed,
        });

        return [
          styles.pill,
          { backgroundColor: palette.backgroundColor },
          actionState.pressed && !disabled && styles.pillPressed,
        ];
      }}
    >
      {(state) => {
        const actionState: ActionState = {
          hovered: isHovered(state),
          pressed: state.pressed,
        };
        const palette = getActionPalette({
          active,
          disabled,
          hovered: actionState.hovered,
          pressed: actionState.pressed,
        });

        return (
          <>
            {kind === 'like' ? (
              active ? (
                <HeartFilledIcon color={palette.foregroundColor} />
              ) : (
                <HeartIcon color={palette.foregroundColor} />
              )
            ) : (
              <CommentIcon color={palette.foregroundColor} />
            )}
            <Text style={[styles.text, { color: palette.foregroundColor }]}>
              {value}
            </Text>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    borderRadius: radius.full,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.md,
  },
  pillPressed: {
    transform: [{ scale: 0.98 }],
  },
  text: {
    fontFamily: typography.button.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});
