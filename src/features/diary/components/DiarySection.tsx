import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '../../../app/hooks';
import type { DiaryEntry } from '../../../domain/diary/diary';
import { formatDay } from '../../../domain/diary/diaryDate';
import { favouriteKey } from '../../../domain/favourites/favourites';
import type { CatalogItem } from '../../../domain/item';
import type { HomeStackParamList } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { LocalPhoto } from '../../../shared/components/LocalPhoto';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { KIND_META } from '../../discover/kindMeta';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import { makeSelectEntriesForItem } from '../diarySlice';
import { photoUri } from '../services/photoStorage';

const THUMB_SIZE = 64;

// Home and Favourites both register a DiaryEntry route with the same params.
type DiaryNavigation = NativeStackNavigationProp<
  HomeStackParamList,
  'DiaryEntry'
>;

/** Diary block on Details. Only favourites can have diary entries. */
export function DiarySection({ item }: { item: CatalogItem }) {
  const theme = useTheme();
  const navigation = useNavigation<DiaryNavigation>();
  const key = favouriteKey(item.kind, item.id);
  const selectEntries = useMemo(makeSelectEntriesForItem, []);
  const entries = useAppSelector(state => selectEntries(state, key));
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, item.kind, item.id),
  );

  const openEntry = (entryId?: string) =>
    navigation.navigate('DiaryEntry', {
      id: item.id,
      kind: item.kind,
      ...(entryId ? { entryId } : {}),
    });

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={styles.sectionHeader}>
        <AppText
          variant="overline"
          color={theme.colors.textMuted}
          accessibilityRole="header"
          style={{ paddingHorizontal: theme.spacing.xs }}
        >
          DIARY
        </AppText>
        {isFavourite && entries.length > 0 ? (
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xxs,
              },
            ]}
          >
            <AppText variant="caption" color={theme.colors.textSecondary}>
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </AppText>
          </View>
        ) : null}
      </View>

      {!isFavourite ? (
        <View
          style={[
            cardSurface(theme),
            styles.emptyCard,
            { padding: theme.spacing.lg, gap: theme.spacing.md },
          ]}
        >
          <View
            style={[
              styles.emptyBadge,
              {
                backgroundColor: theme.colors.favouriteSurface,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <AppIcon
              name="heart"
              size={theme.iconSize.sm}
              color={theme.colors.favourite}
            />
          </View>
          <AppText color={theme.colors.textSecondary} style={styles.flex}>
            Add this {KIND_META[item.kind].singular} to your favourites with the
            heart to keep a diary about it.
          </AppText>
        </View>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {entries.length === 0 ? (
            <View
              style={[
                cardSurface(theme),
                styles.emptyCard,
                { padding: theme.spacing.lg, gap: theme.spacing.md },
              ]}
            >
              <View
                style={[
                  styles.emptyBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <AppIcon
                  name="book-open"
                  size={theme.iconSize.sm}
                  color={theme.colors.primary}
                />
              </View>
              <AppText color={theme.colors.textSecondary} style={styles.flex}>
                No entries yet. Write about a match, a moment or a visit, and
                add a photo if you like.
              </AppText>
            </View>
          ) : (
            <View style={{ gap: theme.spacing.sm }}>
              {entries.map(entry => (
                <DiaryEntryCard
                  key={entry.id}
                  entry={entry}
                  onPress={() => openEntry(entry.id)}
                />
              ))}
            </View>
          )}
          <PrimaryButton
            label="Add diary entry"
            icon="edit-3"
            variant="outline"
            onPress={() => openEntry()}
          />
        </View>
      )}
    </View>
  );
}

function DiaryEntryCard({
  entry,
  onPress,
}: {
  entry: DiaryEntry;
  onPress: () => void;
}) {
  const theme = useTheme();
  const date = formatDay(entry.date);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Diary entry from ${date}. ${entry.text}`}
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
      ) : null}
      <View style={[styles.flex, { gap: theme.spacing.xs }]}>
        <View style={[styles.dateRow, { gap: theme.spacing.xs }]}>
          <AppIcon name="calendar" size={12} color={theme.colors.primary} />
          <AppText
            variant="caption"
            color={theme.colors.primary}
            style={styles.dateText}
          >
            {date}
          </AppText>
        </View>
        <AppText numberOfLines={4}>{entry.text}</AppText>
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countBadge: { borderWidth: 1 },
  emptyCard: { flexDirection: 'row', alignItems: 'center' },
  emptyBadge: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { flexDirection: 'row', alignItems: 'center' },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  dateText: { fontWeight: '700' },
  flex: { flex: 1 },
});
