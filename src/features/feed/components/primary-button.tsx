import {
  Pressable,
  PressableStateCallbackType,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '../../../theme/tokens';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
};

function getHoveredState(
  state: PressableStateCallbackType,
): boolean {
  return Boolean((state as PressableStateCallbackType & { hovered?: boolean }).hovered);
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  fullWidth = false,
}: PrimaryButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={(state) => {
        const hovered = getHoveredState(state);

        return [
          styles.button,
          fullWidth && styles.fullWidth,
          hovered && !disabled && styles.buttonHovered,
          state.pressed && !disabled && styles.buttonPressed,
          disabled && styles.buttonDisabled,
        ];
      }}
    >
      <Text style={[styles.label, disabled && styles.labelDisabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: spacing.xl,
  } satisfies ViewStyle,
  buttonHovered: {
    backgroundColor: colors.primaryHover,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    backgroundColor: colors.primaryMuted,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    color: colors.surface,
    fontFamily: typography.button.fontFamily,
    fontSize: typography.button.fontSize,
    lineHeight: typography.button.lineHeight,
  },
  labelDisabled: {
    opacity: 0.75,
  },
});
