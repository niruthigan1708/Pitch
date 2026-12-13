import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/hooks';
import {
  matchesPlayerRole,
  PLAYER_ROLE_OPTIONS,
  type PlayerRoleFilter,
} from '../../../domain/catalog/search';
import type { CatalogItem, ItemKind, ItemSummary } from '../../../domain/item';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { AppText } from '../../../shared/components/AppText';
import { HeroHeader } from '../../../shared/components/HeroHeader';
import { SearchField } from '../../../shared/components/SearchField';
import { PitchLogo } from '../../../shared/components/PitchLogo';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../../shared/components/SegmentedControl';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectCurrentUser } from '../../auth/authSlice';
import { HomeDashboard } from '../components/HomeDashboard';
import {
  GroundsList,
  PlayersList,
  TeamsList,
} from '../components/SegmentLists';
import { KIND_META } from '../kindMeta';

type Props = HomeStackScreenProps<'HomeList'>;
type HomeSegment = 'overview' | ItemKind;

const HERO_LOGO_SIZE = 48;

const SEARCH_PLACEHOLDERS: Record<HomeSegment, string> = {
  overview: 'Search players, countries or roles',
  player: 'Search players, countries or roles',
  team: 'Search teams',
  ground: 'Search grounds or cities',
};

const SEGMENTS: readonly SegmentOption<HomeSegment>[] = [
  { value: 'overview', label: 'Overview', icon: 'compass' },
  ...(['player', 'team', 'ground'] as const).map(kind => ({
    value: kind,
    label: KIND_META[kind].plural,
    icon: KIND_META[kind].icon,
  })),
];

export function HomeListScreen({ navigation }: Props) {
  const theme = useTheme();
  const isFocused = useIsFocused();
  const user = useAppSelector(selectCurrentUser);
  const firstName = user?.firstName || user?.username || 'there';
  const [segment, setSegment] = useState<HomeSegment>('overview');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<PlayerRoleFilter>('all');
  const clearQuery = useCallback(() => setQuery(''), []);
  const clearFilters = useCallback(() => {
    setQuery('');
    setRoleFilter('all');
  }, []);
  const search = { query, onClearQuery: clearQuery };

  const playerRolePredicate = useMemo(
    () =>
      roleFilter === 'all'
        ? undefined
        : (item: CatalogItem) => matchesPlayerRole(item, roleFilter),
    [roleFilter],
  );

  // Pass only the ID and kind: Details loads its own data.
  const openDetails = useCallback(
    (item: ItemSummary) =>
      navigation.navigate('Details', { id: item.id, kind: item.kind }),
    [navigation],
  );

  const openMyXi = useCallback(
    () => navigation.navigate('MyXi', { screen: 'MyXiList' }),
    [navigation],
  );

  const openMatches = useCallback(
    () => navigation.navigate('Matches'),
    [navigation],
  );

  const openMatch = useCallback(
    (id: string) => navigation.navigate('MatchDetails', { id }),
    [navigation],
  );

  const openDiary = useCallback(
    () => navigation.navigate('DiaryList'),
    [navigation],
  );

  const openTeams = useCallback(() => {
    setSegment('team');
    setQuery('');
    setRoleFilter('all');
  }, []);

  const searching = query.trim().length > 0;
  const searchKindLabel =
    segment === 'overview'
      ? 'players'
      : KIND_META[segment].plural.toLowerCase();

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      {isFocused ? <StatusBar barStyle="light-content" /> : null}
      <HeroHeader underStatusBar>
        <View style={[styles.heroRow, { gap: theme.spacing.lg }]}>
          <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
            <AppText variant="overline" color={theme.colors.highlight}>
              PITCH · IPL
            </AppText>
            <AppText
              variant="title"
              color={theme.colors.onHero}
              accessibilityRole="header"
            >
              Welcome, {firstName}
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
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.sm + 2,
          },
        ]}
      >
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={SEARCH_PLACEHOLDERS[segment]}
          accessibilityLabel={`Search ${searchKindLabel}`}
        />
        <SegmentedControl
          variant="pills"
          accessibilityLabel="Choose what to browse"
          options={SEGMENTS}
          value={segment}
          onChange={next => {
            setSegment(next);
            setQuery(''); // a player search means nothing in Teams
            setRoleFilter('all');
          }}
        />
        {segment === 'player' ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.roleScroll}
            contentContainerStyle={[
              styles.roleStrip,
              { gap: theme.spacing.xs },
            ]}
          >
            {PLAYER_ROLE_OPTIONS.map(option => {
              const selected = option.value === roleFilter;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${option.label}`}
                  accessibilityState={{ selected }}
                  onPress={() => setRoleFilter(option.value)}
                  style={({ pressed }) => [
                    styles.roleChip,
                    selected ? styles.roleChipSelected : cardSurface(theme),
                    {
                      minHeight: theme.minTouchTarget,
                      borderRadius: theme.radius.pill,
                      paddingHorizontal: theme.spacing.md,
                      backgroundColor: selected
                        ? theme.colors.primarySoft
                        : theme.colors.surface,
                      borderColor: selected
                        ? theme.colors.primary
                        : theme.colors.border,
                      opacity: pressed && !selected ? 0.75 : 1,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={
                      selected
                        ? theme.colors.primary
                        : theme.colors.textSecondary
                    }
                    style={selected ? styles.roleTextSelected : styles.roleText}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>
      {/* Only the visible view is mounted, so only it calls the API. */}
      {segment === 'overview' && !searching ? (
        <HomeDashboard
          onPressItem={openDetails}
          onOpenMyXi={openMyXi}
          onOpenTeams={openTeams}
          onOpenDiary={openDiary}
          onOpenMatches={openMatches}
          onOpenMatch={openMatch}
        />
      ) : segment === 'overview' || segment === 'player' ? (
        <PlayersList
          onPressItem={openDetails}
          {...search}
          extraFilter={playerRolePredicate}
          hasActiveFilter={roleFilter !== 'all'}
          onClearFilters={clearFilters}
        />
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
  roleScroll: { flexGrow: 0 },
  roleStrip: { paddingVertical: 2 },
  roleChip: { alignItems: 'center', justifyContent: 'center' },
  roleChipSelected: { borderWidth: 1 },
  roleText: { fontWeight: '600' },
  roleTextSelected: { fontWeight: '700' },
});
