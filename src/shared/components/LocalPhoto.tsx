import React, { useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

interface LocalPhotoProps {
  /** file:// URI. Missing or unreadable files show a placeholder, never an error. */
  uri?: string;
  /** Square thumbnail of this size; omit for a full-width photo. */
  size?: number;
  /** Width / height for the full-width photo. */
  aspectRatio?: number;
  accessibilityLabel?: string;
}

const LABEL_MIN_SIZE = 120;

export function LocalPhoto({
  uri,
  size,
  aspectRatio = 4 / 3,
  accessibilityLabel = 'Diary photo',
}: LocalPhotoProps) {
  const theme = useTheme();
  // Remember which URI failed, so a new photo gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | undefined>();
  const frame: ImageStyle = size
    ? { width: size, height: size }
    : { width: '100%', aspectRatio };
  const box: ImageStyle = {
    ...frame,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  };

  if (!uri || failedUri === uri) {
    const showLabel = !size || size >= LABEL_MIN_SIZE;
    return (
      <View
        accessible
        accessibilityLabel="Photo not available"
        style={[styles.center, box, { gap: theme.spacing.xs }]}
      >
        <AppIcon
          name="image"
          size={size ? Math.round(size * 0.35) : theme.iconSize.xl}
          color={theme.colors.textMuted}
        />
        {showLabel ? (
          <AppText variant="caption" color={theme.colors.textSecondary}>
            Photo not available
          </AppText>
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={box}
      resizeMode="cover"
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityIgnoresInvertColors
      onError={() => setFailedUri(uri)}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
