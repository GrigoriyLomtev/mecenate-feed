import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../../theme/tokens';

function SkeletonBlock({
  height,
  radiusValue = radius.md,
  width,
}: {
  height: number;
  radiusValue?: number;
  width: number | `${number}%`;
}) {
  return <View style={[styles.block, { borderRadius: radiusValue, height, width }]} />;
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <SkeletonBlock height={40} width={40} />
        <SkeletonBlock height={20} width={120} />
      </View>

      <View style={styles.image} />

      <View style={styles.body}>
        <SkeletonBlock height={26} radiusValue={22} width={164} />
        <SkeletonBlock height={20} radiusValue={22} width={'100%'} />
      </View>

      <View style={styles.actions}>
        <SkeletonBlock height={36} width={64} />
        <SkeletonBlock height={36} width={64} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  block: {
    backgroundColor: colors.skeleton,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  image: {
    aspectRatio: 1,
    backgroundColor: colors.skeleton,
    marginTop: spacing.lg,
    width: '100%',
  },
  body: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
