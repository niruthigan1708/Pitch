import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectThemeMode, themeModeToggled } from '../preferencesSlice';

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const THUMB_SIZE = 24;
const THUMB_INSET = (TRACK_HEIGHT - THUMB_SIZE) / 2;

/**
 * Dark mode switch. The whole row is one 48dp+ touch target with the switch
 * role, so screen readers announce "Dark mode, switch, on/off".
 */
export function ThemeToggle() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const isDark = useAppSelector(selectThemeMode) === 'dark';

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      accessibilityState={{ checked: isDark }}
      onPress={() => dispatch(themeModeToggled())}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: theme.minTouchTarget,
          gap: theme.spacing.md,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: isDark
              ? theme.colors.primarySoft
              : theme.colors.surfaceMuted,
            borderRadius: theme.radius.sm,
          },
        ]}
      >
        <AppIcon
          name={isDark ? 'moon' : 'sun'}
          size={theme.iconSize.sm}
          color={isDark ? theme.colors.primary : theme.colors.textSecondary}
        />
      </View>
      <View style={styles.flex}>
        <AppText style={styles.label}>Dark mode</AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {isDark ? 'On' : 'Off'} · remembered on this device
        </AppText>
      </View>
      <View
        style={[
          styles.track,
          {
            borderRadius: theme.radius.pill,
            backgroundColor: isDark
              ? theme.colors.primary
              : theme.colors.surfaceMuted,
            borderColor: isDark ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.thumb,
            {
              borderRadius: theme.radius.pill,
              backgroundColor: isDark
                ? theme.colors.onPrimary
                : theme.colors.textMuted,
            },
            isDark ? styles.thumbOn : styles.thumbOff,
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '600' },
  flex: { flex: 1 },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderWidth: 1,
    justifyContent: 'center',
  },
  thumb: { width: THUMB_SIZE, height: THUMB_SIZE },
  thumbOn: { alignSelf: 'flex-end', marginRight: THUMB_INSET },
  thumbOff: { alignSelf: 'flex-start', marginLeft: THUMB_INSET },
});
