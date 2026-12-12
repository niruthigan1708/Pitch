import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';

interface HeroHeaderProps {
  children: React.ReactNode;
  /** Pads for the status bar when the band is the top of the screen. */
  underStatusBar?: boolean;
  /** Extra bottom space, for content that overlaps the band. */
  overlap?: number;
}

/** Dark hero band with subtle pitch-ring accents (Home and Login). */
export function HeroHeader({
  children,
  underStatusBar = false,
  overlap = 0,
}: HeroHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.band,
        {
          backgroundColor: theme.colors.hero,
          borderBottomLeftRadius: theme.radius.xl,
          borderBottomRightRadius: theme.radius.xl,
          paddingTop: (underStatusBar ? insets.top : 0) + theme.spacing.lg,
          paddingBottom: theme.spacing.xl + overlap,
          paddingHorizontal: theme.spacing.xl,
        },
      ]}
    >
      {/* Subtle decorative stadium boundary rings (purely visual). */}
      <View
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        style={styles.decorLayer}
      >
        <View style={[styles.ring, styles.ringOuter]} />
        <View style={[styles.ring, styles.ringInner]} />
      </View>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { width: '100%', overflow: 'hidden' },
  decorLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  ringOuter: { width: 260, height: 260, right: -70, top: -90 },
  ringInner: { width: 170, height: 170, right: -25, top: -45 },
  inner: { width: '100%', maxWidth: 960, alignSelf: 'center' },
});
