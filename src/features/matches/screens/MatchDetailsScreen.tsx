import React, { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '../../../app/hooks';
import { SafeAreaView } from 'react-native-safe-area-context';
import { initialsCode, teamShortCode } from '../../../domain/catalog/teamCode';
import type { CatalogItem, ItemKind } from '../../../domain/item';
import {
  hasScore,
  matchStage,
  statusLabel,
  withDetails,
  type Match,
} from '../../../domain/matches/matches';
import { matchDiaryDraft } from '../../../domain/matches/teamForm';
import { toIsoDay } from '../../../domain/diary/diaryDate';
import { findFavourite } from '../../../domain/favourites/favourites';
import type {
  HomeStackParamList,
  MatchDetailsParams,
} from '../../../navigation/types';
import { usePullToRefresh } from '../../../shared/hooks/usePullToRefresh';
import {
  AppIcon,
  type FeatherIconName,
} from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import {
  RemoteImage,
  WideRemoteImage,
} from '../../../shared/components/RemoteImage';
import { StatusView } from '../../../shared/components/StatusView';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { useGetMatchDetailsQuery } from '../../discover/api/sportsDbApi';
import { matchWhen } from '../components/MatchCard';
import { useMatches } from '../useMatches';

/**
 * Registered in the Home, Favourites and My XI stacks, which all have the
 * Details and DiaryEntry routes, so it only depends on the route params.
 */
interface Props {
  route: { params: MatchDetailsParams };
}

type MatchNavigation = NativeStackNavigationProp<HomeStackParamList>;

const BADGE_SIZE = 56;
const ART_ASPECT = 16 / 9;

type Fact = { icon: FeatherIconName; label: string; value: string };

/**
 * One match: artwork, both teams with scores, the result, and where and when
 * it was played. Teams and the ground open their own Details screens. The
 * list's data shows at once; the single-match lookup adds venue, city and
 * the day/night note when it arrives.
 */
export function MatchDetailsScreen({ route }: Props) {
  const theme = useTheme();
  const navigation = useNavigation<MatchNavigation>();
  const { id } = route.params;
  const { upcoming, results, teamsById, query } = useMatches();
  const detail = useGetMatchDetailsQuery(id);
  const refresh = usePullToRefresh(() =>
    Promise.all([query.refetch(), detail.refetch()]),
  );

  const listed = useMemo(
    () => [...upcoming, ...results].find(match => match.id === id),
    [upcoming, results, id],
  );
  const lookedUp = detail.data?.match;
  const match = listed ? withDetails(listed, lookedUp) : lookedUp;

  const openItem = (kind: ItemKind, itemId: string | undefined) => {
    if (itemId) {
      navigation.navigate('Details', { id: itemId, kind });
    }
  };

  if (!match) {
    const loading = query.isLoading || detail.isLoading;
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          loading={loading}
          icon="calendar"
          title={loading ? 'Loading match' : "Couldn't load this match"}
          message={loading ? undefined : 'Check your connection and try again.'}
          actionLabel={loading ? undefined : 'Try again'}
          onAction={loading ? undefined : () => detail.refetch()}
        />
      </SafeAreaView>
    );
  }

  const played = hasScore(match);
  const stage = matchStage(match.round);
  const status = statusLabel(match.status);
  const facts = (
    [
      stage ? { icon: 'flag', label: 'Stage', value: stage } : null,
      match.season
        ? { icon: 'calendar', label: 'Season', value: `IPL ${match.season}` }
        : null,
      match.description
        ? { icon: 'sun', label: 'Session', value: match.description }
        : null,
      status ? { icon: 'activity', label: 'Status', value: status } : null,
    ] as (Fact | null)[]
  ).filter((fact): fact is Fact => fact !== null);

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        refreshControl={<RefreshControl {...refresh} />}
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing.lg, gap: theme.spacing.md },
        ]}
      >
        {match.thumbUrl ? (
          <View style={[styles.art, { borderRadius: theme.radius.lg }]}>
            <WideRemoteImage
              uri={match.thumbUrl}
              aspectRatio={ART_ASPECT}
              fallbackIcon="calendar"
            />
          </View>
        ) : null}

        <View
          style={[
            cardSurface(theme),
            { padding: theme.spacing.lg, gap: theme.spacing.md },
          ]}
        >
          <View style={[styles.row, { gap: theme.spacing.xs }]}>
            <AppIcon
              name={played ? 'check-circle' : 'clock'}
              size={14}
              color={theme.colors.primary}
            />
            <AppText
              variant="caption"
              color={theme.colors.primary}
              style={styles.bold}
            >
              {stage ? `${stage} · ${matchWhen(match)}` : matchWhen(match)}
            </AppText>
          </View>
          <TeamRow
            name={match.homeTeam}
            team={
              match.homeTeamId ? teamsById.get(match.homeTeamId) : undefined
            }
            score={played ? match.homeScore ?? '-' : undefined}
            onPress={
              match.homeTeamId
                ? () => openItem('team', match.homeTeamId)
                : undefined
            }
          />
          <TeamRow
            name={match.awayTeam}
            team={
              match.awayTeamId ? teamsById.get(match.awayTeamId) : undefined
            }
            score={played ? match.awayScore ?? '-' : undefined}
            onPress={
              match.awayTeamId
                ? () => openItem('team', match.awayTeamId)
                : undefined
            }
          />
          {match.result ? (
            <View
              style={[
                styles.result,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.md,
                  padding: theme.spacing.md,
                  gap: theme.spacing.sm,
                },
              ]}
            >
              <AppIcon name="award" size={16} color={theme.colors.primary} />
              <AppText
                color={theme.colors.primary}
                style={[styles.bold, styles.flex]}
              >
                {match.result}
              </AppText>
            </View>
          ) : !played ? (
            <AppText variant="caption" color={theme.colors.textSecondary}>
              Not played yet.
            </AppText>
          ) : null}
        </View>

        {match.venue ? (
          <Pressable
            accessibilityRole={match.venueId ? 'button' : undefined}
            accessibilityLabel={`Venue: ${match.venue}${
              match.city ? `, ${match.city}` : ''
            }`}
            accessibilityHint={
              match.venueId ? 'Opens ground details' : undefined
            }
            disabled={!match.venueId}
            onPress={() => openItem('ground', match.venueId)}
            style={({ pressed }) => [
              cardSurface(theme),
              styles.row,
              {
                padding: theme.spacing.md,
                gap: theme.spacing.md,
                minHeight: theme.minTouchTarget,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.sm,
                },
              ]}
            >
              <AppIcon
                name="map-pin"
                size={theme.iconSize.sm}
                color={theme.colors.primary}
              />
            </View>
            <View style={styles.flex}>
              <AppText variant="subtitle">{match.venue}</AppText>
              {match.city ? (
                <AppText variant="caption" color={theme.colors.textSecondary}>
                  {match.city}
                </AppText>
              ) : null}
            </View>
            {match.venueId ? (
              <AppIcon
                name="chevron-right"
                size={theme.iconSize.sm}
                color={theme.colors.textMuted}
              />
            ) : null}
          </Pressable>
        ) : null}

        {facts.length > 0 ? (
          <View style={[styles.facts, { gap: theme.spacing.sm }]}>
            {facts.map(fact => (
              <View
                key={fact.label}
                accessible
                accessibilityLabel={`${fact.label}: ${fact.value}`}
                style={[
                  cardSurface(theme),
                  styles.fact,
                  { padding: theme.spacing.md, gap: theme.spacing.xxs },
                ]}
              >
                <View style={[styles.row, { gap: theme.spacing.xs }]}>
                  <AppIcon
                    name={fact.icon}
                    size={12}
                    color={theme.colors.textMuted}
                  />
                  <AppText variant="overline" color={theme.colors.textMuted}>
                    {fact.label.toUpperCase()}
                  </AppText>
                </View>
                <AppText variant="subtitle">{fact.value}</AppText>
              </View>
            ))}
          </View>
        ) : null}

        <MatchDiaryCard
          match={match}
          teamsById={teamsById}
          onWrite={(teamId, text) =>
            navigation.navigate('DiaryEntry', {
              id: teamId,
              kind: 'team',
              draft: { text, date: match.date },
            })
          }
        />

        <AppText variant="caption" color={theme.colors.textMuted}>
          Scorecards and line-ups aren't available with TheSportsDB's free data.
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Diary entries belong to favourites, so a match is written up in a
 * favourite team's diary. Only for matches that have happened: entries
 * cannot be dated in the future.
 */
function MatchDiaryCard({
  match,
  teamsById,
  onWrite,
}: {
  match: Match;
  teamsById: ReadonlyMap<string, CatalogItem>;
  onWrite: (teamId: string, draft: string) => void;
}) {
  const theme = useTheme();
  const favourites = useAppSelector(state => state.favourites);
  if (match.date > toIsoDay(Date.now())) {
    return null;
  }

  const codeOf = (name: string, teamId?: string) => {
    const team = teamId ? teamsById.get(teamId) : undefined;
    return team ? teamShortCode(team) : initialsCode(name);
  };
  const codes = {
    home: codeOf(match.homeTeam, match.homeTeamId),
    away: codeOf(match.awayTeam, match.awayTeamId),
  };
  const sides = [
    { teamId: match.homeTeamId, code: codes.home },
    { teamId: match.awayTeamId, code: codes.away },
  ];
  const favouriteSides = sides.filter(
    (side): side is { teamId: string; code: string } =>
      !!side.teamId && !!findFavourite(favourites, 'team', side.teamId),
  );
  const draft = matchDiaryDraft(match, codes);

  return (
    <View
      style={[
        cardSurface(theme),
        { padding: theme.spacing.lg, gap: theme.spacing.md },
      ]}
    >
      <View style={[styles.row, { gap: theme.spacing.xs }]}>
        <AppIcon name="book-open" size={14} color={theme.colors.textMuted} />
        <AppText
          variant="overline"
          color={theme.colors.textMuted}
          accessibilityRole="header"
        >
          DIARY
        </AppText>
      </View>
      {favouriteSides.length > 0 ? (
        <>
          <AppText color={theme.colors.textSecondary}>
            Write about this match. The score and result are filled in for you.
          </AppText>
          {favouriteSides.map(side => (
            <PrimaryButton
              key={side.teamId}
              label={`Write in ${side.code}'s diary`}
              icon="edit-3"
              variant="outline"
              onPress={() => onWrite(side.teamId, draft)}
            />
          ))}
        </>
      ) : (
        <AppText color={theme.colors.textSecondary}>
          Add {codes.home} or {codes.away} to your favourites to write about
          this match in your diary.
        </AppText>
      )}
    </View>
  );
}

function TeamRow({
  name,
  team,
  score,
  onPress,
}: {
  name: string;
  team?: CatalogItem;
  score?: string;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${name}${score !== undefined ? `, ${score}` : ''}`}
      accessibilityHint={onPress ? 'Opens team details' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: theme.spacing.md,
          minHeight: theme.minTouchTarget,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <RemoteImage
          uri={team?.imageUrl}
          size={BADGE_SIZE - 12}
          fallbackIcon="shield"
          resizeMode="contain"
        />
      </View>
      <View style={styles.flex}>
        <AppText variant="subtitle" numberOfLines={1}>
          {team ? teamShortCode(team) : initialsCode(name)}
        </AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {name}
        </AppText>
      </View>
      {score !== undefined ? (
        <AppText variant="title" style={styles.bold}>
          {score}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  art: { overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center' },
  result: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facts: { flexDirection: 'row', flexWrap: 'wrap' },
  fact: { flexGrow: 1, flexBasis: '45%' },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
});
