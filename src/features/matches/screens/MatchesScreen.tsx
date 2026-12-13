import React from 'react';
import { RefreshControl, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  failureMessage,
  fallbackMessage,
  isFallbackOrigin,
} from '../../../domain/catalog/fallback';
import type { Match } from '../../../domain/matches/matches';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { updatedAgo } from '../../../domain/catalog/updatedAgo';
import { usePullToRefresh } from '../../../shared/hooks/usePullToRefresh';
import { AppText } from '../../../shared/components/AppText';
import { Notice } from '../../../shared/components/Notice';
import { StatusView } from '../../../shared/components/StatusView';
import { useTheme } from '../../../theme/ThemeProvider';
import { reasonFromError } from '../../discover/api/sportsDbApi';
import { MatchCard } from '../components/MatchCard';
import { useMatches } from '../useMatches';

/** Shown under the list: the free API key only returns part of a season. */
const DATA_NOTE =
  'TheSportsDB free data covers upcoming fixtures during the season, the latest result and the first matches of the season, so this is not the full schedule.';

/** IPL fixtures (soonest first) and results (latest first). */
export function MatchesScreen({ navigation }: HomeStackScreenProps<'Matches'>) {
  const theme = useTheme();
  const { upcoming, results, teamsById, query } = useMatches();
  const refresh = usePullToRefresh(() => query.refetch());
  const updatedAt = query.data?.updatedAt;

  const sections = [
    { title: 'UPCOMING', data: upcoming },
    { title: 'RESULTS', data: results },
  ].filter(section => section.data.length > 0);

  if (query.isLoading) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView loading title="Loading matches" />
      </SafeAreaView>
    );
  }

  if (query.isError || sections.length === 0) {
    return (
      <SafeAreaView
        edges={['left', 'right']}
        style={[styles.root, { backgroundColor: theme.colors.background }]}
      >
        <StatusView
          icon="calendar"
          title={query.isError ? "Couldn't load matches" : 'No matches yet'}
          message={
            query.isError
              ? failureMessage(reasonFromError(query.error))
              : 'There are no IPL fixtures or results to show right now.'
          }
          actionLabel={query.isFetching ? 'Retrying…' : 'Try again'}
          onAction={query.isFetching ? undefined : () => query.refetch()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <SectionList<Match>
        sections={sections}
        keyExtractor={match => match.id}
        stickySectionHeadersEnabled={false}
        refreshControl={<RefreshControl {...refresh} />}
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing.lg, gap: theme.spacing.sm },
        ]}
        ListHeaderComponent={
          <View style={{ gap: theme.spacing.sm }}>
            {isFallbackOrigin(query.data?.origin) ? (
              <Notice
                tone="warning"
                message={fallbackMessage(query.data?.reason)}
                actionLabel={query.isFetching ? 'Retrying…' : 'Retry'}
                actionDisabled={query.isFetching}
                onAction={() => query.refetch()}
              />
            ) : null}
            {updatedAt ? (
              <AppText
                variant="caption"
                color={theme.colors.textMuted}
                style={{ paddingHorizontal: theme.spacing.xs }}
              >
                {updatedAgo(updatedAt, Date.now())} · Pull down to refresh
              </AppText>
            ) : null}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <AppText
            variant="overline"
            color={theme.colors.textMuted}
            accessibilityRole="header"
            style={{
              paddingHorizontal: theme.spacing.xs,
              paddingTop: theme.spacing.md,
            }}
          >
            {section.title}
          </AppText>
        )}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            teamsById={teamsById}
            onPress={() => navigation.navigate('MatchDetails', { id: item.id })}
          />
        )}
        ListFooterComponent={
          <View style={{ paddingTop: theme.spacing.md }}>
            <AppText variant="caption" color={theme.colors.textMuted}>
              {DATA_NOTE}
            </AppText>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { width: '100%', maxWidth: 960, alignSelf: 'center' },
});
