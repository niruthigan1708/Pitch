import { useMemo } from 'react';
import { SEED_TEAMS } from '../../domain/catalog/seed';
import type { CatalogItem } from '../../domain/item';
import { splitMatches } from '../../domain/matches/matches';
import { useLocalDay } from '../../shared/hooks/useLocalDay';
import {
  useGetMatchesQuery,
  useGetTeamsQuery,
} from '../discover/api/sportsDbApi';

function isoDayFromNumber(day: number): string {
  // Day numbers count UTC-midnight days, so read the date back in UTC.
  return new Date(day * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Matches split into upcoming and results, plus team records for badges. */
export function useMatches() {
  const query = useGetMatchesQuery();
  const teamsQuery = useGetTeamsQuery();
  const day = useLocalDay();

  const teamsById = useMemo(() => {
    const teams = teamsQuery.data?.items.length
      ? teamsQuery.data.items
      : SEED_TEAMS;
    return new Map<string, CatalogItem>(teams.map(team => [team.id, team]));
  }, [teamsQuery.data]);

  const split = useMemo(
    () => splitMatches(query.data?.matches ?? [], isoDayFromNumber(day)),
    [query.data, day],
  );

  return { ...split, teamsById, query };
}
