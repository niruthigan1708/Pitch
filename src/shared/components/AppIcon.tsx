import React from 'react';
import { Feather } from '@react-native-vector-icons/feather/static';
import { useTheme } from '../../theme/ThemeProvider';

export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

interface AppIconProps {
  name: FeatherIconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
}

/** The only icon component in the app: Feather icons, themed by default. */
export function AppIcon({
  name,
  size,
  color,
  accessibilityLabel,
}: AppIconProps) {
  const theme = useTheme();
  return (
    <Feather
      name={name}
      size={size ?? theme.iconSize.md}
      color={color ?? theme.colors.textPrimary}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no'}
    />
  );
}
