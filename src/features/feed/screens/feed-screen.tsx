import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fontFamilies, spacing } from '../../../theme/tokens';
import { FeedErrorState } from '../components/feed-error-state';
import { PostCard } from '../components/post-card';
import { PrimaryButton } from '../components/primary-button';
import { SkeletonCard } from '../components/skeleton-card';
import { useFeedQuery } from '../hooks/use-feed-query';
import { Post } from '../types';

const LOADING_ITEMS = ['loading-1', 'loading-2'];
const FEED_TOP_OFFSET = 16;

function renderFooter(
  hasNextPage: boolean,
  isFetchingNextPage: boolean,
  isFetchNextPageError: boolean,
  onRetry: () => void,
) {
  if (isFetchingNextPage) {
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isFetchNextPageError) {
    return (
      <View style={styles.paginationError}>
        <Text style={styles.paginationErrorText}>
          Не удалось загрузить публикации
        </Text>
        <PrimaryButton label="Повторить" onPress={onRetry} />
      </View>
    );
  }

  if (!hasNextPage) {
    return <View style={styles.footerSpacer} />;
  }

  return null;
}

export function FeedScreen() {
  const insets = useSafeAreaInsets();
  const {
    posts,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isRefetching,
  } = useFeedQuery();

  const refreshControl = (
    <RefreshControl
      colors={[colors.primary]}
      onRefresh={() => void refetch()}
      refreshing={isRefetching && !isFetchingNextPage}
      tintColor={colors.primary}
    />
  );

  if (isPending) {
    return (
      <View style={[styles.screen, { paddingBottom: insets.bottom, paddingTop: insets.top }]}>
        <StatusBar
          backgroundColor={colors.background}
          style="dark"
          translucent={false}
        />
        <FlatList
          contentContainerStyle={styles.listContent}
          data={LOADING_ITEMS}
          keyExtractor={(item) => item}
          renderItem={() => <SkeletonCard />}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  }

  if (isError && posts.length === 0) {
    return (
      <View style={[styles.screen, { paddingBottom: insets.bottom, paddingTop: insets.top }]}>
        <StatusBar
          backgroundColor={colors.background}
          style="dark"
          translucent={false}
        />
        <FeedErrorState onRetry={() => void refetch()} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom, paddingTop: insets.top }]}>
      <StatusBar
        backgroundColor={colors.background}
        style="dark"
        translucent={false}
      />
      <FlatList
        contentContainerStyle={styles.listContent}
        data={posts}
        keyExtractor={(item: Post) => item.id}
        ListFooterComponent={renderFooter(
          Boolean(hasNextPage),
          isFetchingNextPage,
          isFetchNextPageError,
          () => void fetchNextPage(),
        )}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.35}
        refreshControl={refreshControl}
        renderItem={({ item }) => <PostCard post={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  listContent: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: FEED_TOP_OFFSET,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  footerSpacer: {
    height: spacing.md,
  },
  paginationError: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    gap: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  paginationErrorText: {
    color: colors.textPrimary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
