import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { initialsCode, teamShortCode } from '../../../domain/catalog/teamCode';
import { toIsoDay } from '../../../domain/diary/diaryDate';
import { matchStage, type Match } from '../../../domain/matches/matches';
import {
  formSummary,
  OUTCOME_LABEL,
  teamForm,
  type FormEntry,
  type MatchOutcome,
} from '../../../domain/matches/teamForm';
import type { HomeStackParamList } from '../../../navigation/types';
import { AppIcon } from '../../../shared/components/AppIcon';
import { AppText } from '../../../shared/components/AppText';
import { cardSurface } from '../../../theme/surfaces';
import { useTheme } from '../../../theme/ThemeProvider';
import { matchWhen } from './MatchCard';
import { useMatches } from '../useMatches';

// Home, Favourites and My XI all register MatchDetails with the same params.
type FormNavigation = NativeStackNavigationProp<HomeStackParamList>;

const OUTCOME_SIZE = 32;

/**
 * A team's recent results (W/L) and next fixture on its Details screen.
 * Each row opens the match.
 */
export function TeamFormSection({ teamId }: { teamId: string }) {
  const theme = useTheme();
  const navigation = useNavigation<FormNavigation>();
  const { upcoming, results, teamsById, query } = useMatches();
  const form = useMemo(
    () => teamForm([...upcoming, ...results], teamId, toIsoDay(Date.now())),
    [upcoming, results, teamId],
  );

  // Nothing to show until the matches have loaded at least once.
  if (!query.data) {
    return null;
  }

  const codeOf = (name: string, id?: string) => {
    const team = id ? teamsById.get(id) : undefined;
    return team ? teamShortCode(team) : initialsCode(name);
  };
  const openMatch = (match: Match) =>
    navigation.navigate('MatchDetails', { id: match.id });

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={[styles.header, { paddingHorizontal: theme.spacing.xs }]}>
        <AppText
          variant="overline"
          color={theme.colors.textMuted}
          accessibilityRole="header"
        >
          FORM
        </AppText>
        {form.recent.length > 0 ? (
          <AppText variant="caption" color={theme.colors.textSecondary}>
            Last {form.recent.length}: {formSummary(form.recent)}
          </AppText>
        ) : null}
      </View>

      <View style={[cardSurface(theme), { padding: theme.spacing.sm }]}>
        {form.recent.map(entry => (
          <ResultRow
            key={entry.match.id}
            entry={entry}
            teamId={teamId}
            opponentCode={codeOf(entry.opponent, entry.opponentId)}
            onPress={() => openMatch(entry.match)}
          />
        ))}

        {form.next ? (
          <NextRow
            match={form.next}
            opponentCode={
              form.next.homeTeamId === teamId
                ? codeOf(form.next.awayTeam, form.next.awayTeamId)
                : codeOf(form.next.homeTeam, form.next.homeTeamId)
            }
            onPress={() => form.next && openMatch(form.next)}
          />
        ) : null}

        {form.recent.length === 0 && !form.next ? (
          <AppText
            color={theme.colors.textSecondary}
            style={{ padding: theme.spacing.sm }}
          >
            No matches for this team in the data available yet.
          </AppText>
        ) : null}
      </View>
      <AppText
        variant="caption"
        color={theme.colors.textMuted}
        style={{ paddingHorizontal: theme.spacing.xs }}
      >
        Based on the matches TheSportsDB's free data includes.
      </AppText>
    </View>
  );
}

function useOutcomeColors(outcome: MatchOutcome) {
  const theme = useTheme();
  switch (outcome) {
    case 'W':
      return { fg: theme.colors.success, bg: theme.colors.successSurface };
    case 'L':
      return { fg: theme.colors.danger, bg: theme.colors.dangerSurface };
    default:
      return { fg: theme.colors.textSecondary, bg: theme.colors.surfaceMuted };
  }
}

function OutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  const theme = useTheme();
  const colors = useOutcomeColors(outcome);
  return (
    <View
      style={[
        styles.outcome,
        { backgroundColor: colors.bg, borderRadius: theme.radius.sm },
      ]}
    >
      <AppText color={colors.fg} style={styles.bold}>
        {outcome}
      </AppText>
    </View>
  );
}

function ResultRow({
  entry,
  teamId,
  opponentCode,
  onPress,
}: {
  entry: FormEntry;
  teamId: string;
  opponentCode: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { match } = entry;
  const home = match.homeTeamId === teamId;
  const own = home ? match.homeScore : match.awayScore;
  const other = home ? match.awayScore : match.homeScore;
  const stage = matchStage(match.round);
  const when = stage ? `${stage} · ${matchWhen(match)}` : matchWhen(match);
  const label = `${OUTCOME_LABEL[entry.outcome]} against ${
    entry.opponent
  }, ${own} to ${other}. ${when}`;

  return (
    <Row label={label} hint="Opens match details" onPress={onPress}>
      <OutcomeBadge outcome={entry.outcome} />
      <View style={styles.flex}>
        <AppText variant="subtitle" numberOfLines={1}>
          v {opponentCode}
        </AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {when}
        </AppText>
      </View>
      <AppText style={styles.bold}>
        {own}–{other}
      </AppText>
    </Row>
  );
}

function NextRow({
  match,
  opponentCode,
  onPress,
}: {
  match: Match;
  opponentCode: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const when = matchWhen(match);
  return (
    <Row
      label={`Next match against ${opponentCode}, ${when}`}
      hint="Opens match details"
      onPress={onPress}
    >
      <View
        style={[
          styles.outcome,
          {
            backgroundColor: theme.colors.primarySoft,
            borderRadius: theme.radius.sm,
          },
        ]}
      >
        <AppIcon name="clock" size={16} color={theme.colors.primary} />
      </View>
      <View style={styles.flex}>
        <AppText variant="subtitle" numberOfLines={1}>
          Next: v {opponentCode}
        </AppText>
        <AppText variant="caption" color={theme.colors.textSecondary}>
          {when}
        </AppText>
      </View>
    </Row>
  );
}

function Row({
  label,
  hint,
  onPress,
  children,
}: {
  label: string;
  hint: string;
  onPress: () => void;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: theme.spacing.md,
          padding: theme.spacing.sm,
          minHeight: theme.minTouchTarget,
          borderRadius: theme.radius.md,
          backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent',
        },
      ]}
    >
      {children}
      <AppIcon
        name="chevron-right"
        size={theme.iconSize.sm}
        color={theme.colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  outcome: {
    width: OUTCOME_SIZE,
    height: OUTCOME_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
});
