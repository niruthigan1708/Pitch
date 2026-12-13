import React, { useCallback, useLayoutEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import type { CatalogItem, ItemSummary } from '../../../domain/item';
import { XI_SIZE } from '../../../domain/myXi/myXi';
import type { MyXiStackScreenProps } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { SearchField } from '../../../shared/components/SearchField';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { PlayersList } from '../../discover/components/SegmentLists';
import { XiSwapButton } from '../components/XiSwapButton';
import { XiToggleButton } from '../components/XiToggleButton';
import { selectMyXi, selectXiSummary } from '../myXiSlice';

type Props = MyXiStackScreenProps<'MyXiPicker'>;

/**
 * Two modes:
 * - Add: search every IPL squad and add or remove players with one tap.
 * - Swap (swapOutId set): pick the player who takes that XI position.
 */
export function MyXiPickerScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const summary = useAppSelector(selectXiSummary);
  const xi = useAppSelector(selectMyXi);
  const swapOutId = route.params?.swapOutId;
  const swapOut = swapOutId
    ? xi.players.find(player => player.id === swapOutId)
    : undefined;
  const [query, setQuery] = useState('');
  const clearQuery = useCallback(() => setQuery(''), []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: swapOut ? `Swap ${swapOut.title}` : 'Add players',
    });
  }, [navigation, swapOut]);

  const openDetails = useCallback(
    (item: ItemSummary) =>
      navigation.navigate('Details', { id: item.id, kind: 'player' }),
    [navigation],
  );

  const swapOutName = swapOut?.title;
  const renderTrailing = useCallback(
    (item: CatalogItem) =>
      swapOutId && swapOutName ? (
        <XiSwapButton
          item={item}
          outId={swapOutId}
          outName={swapOutName}
          onSwapped={navigation.goBack}
        />
      ) : (
        <XiToggleButton item={item} />
      ),
    [swapOutId, swapOutName, navigation],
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
        <View
          style={[
            cardSurface(theme),
            styles.statusBanner,
            {
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radius.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <AppIcon
            name={swapOut ? 'repeat' : 'users'}
            size={15}
            color={theme.colors.primary}
          />
          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
            accessibilityLiveRegion="polite"
            style={styles.flex}
          >
            {swapOut
              ? `Choose who takes ${swapOut.title}'s place (position ${
                  xi.players.indexOf(swapOut) + 1
                }).`
              : `${summary.count}/${XI_SIZE} picked · tap the person icon to add, ✓ to remove`}
          </AppText>
        </View>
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
  statusBanner: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
