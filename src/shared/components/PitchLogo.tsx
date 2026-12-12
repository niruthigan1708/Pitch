import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

interface PitchLogoProps {
  /** Width and height of the mark. */
  size: number;
}

/**
 * The PITCH mark: a rounded square with a cricket pitch strip, its two
 * crease lines and a gold ball. Drawn with Views so it follows the theme
 * and needs no image files. The launcher icon is the same design.
 */
export function PitchLogo({ size }: PitchLogoProps) {
  const theme = useTheme();
  const stripWidth = size * 0.34;
  const stripHeight = size * 0.72;
  const crease = Math.max(2, size * 0.04);
  const ball = size * 0.16;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="PITCH logo"
      style={[
        styles.center,
        styles.markBorder,
        {
          width: size,
          height: size,
          borderRadius: size * 0.26,
          backgroundColor: theme.colors.heroRaised,
        },
      ]}
    >
      <View
        style={{
          width: stripWidth,
          height: stripHeight,
          borderRadius: size * 0.04,
          backgroundColor: theme.colors.pitchStrip,
        }}
      >
        <View
          style={[
            styles.crease,
            {
              top: stripHeight * 0.16,
              height: crease,
              backgroundColor: theme.colors.onHero,
            },
          ]}
        />
        <View
          style={[
            styles.crease,
            {
              bottom: stripHeight * 0.16,
              height: crease,
              backgroundColor: theme.colors.onHero,
            },
          ]}
        />
      </View>
      <View
        style={[
          styles.ball,
          {
            width: ball,
            height: ball,
            borderRadius: ball / 2,
            right: size * 0.14,
            top: size * 0.4,
            backgroundColor: theme.colors.highlight,
          },
        ]}
      />
    </View>
  );
}

interface PitchWordmarkProps {
  size: number;
  /** Text colour of the word PITCH; defaults to the hero text colour. */
  color?: string;
}

/** Logo plus the PITCH word, side by side. */
export function PitchWordmark({ size, color }: PitchWordmarkProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { gap: theme.spacing.md }]}>
      <PitchLogo size={size} />
      <AppText
        variant="display"
        color={color ?? theme.colors.onHero}
        accessibilityRole="header"
      >
        PITCH
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  markBorder: { borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.16)' },
  crease: { position: 'absolute', left: '-18%', right: '-18%' },
  ball: { position: 'absolute' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
