import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatDay } from '../../../domain/diary/diaryDate';
import { initialsCode, teamShortCode } from '../../../domain/catalog/teamCode';
import type { CatalogItem } from '../../../domain/item';
import {
  hasScore,
  matchStage,
  type Match,
} from '../../../domain/matches/matches';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { RemoteImage } from '../../../shared/components/RemoteImage';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';

const BADGE_SIZE = 36;

/** "2026-05-31" + "14:00" (UTC) → local "31 May 2026 · 19:30". */
export function matchWhen(match: Match): string {
  if (!match.timeUtc) {
    return formatDay(match.date);
  }
  const start = new Date(`${match.date}T${match.timeUtc}:00Z`);
  if (Number.isNaN(start.getTime())) {
    return formatDay(match.date);
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const localDay = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(
    start.getDate(),
  )}`;
  return `${formatDay(localDay)} · ${pad(start.getHours())}:${pad(
    start.getMinutes(),
  )}`;
}

interface MatchCardProps {
  match: Match;
  /** Team records by ID, for badges and short codes. */
  teamsById: ReadonlyMap<string, CatalogItem>;
  /** Opens the match details; without it the card is not tappable. */
  onPress?: () => void;
}

/** One fixture or result: both teams with badges, scores and the venue. */
export function MatchCard({ match, teamsById, onPress }: MatchCardProps) {
  const theme = useTheme();
  const home = match.homeTeamId ? teamsById.get(match.homeTeamId) : undefined;
  const away = match.awayTeamId ? teamsById.get(match.awayTeamId) : undefined;
  const played = hasScore(match);
  const stage = matchStage(match.round);
  const when = stage ? `${stage} · ${matchWhen(match)}` : matchWhen(match);
  const scoreText = played
    ? `${match.homeTeam} ${match.homeScore ?? '-'}, ${match.awayTeam} ${
        match.awayScore ?? '-'
      }`
    : `${match.homeTeam} versus ${match.awayTeam}`;

  return (
    <Pressable
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[scoreText, when, match.venue, match.result]
        .filter(Boolean)
        .join('. ')}
      accessibilityHint={onPress ? 'Opens match details' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        cardSurface(theme),
        {
          padding: theme.spacing.md,
          gap: theme.spacing.sm,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.row, { gap: theme.spacing.xs }]}>
        <AppIcon
          name={played ? 'check-circle' : 'clock'}
          size={12}
          color={theme.colors.primary}
        />
        <AppText
          variant="caption"
          color={theme.colors.primary}
          style={[styles.bold, styles.flex]}
        >
          {when}
        </AppText>
        {onPress ? (
          <AppIcon
            name="chevron-right"
            size={theme.iconSize.sm}
            color={theme.colors.textMuted}
          />
        ) : null}
      </View>
      <TeamLine
        name={match.homeTeam}
        team={home}
        score={played ? match.homeScore ?? '-' : undefined}
      />
      <TeamLine
        name={match.awayTeam}
        team={away}
        score={played ? match.awayScore ?? '-' : undefined}
      />
      {match.result ? (
        <AppText variant="caption" style={styles.bold}>
          {match.result}
        </AppText>
      ) : null}
      {match.venue ? (
        <View style={[styles.row, { gap: theme.spacing.xs }]}>
          <AppIcon name="map-pin" size={12} color={theme.colors.textMuted} />
          <AppText
            variant="caption"
            color={theme.colors.textMuted}
            numberOfLines={1}
            style={styles.flex}
          >
            {match.venue}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

function TeamLine({
  name,
  team,
  score,
}: {
  name: string;
  team?: CatalogItem;
  score?: string;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { gap: theme.spacing.sm }]}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: theme.radius.sm,
          },
        ]}
      >
        <RemoteImage
          uri={team?.imageUrl}
          size={BADGE_SIZE - 8}
          fallbackIcon="shield"
          resizeMode="contain"
        />
      </View>
      <AppText variant="subtitle" numberOfLines={1} style={styles.code}>
        {team ? teamShortCode(team) : initialsCode(name)}
      </AppText>
      <AppText
        variant="caption"
        color={theme.colors.textSecondary}
        numberOfLines={1}
        style={styles.flex}
      >
        {name}
      </AppText>
      {score !== undefined ? (
        <AppText variant="subtitle" style={styles.bold}>
          {score}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // minWidth, not width: the code must never wrap at large text sizes.
  code: { minWidth: 48 },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
});
