import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { ItemSummary } from '../../../domain/item';
import { toXiPlayer } from '../../../domain/myXi/myXi';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectIsInXi, xiPlayerSwapped } from '../myXiSlice';

interface XiSwapButtonProps {
  item: ItemSummary;
  /** The XI player being swapped out. */
  outId: string;
  outName: string;
  /** Called after the swap, e.g. to go back to the XI. */
  onSwapped: () => void;
}

/**
 * Picker button in swap mode: brings this player in for `outId`, in the same
 * position. Players already in the XI show a tick and cannot be chosen.
 */
export function XiSwapButton({
  item,
  outId,
  outName,
  onSwapped,
}: XiSwapButtonProps) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const inXi = useAppSelector(state => selectIsInXi(state, item.id));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        inXi
          ? `${item.title} is already in your XI`
          : `Swap ${outName} for ${item.title}`
      }
      accessibilityState={{ disabled: inXi }}
      disabled={inXi}
      onPress={() => {
        dispatch(xiPlayerSwapped({ outId, player: toXiPlayer(item) }));
        onSwapped();
      }}
      style={({ pressed }) => [
        styles.button,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.pill,
          borderColor: inXi ? theme.colors.border : theme.colors.primary,
          backgroundColor: inXi ? theme.colors.surfaceMuted : 'transparent',
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon
        name={inXi ? 'check' : 'repeat'}
        size={theme.iconSize.md}
        color={inXi ? theme.colors.textMuted : theme.colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
});
