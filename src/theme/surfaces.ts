import type { ViewStyle } from 'react-native';
import type { Theme } from './theme';

/**
 * Card look shared by lists and panels: borderless elevated surface in light
 * mode against the neutral canvas, and a hairline border in dark mode.
 */
export function cardSurface(theme: Theme, raised = false): ViewStyle {
  return {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.dark ? 1 : 0,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    ...(theme.dark
      ? {}
      : raised
      ? theme.elevation.raised
      : theme.elevation.card),
  };
}
