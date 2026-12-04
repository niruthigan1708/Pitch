import React from 'react';
import { Text, type TextProps } from 'react-native';
import type { TypographyVariant } from '../../theme/theme';
import { useTheme } from '../../theme/ThemeProvider';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
}

export function AppText({
  variant = 'body',
  color,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[
        theme.typography[variant],
        { color: color ?? theme.colors.textPrimary },
        style,
      ]}
    />
  );
}
