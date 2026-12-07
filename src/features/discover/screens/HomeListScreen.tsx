import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import type { ItemKind, ItemSummary } from '../../../domain/item';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../../shared/components/SegmentedControl';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectCurrentUser } from '../../auth/authSlice';
import {
  GroundsList,
  PlayersList,
  TeamsList,
} from '../components/SegmentLists';
import { KIND_META } from '../kindMeta';

type Props = HomeStackScreenProps<'HomeList'>;

const SEGMENTS: readonly SegmentOption<ItemKind>[] = (
  ['player', 'team', 'ground'] as const
).map(kind => ({
  value: kind,
  label: KIND_META[kind].plural,
  icon: KIND_META[kind].icon,
}));

export function HomeListScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const firstName = user?.firstName || user?.username || 'there';
  const [segment, setSegment] = useState<ItemKind>('player');

  // Pass only the ID and kind: Details loads its own data.
  const openDetails = useCallback(
    (item: ItemSummary) =>
      navigation.navigate('Details', { id: item.id, kind: item.kind }),
    [navigation],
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
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="title">Welcome, {firstName}</AppText>
          <AppText color={theme.colors.textSecondary}>
            Discover IPL players, teams and grounds.
          </AppText>
        </View>
        <SegmentedControl
          accessibilityLabel="Choose what to browse"
          options={SEGMENTS}
          value={segment}
          onChange={setSegment}
        />
      </View>
      {/* Only the visible segment is mounted, so only it calls the API. */}
      {segment === 'player' ? (
        <PlayersList onPressItem={openDetails} />
      ) : segment === 'team' ? (
        <TeamsList onPressItem={openDetails} />
      ) : (
        <GroundsList onPressItem={openDetails} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { width: '100%', maxWidth: 960, alignSelf: 'center' },
});
