import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  useFonts,
} from '@expo-google-fonts/manrope';
import { observer } from 'mobx-react-lite';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { FeedScreen } from './src/features/feed/screens/feed-screen';
import { PostDetailScreen } from './src/features/feed/screens/post-detail-screen';
import { AppProviders } from './src/providers/app-providers';
import { navigationStore } from './src/stores/navigation-store';
import { colors } from './src/theme/tokens';

const AppContent = observer(function AppContent() {
  if (navigationStore.selectedPostId) {
    return <PostDetailScreen postId={navigationStore.selectedPostId} />;
  }

  return <FeedScreen />;
});

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
});
