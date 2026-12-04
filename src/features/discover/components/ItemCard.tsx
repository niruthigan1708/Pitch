import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { CatalogItem } from '../../../domain/item';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { useTheme } from '../../../theme/ThemeProvider';
import { KIND_META } from '../kindMeta';

const IMAGE_SIZE = 72;

interface ItemCardProps {
  item: CatalogItem;
  onPress: (item: CatalogItem) => void;
}

function ItemCardComponent({ item, onPress }: ItemCardProps) {
  const theme = useTheme();
  const meta = KIND_META[item.kind];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.subtitle}`}
      accessibilityHint={`Opens ${meta.singular} details`}
      onPress={() => onPress(item)}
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
      <RemoteImage
        uri={item.imageUrl}
        size={IMAGE_SIZE}
        fallbackIcon={meta.icon}
        resizeMode={meta.imageFit}
      />
      <View style={[styles.body, { gap: theme.spacing.xxs }]}>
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
      <AppIcon name="chevron-right" color={theme.colors.textMuted} />
    </Pressable>
  );
}

export const ItemCard = memo(ItemCardComponent);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  body: { flex: 1 },
});
