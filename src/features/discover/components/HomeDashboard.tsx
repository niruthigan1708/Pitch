import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../../../app/hooks';
import {
  SEED_GROUNDS,
  SEED_PLAYERS,
  SEED_TEAMS,
} from '../../../domain/catalog/seed';
import { pickSpotlight } from '../../../domain/catalog/spotlight';
import { teamShortCode } from '../../../domain/catalog/teamCode';
import { useLocalDay } from '../../../shared/hooks/useLocalDay';
import { MatchCard } from '../../matches/components/MatchCard';
import { useMatches } from '../../matches/useMatches';
import { formatDay } from '../../../domain/diary/diaryDate';
import { XI_SIZE } from '../../../domain/myXi/myXi';
import type { CatalogItem, ItemSummary } from '../../../domain/item';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { LocalPhoto } from '../../../shared/components/LocalPhoto';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { selectRecentDiaryEntries } from '../../diary/diarySlice';
import { photoUri } from '../../diary/services/photoStorage';
import { selectFavourites } from '../../favourites/favouritesSlice';
import { selectMyXi, selectXiSummary } from '../../myXi/myXiSlice';
import { useGetTeamsQuery } from '../api/sportsDbApi';
import { KIND_META } from '../kindMeta';

interface HomeDashboardProps {
  onPressItem: (item: ItemSummary) => void;
  onOpenMyXi: () => void;
  onOpenTeams: () => void;
  onOpenDiary: () => void;
  onOpenMatches: () => void;
  onOpenMatch: (id: string) => void;
}

const SPOTLIGHT_POOL: readonly CatalogItem[] = [
  ...SEED_GROUNDS,
  ...SEED_PLAYERS,
];

/**
 * Rich Home overview shown under the Overview pill:
 * 1. My XI Snapshot, 2. IPL Teams strip, 3. Recent Diary / Saved highlights,
 * 4. Daily Spotlight card.
 */
export function HomeDashboard({
  onPressItem,
  onOpenMyXi,
  onOpenTeams,
  onOpenDiary,
  onOpenMatches,
  onOpenMatch,
}: HomeDashboardProps) {
  const theme = useTheme();
  const xi = useAppSelector(selectMyXi);
  const summary = useAppSelector(selectXiSummary);
  const recentDiary = useAppSelector(selectRecentDiaryEntries);
  const favourites = useAppSelector(selectFavourites);
  const favouritesByKey = useAppSelector(state => state.favourites.byKey);

  const teamsQuery = useGetTeamsQuery();
  const teams = teamsQuery.data?.items.length
    ? teamsQuery.data.items
    : SEED_TEAMS;

  const captain = xi.captainId
    ? xi.players.find(player => player.id === xi.captainId)
    : undefined;
  const viceCaptain = xi.viceCaptainId
    ? xi.players.find(player => player.id === xi.viceCaptainId)
    : undefined;

  const { upcoming, results, teamsById } = useMatches();
  const headlineMatch = upcoming[0] ?? results[0];

  // Refreshes when the app returns to the foreground on a new day.
  const day = useLocalDay();
  // Joined into a string so the memo only re-runs when the XI's members
  // change (not on reorders or captain changes). `favourites` is memoised
  // by its selector.
  const xiPlayerIds = xi.players.map(player => player.id).join(',');
  const spotlight = useMemo(
    () =>
      pickSpotlight(SPOTLIGHT_POOL, day, {
        excludedPlayerIds: new Set(xiPlayerIds ? xiPlayerIds.split(',') : []),
        favourites,
        teams: SEED_TEAMS,
      }),
    [day, xiPlayerIds, favourites],
  );

  const diaryMemories = useMemo(
    () =>
      recentDiary
        .map(entry => ({
          entry,
          item: favouritesByKey[entry.itemKey],
        }))
        .filter(
          (
            pair,
          ): pair is {
            entry: typeof pair.entry;
            item: NonNullable<typeof pair.item>;
          } => !!pair.item,
        ),
    [recentDiary, favouritesByKey],
  );

  return (
    <ScrollView
      contentContainerStyle={[
        styles.root,
        {
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.xs,
          paddingBottom: theme.spacing.xxl,
          gap: theme.spacing.lg,
        },
      ]}
    >
      {/* 1. My XI Snapshot */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`My XI: ${summary.count} of ${XI_SIZE} players${
          captain ? `, captain ${captain.title}` : ''
        }`}
        accessibilityHint="Opens My XI squad builder"
        onPress={onOpenMyXi}
        style={({ pressed }) => [
          cardSurface(theme),
          styles.xiCard,
          {
            padding: theme.spacing.md,
            gap: theme.spacing.sm,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View style={[styles.xiTopRow, { gap: theme.spacing.md }]}>
          <View style={styles.flex}>
            <AppText variant="overline" color={theme.colors.primary}>
              MY XI SNAPSHOT
            </AppText>
            <AppText variant="subtitle">
              {summary.count === 0
                ? 'Build your IPL XI'
                : `${summary.count} / ${XI_SIZE} players picked`}
            </AppText>
            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
              numberOfLines={1}
            >
              {captain
                ? `Captain: ${captain.title}${
                    viceCaptain ? ` · VC: ${viceCaptain.title}` : ''
                  }`
                : summary.count > 0
                ? `${summary.countries} ${
                    summary.countries === 1 ? 'country' : 'countries'
                  } · tap to pick captain`
                : 'Pick 11 players from any team or country'}
            </AppText>
          </View>
          <View
            style={[
              styles.xiCta,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs + 2,
                gap: theme.spacing.xs,
              },
            ]}
          >
            <AppText
              variant="caption"
              color={theme.colors.primary}
              style={styles.ctaText}
            >
              {summary.count === 0 ? 'Start' : 'View XI'}
            </AppText>
            <AppIcon
              name="arrow-right"
              size={14}
              color={theme.colors.primary}
            />
          </View>
        </View>
        <View
          style={[
            styles.progressTrack,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: summary.complete
                  ? theme.colors.success
                  : theme.colors.primary,
                borderRadius: theme.radius.pill,
                width: `${Math.min(100, (summary.count / XI_SIZE) * 100)}%`,
              },
            ]}
          />
        </View>
      </Pressable>

      {/* 2. Teams Spotlight Strip */}
      <View style={{ gap: theme.spacing.sm }}>
        <View style={styles.sectionHeader}>
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            IPL TEAMS
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all teams"
            hitSlop={theme.spacing.sm}
            onPress={onOpenTeams}
            style={({ pressed }) => [
              styles.seeAllButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <AppText
              variant="caption"
              color={theme.colors.primary}
              style={styles.seeAllText}
            >
              View all
            </AppText>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.stripContent,
            { gap: theme.spacing.sm },
          ]}
        >
          {teams.map(team => (
            <Pressable
              key={team.id}
              accessibilityRole="button"
              accessibilityLabel={`${team.title} team details`}
              onPress={() => onPressItem(team)}
              style={({ pressed }) => [
                cardSurface(theme),
                styles.teamChip,
                {
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.sm,
                  gap: theme.spacing.xs,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.teamBadgeWrap,
                  {
                    backgroundColor: theme.colors.surfaceMuted,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <RemoteImage
                  uri={team.imageUrl}
                  size={34}
                  fallbackIcon="shield"
                  resizeMode="contain"
                />
              </View>
              <AppText
                variant="caption"
                style={styles.teamCode}
                numberOfLines={1}
              >
                {teamShortCode(team)}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Next fixture, or the latest result off-season */}
      {headlineMatch ? (
        <View style={{ gap: theme.spacing.xs }}>
          <View style={styles.sectionHeader}>
            <AppText
              variant="overline"
              color={theme.colors.textMuted}
              style={{ paddingHorizontal: theme.spacing.xs }}
            >
              {upcoming.length > 0 ? 'NEXT MATCH' : 'LATEST RESULT'}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View all matches"
              hitSlop={theme.spacing.sm}
              onPress={onOpenMatches}
              style={({ pressed }) => [
                styles.seeAllButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <AppText
                variant="caption"
                color={theme.colors.primary}
                style={styles.seeAllText}
              >
                View all
              </AppText>
            </Pressable>
          </View>
          <MatchCard
            match={headlineMatch}
            teamsById={teamsById}
            onPress={() => onOpenMatch(headlineMatch.id)}
          />
        </View>
      ) : null}

      {/* 3. Recent Diary Memories or Quick Favourites */}
      {diaryMemories.length > 0 ? (
        <View style={{ gap: theme.spacing.xs }}>
          <View style={styles.sectionHeader}>
            <AppText
              variant="overline"
              color={theme.colors.textMuted}
              style={{ paddingHorizontal: theme.spacing.xs }}
            >
              RECENT DIARY
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View all diary entries"
              hitSlop={theme.spacing.sm}
              onPress={onOpenDiary}
              style={({ pressed }) => [
                styles.seeAllButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <AppText
                variant="caption"
                color={theme.colors.primary}
                style={styles.seeAllText}
              >
                View all
              </AppText>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.stripContent,
              { gap: theme.spacing.sm },
            ]}
          >
            {diaryMemories.map(({ entry, item }) => (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityLabel={`Diary entry for ${
                  item.title
                } on ${formatDay(entry.date)}`}
                onPress={() => onPressItem(item)}
                style={({ pressed }) => [
                  cardSurface(theme),
                  styles.memoryCard,
                  {
                    padding: theme.spacing.sm,
                    gap: theme.spacing.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                {entry.photo ? (
                  <LocalPhoto uri={photoUri(entry.photo)} size={48} />
                ) : (
                  <RemoteImage
                    uri={item.imageUrl}
                    size={48}
                    fallbackIcon={KIND_META[item.kind].icon}
                    resizeMode={KIND_META[item.kind].imageFit}
                    rounded={item.kind === 'player'}
                  />
                )}
                <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
                  <AppText
                    variant="caption"
                    color={theme.colors.primary}
                    style={styles.memoryDate}
                  >
                    {formatDay(entry.date)}
                  </AppText>
                  <AppText
                    variant="subtitle"
                    numberOfLines={1}
                    style={styles.memoryTitle}
                  >
                    {item.title}
                  </AppText>
                  <AppText
                    variant="caption"
                    color={theme.colors.textSecondary}
                    numberOfLines={1}
                  >
                    {entry.text}
                  </AppText>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : favourites.length > 0 ? (
        <View style={{ gap: theme.spacing.xs }}>
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            YOUR SAVES
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.stripContent,
              { gap: theme.spacing.sm },
            ]}
          >
            {favourites.slice(0, 6).map(fav => (
              <Pressable
                key={fav.key}
                accessibilityRole="button"
                accessibilityLabel={`Open saved ${fav.title}`}
                onPress={() => onPressItem(fav)}
                style={({ pressed }) => [
                  cardSurface(theme),
                  styles.savedChip,
                  {
                    padding: theme.spacing.sm,
                    paddingRight: theme.spacing.md,
                    borderRadius: theme.radius.pill,
                    gap: theme.spacing.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <RemoteImage
                  uri={fav.imageUrl}
                  size={34}
                  fallbackIcon={KIND_META[fav.kind].icon}
                  resizeMode={KIND_META[fav.kind].imageFit}
                  rounded
                />
                <AppText
                  variant="caption"
                  style={styles.savedTitle}
                  numberOfLines={1}
                >
                  {fav.title}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* 4. Featured Spotlight */}
      {spotlight ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Spotlight: ${spotlight.title}. ${spotlight.subtitle}`}
          onPress={() => onPressItem(spotlight)}
          style={({ pressed }) => [
            cardSurface(theme),
            styles.spotlightCard,
            {
              padding: theme.spacing.md,
              gap: theme.spacing.md,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <RemoteImage
            uri={spotlight.imageUrl}
            size={spotlight.kind === 'ground' ? 76 : 56}
            height={56}
            fallbackIcon={KIND_META[spotlight.kind].icon}
            resizeMode={KIND_META[spotlight.kind].imageFit}
            rounded={spotlight.kind === 'player'}
          />
          <View style={[styles.flex, { gap: theme.spacing.xxs }]}>
            <View style={[styles.spotlightTag, { gap: theme.spacing.xs }]}>
              <AppIcon name="star" size={11} color={theme.colors.highlight} />
              <AppText variant="overline" color={theme.colors.textMuted}>
                SPOTLIGHT · {KIND_META[spotlight.kind].title.toUpperCase()}
              </AppText>
            </View>
            <AppText variant="subtitle" numberOfLines={1}>
              {spotlight.title}
            </AppText>
            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
              numberOfLines={1}
            >
              {spotlight.subtitle}
            </AppText>
          </View>
          <AppIcon
            name="chevron-right"
            size={theme.iconSize.sm}
            color={theme.colors.textMuted}
          />
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  flex: { flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAllButton: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  seeAllText: { fontWeight: '700' },
  xiCard: { width: '100%' },
  xiTopRow: { flexDirection: 'row', alignItems: 'center' },
  xiCta: { flexDirection: 'row', alignItems: 'center' },
  ctaText: { fontWeight: '700' },
  progressTrack: { height: 5, width: '100%', overflow: 'hidden' },
  progressFill: { height: '100%' },
  stripContent: { paddingVertical: 2 },
  teamChip: {
    width: 72,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamBadgeWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamCode: { fontWeight: '700', fontSize: 11 },
  memoryCard: {
    width: 228,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  memoryDate: { fontSize: 11, fontWeight: '700' },
  memoryTitle: { fontSize: 14 },
  savedChip: {
    minHeight: 48,
    maxWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
  },
  savedTitle: { fontWeight: '600', flexShrink: 1 },
  spotlightCard: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  spotlightTag: { flexDirection: 'row', alignItems: 'center' },
});
