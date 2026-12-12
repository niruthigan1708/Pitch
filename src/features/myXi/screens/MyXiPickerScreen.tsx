import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import type { CatalogItem, ItemSummary } from '../../../domain/item';
import { XI_SIZE } from '../../../domain/myXi/myXi';
import type { MyXiStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { SearchField } from '../../../shared/components/SearchField';
import { useTheme } from '../../../theme/ThemeProvider';
import { PlayersList } from '../../discover/components/SegmentLists';
import { XiToggleButton } from '../components/XiToggleButton';
import { selectXiSummary } from '../myXiSlice';

type Props = MyXiStackScreenProps<'MyXiPicker'>;

/**
 * Quick way to build the XI: search every IPL squad by name, country or role
 * and add players with one tap, without opening each player's Details.
 */
export function MyXiPickerScreen({ navigation }: Props) {
  const theme = useTheme();
  const summary = useAppSelector(selectXiSummary);
  const [query, setQuery] = useState('');
  const clearQuery = useCallback(() => setQuery(''), []);

  const openDetails = useCallback(
    (item: ItemSummary) =>
      navigation.navigate('Details', { id: item.id, kind: 'player' }),
    [navigation],
  );
  const renderTrailing = useCallback(
    (item: CatalogItem) => <XiToggleButton item={item} />,
    [],
  );

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search players, countries or roles"
          accessibilityLabel="Search players"
        />
        <AppText
          variant="caption"
          color={theme.colors.textSecondary}
          accessibilityLiveRegion="polite"
        >
          {summary.count}/{XI_SIZE} picked · tap the add button to pick a
          player, tap the tick to remove
        </AppText>
      </View>
      <PlayersList
        onPressItem={openDetails}
        query={query}
        onClearQuery={clearQuery}
        renderTrailing={renderTrailing}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { width: '100%', maxWidth: 960, alignSelf: 'center' },
});
