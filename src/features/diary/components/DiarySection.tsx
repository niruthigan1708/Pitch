import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '../../../app/hooks';
import { formatEntryDate, type DiaryEntry } from '../../../domain/diary/diary';
import { favouriteKey } from '../../../domain/favourites/favourites';
import type { CatalogItem } from '../../../domain/item';
import type { HomeStackParamList } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { LocalPhoto } from '../../../shared/components/LocalPhoto';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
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
    <View style={{ gap: theme.spacing.md }}>
      <AppText variant="subtitle" accessibilityRole="header">
        Diary
      </AppText>
      {!isFavourite ? (
        <AppText color={theme.colors.textSecondary}>
          Add this {KIND_META[item.kind].singular} to your favourites with the
          heart to keep a diary about it.
        </AppText>
      ) : (
        <>
          {entries.length === 0 ? (
            <AppText color={theme.colors.textSecondary}>
              No entries yet. Write about a match, a moment or a visit, and add
              a photo if you like.
            </AppText>
          ) : (
            entries.map(entry => (
              <DiaryEntryCard
                key={entry.id}
                entry={entry}
                onPress={() => openEntry(entry.id)}
              />
            ))
          )}
          <PrimaryButton
            label="Add diary entry"
            icon="edit-3"
            variant="outline"
            onPress={() => openEntry()}
          />
        </>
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
  const date = formatEntryDate(entry.createdAt);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Diary entry from ${date}. ${entry.text}`}
      accessibilityHint="Opens the entry to edit or delete it"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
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
      <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {date}
        </AppText>
        <AppText numberOfLines={4}>{entry.text}</AppText>
      </View>
      <AppIcon name="chevron-right" color={theme.colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  flex: { flex: 1 },
});
