import React, { useCallback } from 'react';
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
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import { KIND_META } from '../kindMeta';
import { ItemCard } from './ItemCard';

/** Two columns from this width (tablets, landscape). */
const TWO_COLUMN_MIN_WIDTH = 700;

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
}: CatalogListProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= TWO_COLUMN_MIN_WIDTH ? 2 : 1;
  const meta = KIND_META[kind];

  const renderItem = useCallback(
    ({ item }: { item: CatalogItem }) => (
      <View style={[styles.cell, { padding: theme.spacing.xs }]}>
        <ItemCard item={item} onPress={onPressItem} />
      </View>
    ),
    [onPressItem, theme.spacing.xs],
  );

  if (isLoading && items.length === 0) {
    return (
      <StatusView loading title={`Loading ${meta.plural.toLowerCase()}…`} />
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
        Loading more {meta.plural.toLowerCase()}…
      </AppText>
    </View>
  ) : hasMore && onLoadMore ? (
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
      data={items}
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
