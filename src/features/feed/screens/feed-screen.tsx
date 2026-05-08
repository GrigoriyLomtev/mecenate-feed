import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { observer } from 'mobx-react-lite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { feedUiStore } from '../../../stores/feed-ui-store';
import { navigationStore } from '../../../stores/navigation-store';
import { colors, fontFamilies, spacing } from '../../../theme/tokens';
import { FeedErrorState } from '../components/feed-error-state';
import { PostCard } from '../components/post-card';
import { PrimaryButton } from '../components/primary-button';
import { SkeletonCard } from '../components/skeleton-card';
import { useFeedQuery } from '../hooks/use-feed-query';
import { FeedTierFilter, Post } from '../types';

const LOADING_ITEMS = ['loading-1', 'loading-2'];
const FEED_TOP_OFFSET = 16;
const FEED_FILTERS: Array<{
  label: string;
  value: FeedTierFilter;
}> = [
  { label: 'Все', value: 'all' },
  { label: 'Бесплатные', value: 'free' },
  { label: 'Платные', value: 'paid' },
];

function FeedFilterTabs() {
  return (
    <View style={styles.tabs}>
      {FEED_FILTERS.map((filter) => {
        const isActive = feedUiStore.tierFilter === filter.value;

        return (
          <Pressable
            accessibilityRole="button"
            key={filter.value}
            onPress={() => feedUiStore.setTierFilter(filter.value)}
            style={({ pressed }) => [
              styles.tab,
              isActive && styles.tabActive,
              pressed && styles.tabPressed,
            ]}
          >
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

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

export const FeedScreen = observer(function FeedScreen() {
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
  } = useFeedQuery(feedUiStore.tierFilter);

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
          ListHeaderComponent={<FeedFilterTabs />}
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
        <FeedFilterTabs />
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
        ListHeaderComponent={<FeedFilterTabs />}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.35}
        refreshControl={refreshControl}
        renderItem={({ item }) => (
          <PostCard
            onPress={() => navigationStore.openPost(item.id)}
            post={item}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
});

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
  tabs: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    padding: spacing.xs,
  },
  tab: {
    alignItems: 'center',
    borderRadius: 22,
    flex: 1,
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabPressed: {
    opacity: 0.88,
  },
  tabText: {
    color: colors.textSecondary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  tabTextActive: {
    color: colors.surface,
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
