import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';
import { PrimaryButton } from './PrimaryButton';

interface StatusViewProps {
  /** Shows a spinner instead of an icon. */
  loading?: boolean;
  icon?: FeatherIconName;
  title: string;
  message?: string;
  actionLabel?: string;
  /** Icon on the action button; defaults to a retry arrow. */
  actionIcon?: FeatherIconName;
  onAction?: () => void;
}

/** Full-area loading, error and empty states. */
export function StatusView({
  loading = false,
  icon = 'info',
  title,
  message,
  actionLabel,
  actionIcon = 'refresh-cw',
  onAction,
}: StatusViewProps) {
  const theme = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        { gap: theme.spacing.md, padding: theme.spacing.xl },
      ]}
    >
      {loading ? (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon
            name={icon}
            size={theme.iconSize.lg}
            color={theme.colors.primary}
          />
        </View>
      )}
      <View style={[styles.copy, { gap: theme.spacing.xs }]}>
        <AppText variant="subtitle" style={styles.center}>
          {title}
        </AppText>
        {message ? (
          <AppText color={theme.colors.textSecondary} style={styles.center}>
            {message}
          </AppText>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <View style={styles.actionWrap}>
          <PrimaryButton
            label={actionLabel}
            icon={actionIcon}
            onPress={onAction}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { alignItems: 'center' },
  actionWrap: { marginTop: 4 },
  center: { textAlign: 'center' },
});
