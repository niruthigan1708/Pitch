import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

type NoticeTone = 'error' | 'info' | 'success' | 'warning';

interface NoticeProps {
  tone: NoticeTone;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  /** Overrides the tone's default icon. */
  icon?: FeatherIconName;
}

const ICONS: Record<NoticeTone, FeatherIconName> = {
  error: 'alert-circle',
  info: 'info',
  success: 'check-circle',
  warning: 'wifi-off',
};

/** Inline banner for form errors and status messages; announced to screen readers. */
export function Notice({
  tone,
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
  icon,
}: NoticeProps) {
  const theme = useTheme();
  const palette = {
    error: { fg: theme.colors.danger, bg: theme.colors.dangerSurface },
    info: { fg: theme.colors.info, bg: theme.colors.infoSurface },
    success: { fg: theme.colors.success, bg: theme.colors.successSurface },
    warning: { fg: theme.colors.warning, bg: theme.colors.warningSurface },
  }[tone];

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
      style={[
        styles.row,
        styles.accentBar,
        {
          backgroundColor: palette.bg,
          borderRadius: theme.radius.md,
          borderLeftColor: palette.fg,
          paddingLeft: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        actionLabel ? null : { padding: theme.spacing.md },
      ]}
    >
      <AppIcon
        name={icon ?? ICONS[tone]}
        size={theme.iconSize.sm}
        color={palette.fg}
      />
      <AppText
        variant="caption"
        color={palette.fg}
        style={[
          styles.text,
          styles.message,
          actionLabel ? { paddingVertical: theme.spacing.md } : null,
        ]}
      >
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: actionDisabled }}
          disabled={actionDisabled}
          onPress={onAction}
          style={({ pressed }) => [
            styles.action,
            {
              minHeight: theme.minTouchTarget,
              minWidth: theme.minTouchTarget,
              paddingHorizontal: theme.spacing.md,
              opacity: actionDisabled ? 0.5 : pressed ? 0.6 : 1,
            },
          ]}
        >
          <AppText variant="button" color={palette.fg}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  accentBar: { borderLeftWidth: 3.5 },
  text: { flex: 1 },
  message: { lineHeight: 19 },
  action: { alignItems: 'center', justifyContent: 'center' },
});
