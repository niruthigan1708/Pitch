import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ItemSummary } from '../../../domain/item';
import { AppText } from '../../../shared/components/AppText';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { KIND_META } from '../kindMeta';

const IMAGE_SIZE = 54;
const GROUND_THUMB_WIDTH = 78;
const GROUND_THUMB_HEIGHT = 54;

interface ItemCardProps {
  item: ItemSummary;
  onPress: (item: ItemSummary) => void;
  /** Button beside the card body; defaults to the favourite heart. */
  trailing?: React.ReactNode;
}

/** Splits "Batsman · India" into an optional leading role tag and remaining detail. */
function splitMeta(subtitle: string): { tag?: string; rest: string } {
  const dot = subtitle.indexOf(' · ');
  if (dot <= 0) {
    return { rest: subtitle };
  }
  return {
    tag: subtitle.slice(0, dot),
    rest: subtitle.slice(dot + 3),
  };
}

/**
 * List card used by Home and Favourites. The card body opens Details and the
 * heart is a separate button beside it (not nested), so screen readers
 * announce two clear actions.
 */
function ItemCardComponent({ item, onPress, trailing }: ItemCardProps) {
  const theme = useTheme();
  const meta = KIND_META[item.kind];
  const { tag, rest } = splitMeta(item.subtitle);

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
        {item.kind === 'ground' ? (
          <RemoteImage
            uri={item.imageUrl}
            size={GROUND_THUMB_WIDTH}
            height={GROUND_THUMB_HEIGHT}
            fallbackIcon={meta.icon}
            resizeMode={meta.imageFit}
          />
        ) : item.kind === 'team' ? (
          <View
            style={[
              styles.teamLogoTile,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <RemoteImage
              uri={item.imageUrl}
              size={IMAGE_SIZE - 10}
              fallbackIcon={meta.icon}
              resizeMode={meta.imageFit}
            />
          </View>
        ) : (
          <RemoteImage
            uri={item.imageUrl}
            size={IMAGE_SIZE}
            fallbackIcon={meta.icon}
            resizeMode={meta.imageFit}
            rounded
          />
        )}
        <View style={[styles.text, { gap: theme.spacing.xs }]}>
          <AppText variant="subtitle" numberOfLines={1}>
            {item.title}
          </AppText>
          {item.subtitle ? (
            <View style={[styles.metaRow, { gap: theme.spacing.xs }]}>
              {tag ? (
                <View
                  style={[
                    styles.rolePill,
                    {
                      backgroundColor: theme.colors.primarySoft,
                      borderRadius: theme.radius.sm,
                      paddingHorizontal: theme.spacing.xs + 2,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={theme.colors.primary}
                    style={styles.roleText}
                    numberOfLines={1}
                  >
                    {tag}
                  </AppText>
                </View>
              ) : null}
              {rest ? (
                <AppText
                  variant="caption"
                  color={theme.colors.textSecondary}
                  numberOfLines={1}
                  style={styles.restText}
                >
                  {rest}
                </AppText>
              ) : null}
            </View>
          ) : null}
          {/* The full description is on Details; cards stay short. */}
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
  teamLogoTile: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  rolePill: { paddingVertical: 1, flexShrink: 0 },
  roleText: { fontSize: 11, lineHeight: 16, fontWeight: '700' },
  restText: { flexShrink: 1 },
});
