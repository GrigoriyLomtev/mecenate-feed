import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../../../theme/tokens';
import { PrimaryButton } from './primary-button';

type FeedErrorStateProps = {
  onRetry: () => void;
};

export function FeedErrorState({ onRetry }: FeedErrorStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Image
          resizeMode="contain"
          source={require('../assets/fetch-failed.png')}
          style={styles.illustration}
        />

        <Text style={styles.title}>Не удалось загрузить публикации</Text>

        <PrimaryButton fullWidth label="Повторить" onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    rowGap: spacing.lg,
    ...shadows.card,
  },
  illustration: {
    height: 112,
    width: 108,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.subtitle.fontFamily,
    fontSize: typography.subtitle.fontSize,
    lineHeight: typography.subtitle.lineHeight,
    textAlign: 'center',
  },
});
