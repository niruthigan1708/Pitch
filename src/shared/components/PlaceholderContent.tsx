import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

interface PlaceholderContentProps {
  icon: FeatherIconName;
  title: string;
  message: string;
  children?: React.ReactNode;
}

/** Centered icon + title + message, used by skeleton screens. */
export function PlaceholderContent({
  icon,
  title,
  message,
  children,
}: PlaceholderContentProps) {
  const theme = useTheme();
  return (
    <View style={[styles.container, { gap: theme.spacing.md }]}>
      <AppIcon
        name={icon}
        size={theme.iconSize.xl}
        color={theme.colors.primary}
      />
      <AppText variant="title" style={styles.center}>
        {title}
      </AppText>
      <AppText
        variant="body"
        color={theme.colors.textSecondary}
        style={styles.center}
      >
        {message}
      </AppText>
      {children ? (
        <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.md }}>
          {children}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  center: { textAlign: 'center' },
});
