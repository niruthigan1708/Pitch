import React from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector, useAppStore } from '../../../app/hooks';
import { planFavouriteRemoval } from '../../../domain/diary/diary';
import type { ItemSummary } from '../../../domain/item';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeProvider';
import { removeFavouriteWithDiary } from '../../diary/diaryThunks';
import { addFavourite, selectIsFavourite } from '../favouritesSlice';

interface FavouriteButtonProps {
  item: ItemSummary;
}

/**
 * Feather heart that adds or removes a favourite. Every heart reads the same
 * Redux state, so Home cards, Details and Favourites always agree.
 * Feather has no filled heart, so "on" is shown by colour and a tinted circle.
 */
export function FavouriteButton({ item }: FavouriteButtonProps) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, item.kind, item.id),
  );

  const onPress = () => {
    if (!isFavourite) {
      dispatch(addFavourite(item));
      return;
    }
    const remove = () =>
      dispatch(removeFavouriteWithDiary({ kind: item.kind, id: item.id }));
    // Read the diary only on press, so every card does not re-render on diary changes.
    const plan = planFavouriteRemoval(
      store.getState().diary,
      item.kind,
      item.id,
    );
    if (!plan.needsConfirmation) {
      remove();
      return;
    }
    const count = plan.entryIds.length;
    Alert.alert(
      'Remove from favourites?',
      `${item.title} has ${count} diary ${
        count === 1 ? 'entry' : 'entries'
      }. Removing it from favourites also deletes ${
        count === 1 ? 'that entry' : 'those entries'
      } and their photos.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: remove },
      ],
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite
          ? `Remove ${item.title} from favourites`
          : `Add ${item.title} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}
      onPress={onPress}
      testID={`favourite-${item.kind}-${item.id}`}
      style={({ pressed }) => [
        styles.button,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.pill,
          backgroundColor: isFavourite
            ? theme.colors.favouriteSurface
            : 'transparent',
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon
        name="heart"
        size={theme.iconSize.md}
        color={isFavourite ? theme.colors.favourite : theme.colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
});
