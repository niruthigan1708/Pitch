import React from 'react';
import { Alert, View } from 'react-native';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../../app/hooks';
import type { CatalogItem } from '../../../domain/item';
import {
  addBlockedMessage,
  checkCanAdd,
  MAX_OVERSEAS,
  toXiPlayer,
  XI_SIZE,
} from '../../../domain/myXi/myXi';
import { AppText } from '../../../shared/components/AppText';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  selectIsInXi,
  selectXiSummary,
  xiPlayerAdded,
  xiPlayerRemoved,
} from '../myXiSlice';

/** "Add to My XI" on player Details. Explains why when a rule blocks it. */
export function MyXiButton({ item }: { item: CatalogItem }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const inXi = useAppSelector(state => selectIsInXi(state, item.id));
  const summary = useAppSelector(selectXiSummary);
  const player = toXiPlayer(item);

  const onAdd = () => {
    const check = checkCanAdd(store.getState().myXi, player);
    if (!check.ok) {
      Alert.alert("Can't add to My XI", addBlockedMessage(check.reason));
      return;
    }
    dispatch(xiPlayerAdded(player));
  };

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <PrimaryButton
        label={inXi ? 'Remove from My XI' : 'Add to My XI'}
        icon={inXi ? 'user-minus' : 'user-plus'}
        variant="outline"
        onPress={inXi ? () => dispatch(xiPlayerRemoved(item.id)) : onAdd}
        testID="my-xi-toggle"
      />
      <AppText variant="caption" color={theme.colors.textSecondary}>
        {player.overseas ? 'Overseas player · ' : ''}My XI: {summary.count}/
        {XI_SIZE} players, {summary.overseas}/{MAX_OVERSEAS} overseas
      </AppText>
    </View>
  );
}
