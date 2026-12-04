import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

type NoticeTone = 'error' | 'info' | 'success';

interface NoticeProps {
  tone: NoticeTone;
  message: string;
}

const ICONS: Record<NoticeTone, FeatherIconName> = {
  error: 'alert-circle',
  info: 'info',
  success: 'check-circle',
};

/** Inline banner for form errors and status messages; announced to screen readers. */
export function Notice({ tone, message }: NoticeProps) {
  const theme = useTheme();
  const palette = {
    error: { fg: theme.colors.danger, bg: theme.colors.dangerSurface },
    info: { fg: theme.colors.info, bg: theme.colors.infoSurface },
    success: { fg: theme.colors.success, bg: theme.colors.successSurface },
  }[tone];

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
      style={[
        styles.row,
        {
          backgroundColor: palette.bg,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <AppIcon name={ICONS[tone]} size={theme.iconSize.md} color={palette.fg} />
      <AppText variant="body" color={palette.fg} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  text: { flex: 1 },
});
