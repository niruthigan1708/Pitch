import React from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../../app/hooks';
import type { ItemSummary } from '../../../domain/item';
import {
  addBlockedMessage,
  checkCanAdd,
  toXiPlayer,
} from '../../../domain/myXi/myXi';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectIsInXi, xiPlayerAdded, xiPlayerRemoved } from '../myXiSlice';

/**
 * One-tap add/remove for the My XI picker. Shows a tick when the player is
 * already picked, and explains why when the XI is full.
 */
export function XiToggleButton({ item }: { item: ItemSummary }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const picked = useAppSelector(state => selectIsInXi(state, item.id));

  const onPress = () => {
    if (picked) {
      dispatch(xiPlayerRemoved(item.id));
      return;
    }
    const player = toXiPlayer(item);
    const check = checkCanAdd(store.getState().myXi, player);
    if (!check.ok) {
      Alert.alert("Can't add to My XI", addBlockedMessage(check.reason));
      return;
    }
    dispatch(xiPlayerAdded(player));
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        picked
          ? `Remove ${item.title} from My XI`
          : `Add ${item.title} to My XI`
      }
      accessibilityState={{ selected: picked }}
      onPress={onPress}
      testID={`xi-toggle-${item.id}`}
      style={({ pressed }) => [
        styles.button,
        {
          minWidth: theme.minTouchTarget,
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.pill,
          backgroundColor: picked ? theme.colors.primary : 'transparent',
          borderColor: theme.colors.primary,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <AppIcon
        name={picked ? 'check' : 'user-plus'}
        size={theme.iconSize.md}
        color={picked ? theme.colors.onPrimary : theme.colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
});
