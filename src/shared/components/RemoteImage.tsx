import React, { useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';

interface RemoteImageProps {
  uri?: string;
  size: number;
  fallbackIcon: FeatherIconName;
  resizeMode?: 'cover' | 'contain';
  rounded?: boolean;
}

/** Network image with a themed icon placeholder when missing or broken. */
export function RemoteImage({
  uri,
  size,
  fallbackIcon,
  resizeMode = 'cover',
  rounded = false,
}: RemoteImageProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const frame: ImageStyle = {
    width: size,
    height: size,
    borderRadius: rounded ? size / 2 : theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  };

  if (!uri || failed) {
    return (
      <View style={[styles.center, frame]}>
        <AppIcon
          name={fallbackIcon}
          size={size * 0.4}
          color={theme.colors.textMuted}
        />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={frame}
      resizeMode={resizeMode}
      onError={() => setFailed(true)}
      accessibilityIgnoresInvertColors
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
