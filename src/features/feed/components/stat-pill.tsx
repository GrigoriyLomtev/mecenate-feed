import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import {
  Pressable,
  StyleSheet,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius, spacing, typography } from '../../../theme/tokens';
import { CommentIcon, HeartFilledIcon, HeartIcon } from './action-icons';

type StatPillProps = {
  kind: 'comment' | 'like';
  active?: boolean;
  animateValue?: boolean;
  disabled?: boolean;
  haptic?: boolean;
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
  animateValue = false,
  disabled = false,
  haptic = false,
  onPress,
  value,
}: StatPillProps) {
  const valueScale = useSharedValue(1);

  useEffect(() => {
    if (!animateValue) {
      return;
    }

    valueScale.value = withSequence(
      withTiming(1.18, { duration: 120 }),
      withSpring(1, { damping: 12, stiffness: 180 }),
    );
  }, [animateValue, value, valueScale]);

  const valueAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: valueScale.value }],
  }));

  const handlePress = () => {
    if (haptic) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }

    onPress?.();
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={disabled ? undefined : handlePress}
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
            <Animated.Text
              style={[
                styles.text,
                { color: palette.foregroundColor },
                animateValue && valueAnimatedStyle,
              ]}
            >
              {value}
            </Animated.Text>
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
