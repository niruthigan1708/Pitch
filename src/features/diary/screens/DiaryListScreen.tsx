import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import { formatDay } from '../../../domain/diary/diaryDate';
import {
  diaryMonths,
  filterDiaryItems,
  hasDiaryFilters,
  monthKeyLabel,
  NO_DIARY_FILTERS,
  type DiaryFilters,
  type DiaryKindFilter,
  type DiaryListItem,
  type DiaryMonthFilter,
} from '../../../domain/diary/diarySearch';
import { parseFavouriteKey } from '../../../domain/favourites/favourites';
import { ITEM_KINDS } from '../../../domain/item';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { LocalPhoto } from '../../../shared/components/LocalPhoto';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { SearchField } from '../../../shared/components/SearchField';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../../shared/components/SegmentedControl';
import { StatusView } from '../../../shared/components/StatusView';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { KIND_META } from '../../discover/kindMeta';
import { selectDiaryListItems } from '../diarySlice';
import { photoUri } from '../services/photoStorage';

type Props = HomeStackScreenProps<'DiaryList'>;

const THUMB_SIZE = 52;

const KIND_OPTIONS: readonly SegmentOption<DiaryKindFilter>[] = [
  { value: 'all', label: 'All' },
  ...ITEM_KINDS.map(kind => ({
    value: kind,
    label: KIND_META[kind].plural,
    icon: KIND_META[kind].icon,
  })),
];

/**
 * Every diary entry in one place, newest first. Search matches the entry
 * text and the player, team or ground name; chips filter by kind and month.
 */
export function DiaryListScreen({ navigation }: Props) {
  const theme = useTheme();
  const items = useAppSelector(selectDiaryListItems);
  const [filters, setFilters] = useState<DiaryFilters>(NO_DIARY_FILTERS);

  const months = useMemo(() => diaryMonths(items), [items]);
  const monthOptions = useMemo<readonly SegmentOption<DiaryMonthFilter>[]>(
    () => [
      { value: 'all', label: 'All months' },
      ...months.map(key => ({ value: key, label: monthKeyLabel(key) })),
    ],
    [months],
  );
  const visible = useMemo(
    () => filterDiaryItems(items, filters),
    [items, filters],
  );

  const update = (patch: Partial<DiaryFilters>) =>
    setFilters(current => ({ ...current, ...patch }));

  const openEntry = ({ entry }: DiaryListItem) => {
    const ref = parseFavouriteKey(entry.itemKey);
    if (ref) {
      navigation.navigate('DiaryEntry', { ...ref, entryId: entry.id });
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          icon="book-open"
          title="No diary entries yet"
          message="Save a player, team or ground with the heart, then write about it from its page."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <FlatList
        data={visible}
        keyExtractor={item => item.entry.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing.lg, gap: theme.spacing.sm },
        ]}
        ListHeaderComponent={
          <View
            style={{ gap: theme.spacing.md, paddingBottom: theme.spacing.xs }}
          >
            <SearchField
              value={filters.query}
              onChangeText={query => update({ query })}
              placeholder="Search entries or names"
              accessibilityLabel="Search diary entries"
            />
            <SegmentedControl
              variant="pills"
              options={KIND_OPTIONS}
              value={filters.kind}
              onChange={kind => update({ kind })}
              accessibilityLabel="Filter by kind"
            />
            {months.length > 1 ? (
              <SegmentedControl
                variant="pills"
                options={monthOptions}
                value={filters.month}
                onChange={month => update({ month })}
                accessibilityLabel="Filter by month"
              />
            ) : null}
            <AppText
              variant="caption"
              color={theme.colors.textMuted}
              accessibilityLiveRegion="polite"
            >
              {visible.length === items.length
                ? `${items.length} ${items.length === 1 ? 'entry' : 'entries'}`
                : `${visible.length} of ${items.length} entries`}
            </AppText>
          </View>
        }
        ListEmptyComponent={
          <StatusView
            icon="search"
            title="No matching entries"
            message="Try another word, or clear the filters."
            actionLabel={hasDiaryFilters(filters) ? 'Clear filters' : undefined}
            actionIcon="x"
            onAction={() => setFilters(NO_DIARY_FILTERS)}
          />
        }
        renderItem={({ item }) => (
          <DiaryListCard item={item} onPress={() => openEntry(item)} />
        )}
      />
    </SafeAreaView>
  );
}

function DiaryListCard({
  item,
  onPress,
}: {
  item: DiaryListItem;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { entry } = item;
  const date = formatDay(entry.date);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${date}. ${entry.text}`}
      accessibilityHint="Opens the entry to edit or delete it"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        cardSurface(theme),
        {
          padding: theme.spacing.md,
          gap: theme.spacing.md,
          minHeight: theme.minTouchTarget,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {entry.photo ? (
        <LocalPhoto uri={photoUri(entry.photo)} size={THUMB_SIZE} />
      ) : (
        <RemoteImage
          uri={item.imageUrl}
          size={THUMB_SIZE}
          fallbackIcon={KIND_META[item.kind].icon}
          resizeMode={KIND_META[item.kind].imageFit}
          rounded={item.kind === 'player'}
        />
      )}
      <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
        <View style={[styles.row, { gap: theme.spacing.xs }]}>
          <AppIcon name="calendar" size={12} color={theme.colors.primary} />
          <AppText
            variant="caption"
            color={theme.colors.primary}
            style={styles.bold}
          >
            {date}
          </AppText>
        </View>
        <AppText variant="subtitle" numberOfLines={1}>
          {item.title}
        </AppText>
        <AppText
          variant="caption"
          color={theme.colors.textSecondary}
          numberOfLines={2}
        >
          {entry.text}
        </AppText>
      </View>
      <AppIcon
        name="chevron-right"
        size={theme.iconSize.sm}
        color={theme.colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  card: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
});
