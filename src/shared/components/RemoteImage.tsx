import React, { useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon, type FeatherIconName } from './AppIcon';

interface RemoteImageProps {
  uri?: string;
  size: number;
  /** Optional height override for rectangular thumbnails (e.g. grounds). */
  height?: number;
  fallbackIcon: FeatherIconName;
  resizeMode?: 'cover' | 'contain';
  rounded?: boolean;
}

/** Network image with a themed icon placeholder when missing or broken. */
export function RemoteImage({
  uri,
  size,
  height,
  fallbackIcon,
  resizeMode = 'cover',
  rounded = false,
}: RemoteImageProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const boxHeight = height ?? size;
  const frame: ImageStyle = {
    width: size,
    height: boxHeight,
    borderRadius: rounded ? size / 2 : theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  };

  if (!uri || failed) {
    return (
      <View style={[styles.center, frame]}>
        <AppIcon
          name={fallbackIcon}
          size={Math.min(size, boxHeight) * 0.42}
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

interface WideRemoteImageProps {
  uri?: string;
  /** Width / height, e.g. 16 / 9. The image fills the available width. */
  aspectRatio: number;
  fallbackIcon: FeatherIconName;
  resizeMode?: 'cover' | 'contain';
}

/** Full-width network image (banners, ground photos) with the same placeholder. */
export function WideRemoteImage({
  uri,
  aspectRatio,
  fallbackIcon,
  resizeMode = 'cover',
}: WideRemoteImageProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const frame: ImageStyle = {
    width: '100%',
    aspectRatio,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceMuted,
  };

  if (!uri || failed) {
    return (
      <View style={[styles.center, frame]}>
        <AppIcon
          name={fallbackIcon}
          size={theme.iconSize.xl}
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
