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

/** Brand-green band with rounded bottom corners (Home and Login). */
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
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { width: '100%' },
  inner: { width: '100%', maxWidth: 960, alignSelf: 'center' },
});
