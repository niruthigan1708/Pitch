import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { cardSurface } from '../../theme/surfaces';
import { useTheme } from '../../theme/ThemeProvider';

function usePulseOpacity() {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return opacity;
}

interface SkeletonBlockProps {
  width: number | `${number}%`;
  height: number;
  borderRadius: number;
  opacity: Animated.Value;
}

function SkeletonBlock({
  width,
  height,
  borderRadius,
  opacity,
}: SkeletonBlockProps) {
  const theme = useTheme();
  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: theme.colors.surfaceMuted,
        opacity,
      }}
    />
  );
}

/** Pulsing card placeholders shown while a Discover list loads. */
export function CatalogListSkeleton({
  label = 'Loading…',
  count = 5,
}: {
  label?: string;
  count?: number;
}) {
  const theme = useTheme();
  const opacity = usePulseOpacity();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[
        styles.listWrap,
        {
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.xs,
          gap: theme.spacing.sm,
        },
      ]}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={[
            cardSurface(theme),
            styles.cardRow,
            { padding: theme.spacing.md, gap: theme.spacing.md },
          ]}
        >
          <SkeletonBlock
            width={56}
            height={56}
            borderRadius={theme.radius.md}
            opacity={opacity}
          />
          <View style={[styles.flex, { gap: theme.spacing.sm }]}>
            <SkeletonBlock
              width="62%"
              height={16}
              borderRadius={theme.radius.sm}
              opacity={opacity}
            />
            <SkeletonBlock
              width="42%"
              height={13}
              borderRadius={theme.radius.sm}
              opacity={opacity}
            />
          </View>
          <SkeletonBlock
            width={32}
            height={32}
            borderRadius={theme.radius.pill}
            opacity={opacity}
          />
        </View>
      ))}
    </View>
  );
}

/** Pulsing layout placeholder shown while Details fetches an item. */
export function DetailsSkeleton({ label = 'Loading…' }: { label?: string }) {
  const theme = useTheme();
  const opacity = usePulseOpacity();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[
        styles.detailsWrap,
        { padding: theme.spacing.lg, gap: theme.spacing.lg },
      ]}
    >
      <View
        style={[
          cardSurface(theme),
          styles.detailsHero,
          { padding: theme.spacing.lg, gap: theme.spacing.md },
        ]}
      >
        <SkeletonBlock
          width={144}
          height={144}
          borderRadius={72}
          opacity={opacity}
        />
        <SkeletonBlock
          width="58%"
          height={24}
          borderRadius={theme.radius.sm}
          opacity={opacity}
        />
        <SkeletonBlock
          width="38%"
          height={15}
          borderRadius={theme.radius.sm}
          opacity={opacity}
        />
      </View>

      <View style={[styles.gridRow, { gap: theme.spacing.sm }]}>
        <View
          style={[
            cardSurface(theme),
            styles.gridCell,
            { padding: theme.spacing.md, gap: theme.spacing.xs },
          ]}
        >
          <SkeletonBlock
            width="45%"
            height={11}
            borderRadius={theme.radius.sm}
            opacity={opacity}
          />
          <SkeletonBlock
            width="70%"
            height={16}
            borderRadius={theme.radius.sm}
            opacity={opacity}
          />
        </View>
        <View
          style={[
            cardSurface(theme),
            styles.gridCell,
            { padding: theme.spacing.md, gap: theme.spacing.xs },
          ]}
        >
          <SkeletonBlock
            width="45%"
            height={11}
            borderRadius={theme.radius.sm}
            opacity={opacity}
          />
          <SkeletonBlock
            width="70%"
            height={16}
            borderRadius={theme.radius.sm}
            opacity={opacity}
          />
        </View>
      </View>

      <View
        style={[
          cardSurface(theme),
          { padding: theme.spacing.lg, gap: theme.spacing.sm },
        ]}
      >
        <SkeletonBlock
          width="95%"
          height={14}
          borderRadius={theme.radius.sm}
          opacity={opacity}
        />
        <SkeletonBlock
          width="88%"
          height={14}
          borderRadius={theme.radius.sm}
          opacity={opacity}
        />
        <SkeletonBlock
          width="64%"
          height={14}
          borderRadius={theme.radius.sm}
          opacity={opacity}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  listWrap: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  detailsWrap: { flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center' },
  detailsHero: { alignItems: 'center' },
  gridRow: { flexDirection: 'row' },
  gridCell: { flex: 1 },
});
