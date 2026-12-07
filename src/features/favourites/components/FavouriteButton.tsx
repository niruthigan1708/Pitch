import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { ItemSummary } from '../../../domain/item';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectIsFavourite, toggleFavourite } from '../favouritesSlice';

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
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, item.kind, item.id),
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite
          ? `Remove ${item.title} from favourites`
          : `Add ${item.title} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}
      onPress={() => dispatch(toggleFavourite(item))}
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
