import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import {
  countByKind,
  filterFavourites,
  type Favourite,
  type FavouriteFilter,
} from '../../../domain/favourites/favourites';
import type { ItemSummary } from '../../../domain/item';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../../shared/components/SegmentedControl';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import { ItemCard } from '../../discover/components/ItemCard';
import { KIND_META } from '../../discover/kindMeta';
import { selectFavourites } from '../favouritesSlice';

type Props = FavouritesStackScreenProps<'FavouritesList'>;

const TWO_COLUMN_MIN_WIDTH = 700;

const FILTERS: readonly SegmentOption<FavouriteFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'player', label: KIND_META.player.plural },
  { value: 'team', label: KIND_META.team.plural },
  { value: 'ground', label: KIND_META.ground.plural },
];

function summaryLine(count: number): string {
  return count === 1 ? '1 favourite' : `${count} favourites`;
}

/** Saved favourites; works fully offline because each one stores its own card data. */
export function FavouritesScreen({ navigation }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= TWO_COLUMN_MIN_WIDTH ? 2 : 1;
  const favourites = useAppSelector(selectFavourites);
  const [filter, setFilter] = useState<FavouriteFilter>('all');

  const visible = useMemo(
    () => filterFavourites(favourites, filter),
    [favourites, filter],
  );
  const counts = useMemo(() => countByKind(favourites), [favourites]);

  const openDetails = useCallback(
    (item: ItemSummary) =>
      navigation.navigate('Details', { id: item.id, kind: item.kind }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Favourite }) => (
      <View style={[styles.cell, { padding: theme.spacing.xs }]}>
        <ItemCard item={item} onPress={openDetails} />
      </View>
    ),
    [openDetails, theme.spacing.xs],
  );

  if (favourites.length === 0) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any player, team or ground to save it here. Favourites stay on this device, even offline."
          actionLabel="Browse players"
          actionIcon="search"
          onAction={() => navigation.navigate('Home', { screen: 'HomeList' })}
        />
      </SafeAreaView>
    );
  }

  const filteredEmpty =
    filter === 'all' ? undefined : (
      <StatusView
        icon={KIND_META[filter].icon}
        title={`No favourite ${KIND_META[filter].plural.toLowerCase()} yet`}
        message={`Tap the heart on a ${KIND_META[filter].singular} in Discover to add it here.`}
        actionLabel="Show all favourites"
        actionIcon="heart"
        onAction={() => setFilter('all')}
      />
    );

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={[styles.summaryRow, { gap: theme.spacing.sm }]}>
          <View
            style={[
              styles.countPill,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs,
              },
            ]}
          >
            <AppText
              variant="caption"
              color={theme.colors.primary}
              style={styles.countText}
            >
              {summaryLine(counts.all)}
            </AppText>
          </View>
          <View style={[styles.offlineMeta, { gap: theme.spacing.xs }]}>
            <AppIcon
              name="check-circle"
              size={14}
              color={theme.colors.textMuted}
            />
            <AppText variant="caption" color={theme.colors.textSecondary}>
              Saved offline on this device
            </AppText>
          </View>
        </View>
        <SegmentedControl
          accessibilityLabel="Filter favourites"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </View>
      <FlatList
        key={`favourites-${columns}`}
        data={visible}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        numColumns={columns}
        ListEmptyComponent={filteredEmpty}
        contentContainerStyle={[
          styles.list,
          {
            paddingHorizontal: theme.spacing.md,
            paddingBottom: theme.spacing.xl,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  countPill: {},
  countText: { fontWeight: '700' },
  offlineMeta: { flexDirection: 'row', alignItems: 'center' },
  cell: { flex: 1 },
  list: { flexGrow: 1, width: '100%', maxWidth: 960, alignSelf: 'center' },
});
