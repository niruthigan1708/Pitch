import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ItemSummary } from '../../../domain/item';
import { AppText } from '../../../shared/components/AppText';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { KIND_META } from '../kindMeta';

const IMAGE_SIZE = 72;

interface ItemCardProps {
  item: ItemSummary;
  onPress: (item: ItemSummary) => void;
  /** Button beside the card body; defaults to the favourite heart. */
  trailing?: React.ReactNode;
}

/**
 * List card used by Home and Favourites. The card body opens Details and the
 * heart is a separate button beside it (not nested), so screen readers
 * announce two clear actions.
 */
function ItemCardComponent({ item, onPress, trailing }: ItemCardProps) {
  const theme = useTheme();
  const meta = KIND_META[item.kind];

  return (
    <View
      style={[
        styles.card,
        cardSurface(theme),
        { paddingRight: theme.spacing.sm },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          item.subtitle ? `${item.title}. ${item.subtitle}` : item.title
        }
        accessibilityHint={`Opens ${meta.singular} details`}
        onPress={() => onPress(item)}
        style={({ pressed }) => [
          styles.body,
          {
            padding: theme.spacing.md,
            gap: theme.spacing.md,
            minHeight: theme.minTouchTarget,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <RemoteImage
          uri={item.imageUrl}
          size={IMAGE_SIZE}
          fallbackIcon={meta.icon}
          resizeMode={meta.imageFit}
        />
        <View style={[styles.text, { gap: theme.spacing.xxs }]}>
          <AppText variant="subtitle" numberOfLines={1}>
            {item.title}
          </AppText>
          {item.subtitle ? (
            <AppText
              variant="caption"
              color={theme.colors.primary}
              numberOfLines={1}
            >
              {item.subtitle}
            </AppText>
          ) : null}
          {item.description ? (
            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
              numberOfLines={2}
            >
              {item.description}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      {trailing ?? <FavouriteButton item={item} />}
    </View>
  );
}

export const ItemCard = memo(ItemCardComponent);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
});
