import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import type { CatalogItem, ItemKind, ItemSummary } from '../../../domain/item';
import {
  failureMessage,
  fallbackMessage,
  isFallbackOrigin,
  type DataOrigin,
  type FallbackReason,
} from '../../../domain/catalog/fallback';
import { filterByQuery } from '../../../domain/catalog/search';
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { CatalogListSkeleton } from '../../../shared/components/Skeleton';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import { KIND_META } from '../kindMeta';
import { ItemCard } from './ItemCard';

/** Two columns from this width (tablets, landscape). */
const TWO_COLUMN_MIN_WIDTH = 700;

const SEARCH_HINTS: Record<ItemKind, string> = {
  player:
    'Try part of a name, a country such as Sri Lanka, or a role such as bowler.',
  team: 'Try part of a team name or its short name, such as CSK.',
  ground: 'Try part of a ground name or a city, such as Chennai.',
};

export interface CatalogListProps {
  kind: ItemKind;
  items: CatalogItem[];
  isLoading: boolean;
  isFetching: boolean;
  /** Set when loading failed and there is nothing at all to show. */
  failed: boolean;
  failureReason?: FallbackReason;
  origin?: DataOrigin;
  fallbackReason?: FallbackReason;
  onRetry: () => void;
  onPressItem: (item: ItemSummary) => void;
  /** Lazy loading (Players, Grounds). */
  hasMore?: boolean;
  isFetchingMore?: boolean;
  onLoadMore?: () => void;
  /** Search text; while searching, the remaining pages load automatically. */
  query?: string;
  onClearQuery?: () => void;
  /** Optional extra filter predicate (e.g. player role chip). */
  extraFilter?: (item: CatalogItem) => boolean;
  /** True when an extra filter is active, to load remaining pages and show clear state. */
  hasActiveFilter?: boolean;
  onClearFilters?: () => void;
  /** Replaces the heart on each card (the My XI picker uses an add button). */
  renderTrailing?: (item: CatalogItem) => React.ReactNode;
}

export function CatalogList({
  kind,
  items,
  isLoading,
  isFetching,
  failed,
  failureReason,
  origin,
  fallbackReason,
  onRetry,
  onPressItem,
  hasMore = false,
  isFetchingMore = false,
  onLoadMore,
  query = '',
  onClearQuery,
  extraFilter,
  hasActiveFilter = false,
  onClearFilters,
  renderTrailing,
}: CatalogListProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= TWO_COLUMN_MIN_WIDTH ? 2 : 1;
  const meta = KIND_META[kind];

  const searching = query.trim().length > 0;
  const filtering = searching || hasActiveFilter;
  const visible = useMemo(() => {
    const byQuery = filterByQuery(items, query);
    return extraFilter ? byQuery.filter(extraFilter) : byQuery;
  }, [items, query, extraFilter]);

  // A search or role filter should cover every squad, not only the pages loaded so far.
  useEffect(() => {
    if (filtering && hasMore && !isFetchingMore && !failed) {
      onLoadMore?.();
    }
  }, [filtering, hasMore, isFetchingMore, failed, onLoadMore]);

  const renderItem = useCallback(
    ({ item }: { item: CatalogItem }) => (
      <View style={[styles.cell, { padding: theme.spacing.xs }]}>
        <ItemCard
          item={item}
          onPress={onPressItem}
          trailing={renderTrailing?.(item)}
        />
      </View>
    ),
    [onPressItem, renderTrailing, theme.spacing.xs],
  );

  if (isLoading && items.length === 0) {
    return (
      <CatalogListSkeleton label={`Loading ${meta.plural.toLowerCase()}…`} />
    );
  }

  if (failed && items.length === 0) {
    return (
      <StatusView
        icon="cloud-off"
        title={`Couldn't load ${meta.plural.toLowerCase()}`}
        message={failureMessage(failureReason)}
        actionLabel="Retry"
        onAction={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <StatusView
        icon={meta.icon}
        title={`No ${meta.plural.toLowerCase()} found`}
        message="Nothing to show yet. Try again in a moment."
        actionLabel="Retry"
        onAction={onRetry}
      />
    );
  }

  if (filtering && visible.length === 0 && !(hasMore || isFetchingMore)) {
    return (
      <StatusView
        icon="search"
        title={
          searching
            ? `No ${meta.plural.toLowerCase()} match "${query.trim()}"`
            : `No matching ${meta.plural.toLowerCase()}`
        }
        message={SEARCH_HINTS[kind]}
        actionLabel={searching ? 'Clear search' : 'Clear filters'}
        actionIcon="x"
        onAction={onClearFilters ?? onClearQuery}
      />
    );
  }

  const header = isFallbackOrigin(origin) ? (
    <View style={{ padding: theme.spacing.xs }}>
      <Notice
        tone="warning"
        message={fallbackMessage(fallbackReason)}
        actionLabel={isFetching ? 'Retrying…' : 'Retry'}
        actionDisabled={isFetching}
        onAction={onRetry}
      />
    </View>
  ) : undefined;

  const footer = isFetchingMore ? (
    <View
      style={[
        styles.footer,
        { padding: theme.spacing.lg, gap: theme.spacing.sm },
      ]}
    >
      <ActivityIndicator color={theme.colors.primary} />
      <AppText color={theme.colors.textSecondary}>
        {filtering
          ? 'Searching more squads…'
          : `Loading more ${meta.plural.toLowerCase()}…`}
      </AppText>
    </View>
  ) : hasMore && onLoadMore && !filtering ? (
    <View style={{ padding: theme.spacing.lg }}>
      <PrimaryButton
        label={`Load more ${meta.plural.toLowerCase()}`}
        icon="chevron-down"
        variant="outline"
        onPress={onLoadMore}
      />
    </View>
  ) : undefined;

  return (
    <FlatList
      key={`${kind}-${columns}`}
      data={visible}
      keyExtractor={item => `${item.kind}:${item.id}`}
      renderItem={renderItem}
      numColumns={columns}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasMore && !isFetchingMore) {
          onLoadMore?.();
        }
      }}
      contentContainerStyle={{
        paddingHorizontal: theme.spacing.md,
        paddingBottom: theme.spacing.xl,
      }}
    />
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
