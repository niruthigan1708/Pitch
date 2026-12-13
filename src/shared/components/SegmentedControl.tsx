import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: FeatherIconName;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  /** 'track' = recessed bar (4+ items), 'pills' = open pill chips (Home). */
  variant?: 'track' | 'pills';
}

/** System text scale from which the track layout switches to pills. */
const LARGE_TEXT_SCALE = 1.3;

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  variant = 'track',
}: SegmentedControlProps<T>) {
  const theme = useTheme();
  // At large text sizes the fixed-width track truncates labels, so use the
  // scrollable pills instead.
  const { fontScale } = useWindowDimensions();
  const showPills = variant === 'pills' || fontScale >= LARGE_TEXT_SCALE;

  if (showPills) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillsScroll}
        accessibilityRole="tablist"
        accessibilityLabel={accessibilityLabel}
        contentContainerStyle={[styles.pillsRow, { gap: theme.spacing.sm }]}
      >
        {options.map(option => {
          const selected = option.value === value;
          const color = selected
            ? theme.colors.onPrimary
            : theme.colors.textSecondary;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="tab"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.pill,
                selected ? null : cardSurface(theme),
                {
                  minHeight: theme.minTouchTarget,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing.md,
                  gap: theme.spacing.xs,
                  backgroundColor: selected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  opacity: pressed && !selected ? 0.75 : 1,
                },
              ]}
            >
              {option.icon ? (
                <AppIcon
                  name={option.icon}
                  size={theme.iconSize.sm}
                  color={color}
                />
              ) : null}
              <AppText
                variant="caption"
                color={color}
                numberOfLines={1}
                style={selected ? styles.selectedLabel : styles.label}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  }

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.track,
        theme.dark ? styles.trackDark : null,
        {
          backgroundColor: theme.colors.surfaceMuted,
          borderRadius: theme.radius.lg,
          borderColor: theme.colors.border,
          padding: theme.spacing.xs,
          gap: theme.spacing.xs,
        },
      ]}
    >
      {options.map(option => {
        const selected = option.value === value;
        const color = selected
          ? theme.colors.primary
          : theme.colors.textSecondary;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              selected ? cardSurface(theme) : null,
              {
                minHeight: theme.minTouchTarget - theme.spacing.xs,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.spacing.sm,
                gap: theme.spacing.xs,
                backgroundColor: selected
                  ? theme.colors.surface
                  : 'transparent',
                opacity: pressed && !selected ? 0.7 : 1,
              },
            ]}
          >
            {option.icon ? (
              <AppIcon
                name={option.icon}
                size={theme.iconSize.sm}
                color={color}
              />
            ) : null}
            <AppText
              variant="caption"
              color={selected ? theme.colors.textPrimary : color}
              numberOfLines={1}
              style={selected ? styles.selectedLabel : styles.label}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row' },
  trackDark: { borderWidth: 1 },
  pillsScroll: { flexGrow: 0 },
  pillsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '600' },
  selectedLabel: { fontWeight: '700' },
});
