import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import type { ItemKind, ItemSummary } from '../../../domain/item';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { HeroHeader } from '../../../shared/components/HeroHeader';
import { SearchField } from '../../../shared/components/SearchField';
import { PitchLogo } from '../../../shared/components/PitchLogo';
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

const HERO_LOGO_SIZE = 56;

const SEARCH_PLACEHOLDERS: Record<ItemKind, string> = {
  player: 'Search players, countries or roles',
  team: 'Search teams',
  ground: 'Search grounds or cities',
};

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
  const [query, setQuery] = useState('');
  const clearQuery = useCallback(() => setQuery(''), []);
  const search = { query, onClearQuery: clearQuery };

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
      <HeroHeader underStatusBar overlap={theme.spacing.xl}>
        <View style={[styles.heroRow, { gap: theme.spacing.lg }]}>
          <View style={[styles.flex, { gap: theme.spacing.xs }]}>
            <AppText variant="overline" color={theme.colors.highlight}>
              DISCOVER
            </AppText>
            <AppText
              variant="title"
              color={theme.colors.onHero}
              accessibilityRole="header"
            >
              Welcome, {firstName}
            </AppText>
            <AppText color={theme.colors.onHeroMuted}>
              IPL players, teams and grounds in one place.
            </AppText>
          </View>
          <PitchLogo size={HERO_LOGO_SIZE} />
        </View>
      </HeroHeader>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.lg,
            marginTop: -theme.spacing.xl - theme.spacing.md,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.md,
          },
        ]}
      >
        <SegmentedControl
          accessibilityLabel="Choose what to browse"
          options={SEGMENTS}
          value={segment}
          onChange={kind => {
            setSegment(kind);
            setQuery(''); // a player search means nothing in Teams
          }}
        />
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={SEARCH_PLACEHOLDERS[segment]}
          accessibilityLabel={`Search ${KIND_META[
            segment
          ].plural.toLowerCase()}`}
        />
      </View>
      {/* Only the visible segment is mounted, so only it calls the API. */}
      {segment === 'player' ? (
        <PlayersList onPressItem={openDetails} {...search} />
      ) : segment === 'team' ? (
        <TeamsList onPressItem={openDetails} {...search} />
      ) : (
        <GroundsList onPressItem={openDetails} {...search} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
