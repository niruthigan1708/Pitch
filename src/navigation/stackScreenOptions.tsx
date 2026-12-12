import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { AppIcon } from '../shared/components/AppIcon';
import { useTheme } from '../theme/ThemeProvider';

/** Feather back arrow, so every icon in the app comes from Feather. */
function HeaderBackButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={onPress}
      hitSlop={theme.spacing.xs}
      style={({ pressed }) => [
        styles.button,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          marginLeft: -theme.spacing.md,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon name="arrow-left" color={theme.colors.textPrimary} />
    </Pressable>
  );
}

/**
 * Clean, airy surface headers with dark ink in light mode and crisp light text
 * in dark mode, shared by secondary stacks and the Profile tab.
 */
export function useBrandedHeaderOptions() {
  const theme = useTheme();
  return {
    headerStyle: { backgroundColor: theme.colors.background },
    headerTintColor: theme.colors.textPrimary,
    headerTitleStyle: {
      fontSize: 18,
      fontWeight: '800' as const,
      letterSpacing: -0.3,
    },
    headerShadowVisible: false,
  };
}

interface StackOptionsArgs {
  route: { key: string };
  navigation: {
    goBack: () => void;
    getState: () => { routes: readonly { key: string }[] };
  };
}

/**
 * Shared native-stack options: a Feather back button on every screen except
 * the first one of its stack (checked against the stack itself, not the tabs).
 */
export function stackScreenOptions({
  route,
  navigation,
}: StackOptionsArgs): NativeStackNavigationOptions {
  const isFirst = navigation.getState().routes[0]?.key === route.key;
  return isFirst
    ? {}
    : {
        headerBackVisible: false,
        headerLeft: () => <HeaderBackButton onPress={navigation.goBack} />,
      };
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
});
