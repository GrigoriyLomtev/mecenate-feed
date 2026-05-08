import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, fontFamilies, radius, typography } from '../../../theme/tokens';

type AvatarProps = {
  displayName: string;
  uri: string;
  size?: number;
};

function getInitials(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({ displayName, size = 40, uri }: AvatarProps) {
  const [hasError, setHasError] = useState(false);
  const avatarStyle = {
    borderRadius: radius.full,
    height: size,
    width: size,
  };

  if (hasError) {
    return (
      <View style={[styles.avatarFallback, avatarStyle]}>
        <Text style={styles.avatarInitials}>{getInitials(displayName)}</Text>
      </View>
    );
  }

  return (
    <Image
      onError={() => setHasError(true)}
      source={{ uri }}
      style={avatarStyle}
    />
  );
}

const styles = StyleSheet.create({
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
  },
  avatarInitials: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});
