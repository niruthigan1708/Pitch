import React, { useMemo } from 'react';
import type { CatalogItem, ItemSummary } from '../../../domain/item';
import { worstOrigin } from '../../../domain/catalog/fallback';
import {
  reasonFromError,
  useGetGroundsPageInfiniteQuery,
  useGetPlayersPageInfiniteQuery,
  useGetTeamsQuery,
  type CatalogPage,
} from '../api/sportsDbApi';
import { CatalogList, type CatalogListProps } from './CatalogList';

type SegmentListProps = {
  onPressItem: (item: ItemSummary) => void;
} & Pick<
  CatalogListProps,
  | 'query'
  | 'onClearQuery'
  | 'extraFilter'
  | 'hasActiveFilter'
  | 'onClearFilters'
  | 'renderTrailing'
>;

/** Teams: one API call for all 10 IPL teams. */
export function TeamsList({ onPressItem, ...search }: SegmentListProps) {
  const query = useGetTeamsQuery();
  return (
    <CatalogList
      kind="team"
      items={query.data?.items ?? []}
      isLoading={query.isLoading}
      isFetching={query.isFetching}
      failed={query.isError}
      failureReason={reasonFromError(query.error)}
      origin={query.data?.origin}
      fallbackReason={query.data?.reason}
      onRetry={() => query.refetch()}
      onPressItem={onPressItem}
      {...search}
    />
  );
}

/** Flattens infinite-query pages, removing duplicates across pages. */
function usePagedItems(pages: CatalogPage[] | undefined) {
  return useMemo(() => {
    const seen = new Set<string>();
    const items: CatalogItem[] = [];
    for (const page of pages ?? []) {
      for (const item of page.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          items.push(item);
        }
      }
    }
    return { items, ...worstOrigin(pages ?? []) };
  }, [pages]);
}

/** Players: squads are loaded a couple of teams at a time, on demand. */
export function PlayersList({ onPressItem, ...search }: SegmentListProps) {
  const query = useGetPlayersPageInfiniteQuery();
  const { items, origin, reason } = usePagedItems(query.data?.pages);
  return (
    <CatalogList
      kind="player"
      items={items}
      isLoading={query.isLoading}
      isFetching={query.isFetching}
      failed={query.isError}
      failureReason={reasonFromError(query.error)}
      origin={query.data ? origin : undefined}
      fallbackReason={reason}
      onRetry={() => query.refetch()}
      onPressItem={onPressItem}
      {...search}
      hasMore={query.hasNextPage}
      isFetchingMore={query.isFetchingNextPage}
      onLoadMore={() => query.fetchNextPage()}
    />
  );
}

/** Grounds: each team's home venue is looked up a few at a time. */
export function GroundsList({ onPressItem, ...search }: SegmentListProps) {
  const query = useGetGroundsPageInfiniteQuery();
  const { items, origin, reason } = usePagedItems(query.data?.pages);
  return (
    <CatalogList
      kind="ground"
      items={items}
      isLoading={query.isLoading}
      isFetching={query.isFetching}
      failed={query.isError}
      failureReason={reasonFromError(query.error)}
      origin={query.data ? origin : undefined}
      fallbackReason={reason}
      onRetry={() => query.refetch()}
      onPressItem={onPressItem}
      {...search}
      hasMore={query.hasNextPage}
      isFetchingMore={query.isFetchingNextPage}
      onLoadMore={() => query.fetchNextPage()}
    />
  );
}
