import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { CatalogItem, ItemKind } from '../../../domain/item';
import { resolveItemDetail } from '../../../domain/catalog/detailFallback';
import {
  favouriteToCatalogItem,
  findFavourite,
  type FavouritesState,
} from '../../../domain/favourites/favourites';
import {
  classifyFetchFailure,
  resolveWithFallback,
  worstOrigin,
  type DataOrigin,
  type FallbackReason,
  type RemoteResult,
  type ResolveResult,
} from '../../../domain/catalog/fallback';
import {
  mapList,
  mapPlayer,
  mapTeam,
  mapVenue,
} from '../../../domain/catalog/mappers';
import { createRateGate, pageSlice } from '../../../domain/catalog/rateGate';
import {
  findSeedItem,
  SEED_TEAMS,
  seedSquad,
} from '../../../domain/catalog/seed';
import type {
  PlayerLookupResponse,
  PlayersResponse,
  RawPlayer,
  RawTeam,
  TeamsResponse,
  VenuesResponse,
} from '../../../domain/catalog/sportsDbTypes';
import { toIsoDay } from '../../../domain/diary/diaryDate';
import {
  mapEvents,
  mergeMatches,
  seasonToShow,
  type Match,
} from '../../../domain/matches/matches';
import { env } from '../../../shared/config/env';
import { cacheKeys, catalogCache } from './catalogCache';

// Tuning --------------------------------------------------------------------

const DAY_SECONDS = 24 * 60 * 60;
/** Cached API data younger than this is used without calling the API. */
const CACHE_MAX_AGE_MS = DAY_SECONDS * 1000;
/** Minimum gap between TheSportsDB requests. */
const REQUEST_GAP_MS = 1500;
/** After a 429, stop calling the API for this long and use saved data. */
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000;
/** Squads loaded per Players page (each squad is one API call). */
const TEAMS_PER_PLAYERS_PAGE = 2;
/** Venues looked up per Grounds page (each venue is one API call). */
const TEAMS_PER_GROUNDS_PAGE = 3;

const IPL_TEAMS_PATH = '/search_all_teams.php?l=Indian%20Premier%20League';
const IPL_LEAGUE_ID = '4460';
// Fixtures and scores change during the season, so cache them for less time.
const MATCHES_MAX_AGE_MS = 60 * 60 * 1000;

// Result shapes ---------------------------------------------------------------

export interface CatalogListResult {
  items: CatalogItem[];
  origin: DataOrigin;
  reason?: FallbackReason;
}

export interface CatalogPage extends CatalogListResult {
  hasMore: boolean;
}

export interface MatchesResult {
  matches: Match[];
  origin: DataOrigin;
  reason?: FallbackReason;
  /** When the list was last fetched from the API (epoch ms), if known. */
  updatedAt?: number;
}

export interface MatchDetailResult {
  match: Match;
  origin: DataOrigin;
  reason?: FallbackReason;
}

export interface CatalogDetailResult {
  item: CatalogItem;
  origin: DataOrigin;
  reason?: FallbackReason;
}

// Rate-gated base query ---------------------------------------------------------

const rateGate = createRateGate({
  minGapMs: REQUEST_GAP_MS,
  cooldownMs: RATE_LIMIT_COOLDOWN_MS,
  now: () => Date.now(),
  sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
});

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `https://www.thesportsdb.com/api/v1/json/${env.sportsDbApiKey}`,
  timeout: 12000,
});

const gatedBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  if (!env.sportsDbApiKey) {
    return { error: { status: 'CUSTOM_ERROR', error: 'missing-api-key' } };
  }
  const allowed = await rateGate.acquire();
  if (!allowed) {
    // Still cooling down after a 429: don't call the API at all.
    return { error: { status: 429, data: 'cooldown' } };
  }
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error && classifyFetchFailure(result.error) === 'rate-limited') {
    rateGate.reportRateLimited();
  }
  return result;
};

type CallApi = (
  path: string,
) =>
  | ReturnType<typeof gatedBaseQuery>
  | Awaited<ReturnType<typeof gatedBaseQuery>>;

async function fetchMapped<T>(
  callApi: CallApi,
  path: string,
  map: (raw: unknown) => T,
): Promise<RemoteResult<T>> {
  const result = await callApi(path);
  if (result.error) {
    return { ok: false, reason: classifyFetchFailure(result.error) };
  }
  return { ok: true, data: map(result.data) };
}

function field<T>(raw: unknown, key: string): T | undefined {
  return typeof raw === 'object' && raw !== null
    ? ((raw as Record<string, unknown>)[key] as T | undefined)
    : undefined;
}

const nonEmpty = (items: CatalogItem[]) => items.length > 0;

// Resolvers (API → cache → seed) ---------------------------------------------------

function resolveTeams(callApi: CallApi): Promise<ResolveResult<CatalogItem[]>> {
  return resolveWithFallback<CatalogItem[]>({
    now: Date.now(),
    maxAgeMs: CACHE_MAX_AGE_MS,
    readCache: () => catalogCache.read(cacheKeys.teams),
    writeCache: entry => catalogCache.write(cacheKeys.teams, entry),
    fetchRemote: () =>
      fetchMapped(callApi, IPL_TEAMS_PATH, raw =>
        mapList<RawTeam>(field<TeamsResponse['teams']>(raw, 'teams'), mapTeam),
      ),
    fallback: () => [...SEED_TEAMS],
    isUsable: nonEmpty,
  });
}

function resolveSquad(
  callApi: CallApi,
  teamId: string,
): Promise<ResolveResult<CatalogItem[]>> {
  return resolveWithFallback<CatalogItem[]>({
    now: Date.now(),
    maxAgeMs: CACHE_MAX_AGE_MS,
    readCache: () => catalogCache.read(cacheKeys.squad(teamId)),
    writeCache: entry => catalogCache.write(cacheKeys.squad(teamId), entry),
    fetchRemote: () =>
      fetchMapped(
        callApi,
        `/lookup_all_players.php?id=${encodeURIComponent(teamId)}`,
        raw =>
          mapList<RawPlayer>(
            field<PlayersResponse['player']>(raw, 'player'),
            p => mapPlayer(p, teamId),
          ),
      ),
    fallback: () => seedSquad(teamId),
    isUsable: nonEmpty,
  });
}

/**
 * Next fixtures and the latest result, plus the season they belong to. The
 * free key returns only part of each list (see domain/matches).
 */
function resolveMatches(
  callApi: CallApi,
  refresh = false,
): Promise<ResolveResult<Match[]>> {
  const events = (raw: unknown) => mapEvents(field<unknown>(raw, 'events'));
  return resolveWithFallback<Match[]>({
    now: Date.now(),
    maxAgeMs: MATCHES_MAX_AGE_MS,
    skipFreshCache: refresh,
    readCache: () => catalogCache.read(cacheKeys.matches),
    writeCache: entry => catalogCache.write(cacheKeys.matches, entry),
    fetchRemote: async () => {
      // Sequential on purpose: the rate gate spaces the calls out.
      const next = await fetchMapped(
        callApi,
        `/eventsnextleague.php?id=${IPL_LEAGUE_ID}`,
        events,
      );
      const past = await fetchMapped(
        callApi,
        `/eventspastleague.php?id=${IPL_LEAGUE_ID}`,
        events,
      );
      if (!next.ok && !past.ok) {
        return past;
      }
      const latest = past.ok ? past.data : [];
      const season = seasonToShow(latest, toIsoDay(Date.now()));
      const seasonList = await fetchMapped(
        callApi,
        `/eventsseason.php?id=${IPL_LEAGUE_ID}&s=${encodeURIComponent(season)}`,
        events,
      );
      return {
        ok: true,
        data: mergeMatches(
          seasonList.ok ? seasonList.data : [],
          latest,
          next.ok ? next.data : [],
        ),
      };
    },
    isUsable: matches => matches.length > 0,
  });
}

/** One match with venue, city and description, which the lists leave out. */
function resolveMatchDetail(
  callApi: CallApi,
  id: string,
  refresh = false,
): Promise<ResolveResult<Match | null>> {
  const key = cacheKeys.matchDetail(id);
  return resolveWithFallback<Match | null>({
    now: Date.now(),
    maxAgeMs: CACHE_MAX_AGE_MS,
    skipFreshCache: refresh,
    readCache: () => catalogCache.read(key),
    writeCache: entry => catalogCache.write(key, entry),
    fetchRemote: () =>
      fetchMapped(
        callApi,
        `/lookupevent.php?id=${encodeURIComponent(id)}`,
        raw => mapEvents(field<unknown>(raw, 'events'))[0] ?? null,
      ),
    isUsable: match => match !== null && match.id === id,
  });
}

const DETAIL_LOOKUPS: Record<
  ItemKind,
  { path: (id: string) => string; map: (raw: unknown) => CatalogItem | null }
> = {
  player: {
    path: id => `/lookupplayer.php?id=${encodeURIComponent(id)}`,
    map: raw =>
      mapPlayer(field<PlayerLookupResponse['players']>(raw, 'players')?.[0]),
  },
  team: {
    path: id => `/lookupteam.php?id=${encodeURIComponent(id)}`,
    map: raw => mapTeam(field<TeamsResponse['teams']>(raw, 'teams')?.[0]),
  },
  ground: {
    path: id => `/lookupvenue.php?id=${encodeURIComponent(id)}`,
    map: raw => mapVenue(field<VenuesResponse['venues']>(raw, 'venues')?.[0]),
  },
};

function resolveDetail(
  callApi: CallApi,
  kind: ItemKind,
  id: string,
  favourites?: FavouritesState,
  refresh = false,
): Promise<ResolveResult<CatalogItem | null>> {
  const key = cacheKeys.detail(kind, id);
  const lookup = DETAIL_LOOKUPS[kind];
  return resolveItemDetail({
    now: Date.now(),
    maxAgeMs: CACHE_MAX_AGE_MS,
    skipFreshCache: refresh,
    readCache: () => catalogCache.read(key),
    writeCache: entry => catalogCache.write(key, entry),
    fetchRemote: async () => {
      const result = await fetchMapped(callApi, lookup.path(id), lookup.map);
      // Keep the squad link from the list item: lookupplayer's team may differ.
      if (result.ok && result.data && kind === 'player') {
        const listed = catalogCache.findInLists('player', id);
        return {
          ok: true,
          data: {
            ...result.data,
            teamId: listed?.teamId ?? result.data.teamId,
          },
        };
      }
      return result;
    },
    // Rate-limited or offline: the same item from a cached list, then seed,
    // then the saved favourite.
    findListed: () => catalogCache.findInLists(kind, id),
    findSeed: () => findSeedItem(kind, id),
    findFavourite: () => {
      const favourite = findFavourite(favourites, kind, id);
      return favourite ? favouriteToCatalogItem(favourite) : null;
    },
  });
}

function failure(reason: FallbackReason) {
  return { error: { status: 'CUSTOM_ERROR' as const, error: reason } };
}

// API ---------------------------------------------------------------------------

export const sportsDbApi = createApi({
  reducerPath: 'sportsDbApi',
  baseQuery: gatedBaseQuery,
  keepUnusedDataFor: DAY_SECONDS,
  endpoints: build => ({
    /** One match by ID, with the fields the lists leave out. */
    getMatchDetails: build.query<MatchDetailResult, string>({
      queryFn: async (id, api, _extra, callApi) => {
        const result = await resolveMatchDetail(callApi, id, api.forced);
        if (result.ok && result.value.data) {
          return {
            data: { match: result.value.data, ...originOf(result.value) },
          };
        }
        return failure(result.ok ? 'bad-response' : result.reason);
      },
    }),

    /** IPL fixtures and results (partial with the free key). */
    getMatches: build.query<MatchesResult, void>({
      queryFn: async (_arg, api, _extra, callApi) => {
        const result = await resolveMatches(callApi, api.forced);
        return result.ok
          ? {
              data: {
                matches: result.value.data,
                ...originOf(result.value),
                updatedAt:
                  result.value.origin === 'network'
                    ? Date.now()
                    : result.value.savedAt,
              },
            }
          : failure(result.reason);
      },
    }),

    getTeams: build.query<CatalogListResult, void>({
      queryFn: async (_arg, _api, _extra, callApi) => {
        const result = await resolveTeams(callApi);
        return result.ok
          ? { data: { items: result.value.data, ...originOf(result.value) } }
          : failure(result.reason);
      },
    }),

    /** Players, loaded lazily: each page fetches the squads of a few teams. */
    getPlayersPage: build.infiniteQuery<CatalogPage, void, number>({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: (lastPage, _all, lastPageParam) =>
          lastPage.hasMore ? lastPageParam + 1 : undefined,
      },
      queryFn: async ({ pageParam }, _api, _extra, callApi) => {
        const teams = await resolveTeams(callApi);
        if (!teams.ok) {
          return failure(teams.reason);
        }
        const { slice, hasMore } = pageSlice(
          teams.value.data,
          pageParam,
          TEAMS_PER_PLAYERS_PAGE,
        );
        const items: CatalogItem[] = [];
        const sources = [originOf(teams.value)];
        let lastFailure: FallbackReason | undefined;
        // Sequential on purpose: the rate gate spaces the calls out.
        for (const team of slice) {
          const squad = await resolveSquad(callApi, team.id);
          if (squad.ok) {
            items.push(...squad.value.data);
            sources.push(originOf(squad.value));
          } else {
            lastFailure = squad.reason;
          }
        }
        if (items.length === 0 && lastFailure && pageParam === 0) {
          return failure(lastFailure);
        }
        return { data: { items, hasMore, ...worstOrigin(sources) } };
      },
    }),

    /** Grounds, loaded lazily: venue IDs come from the team records. */
    getGroundsPage: build.infiniteQuery<CatalogPage, void, number>({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: (lastPage, _all, lastPageParam) =>
          lastPage.hasMore ? lastPageParam + 1 : undefined,
      },
      queryFn: async ({ pageParam }, _api, _extra, callApi) => {
        const teams = await resolveTeams(callApi);
        if (!teams.ok) {
          return failure(teams.reason);
        }
        const { slice, hasMore } = pageSlice(
          teams.value.data,
          pageParam,
          TEAMS_PER_GROUNDS_PAGE,
        );
        const items: CatalogItem[] = [];
        const sources = [originOf(teams.value)];
        for (const team of slice) {
          if (!team.venueId) {
            continue;
          }
          const ground = await resolveDetail(callApi, 'ground', team.venueId);
          if (ground.ok && ground.value.data) {
            items.push(ground.value.data);
            sources.push(originOf(ground.value));
          }
        }
        return { data: { items, hasMore, ...worstOrigin(sources) } };
      },
    }),

    /** One team's squad, loaded only when needed (e.g. team details). */
    getTeamSquad: build.query<CatalogListResult, string>({
      queryFn: async (teamId, _api, _extra, callApi) => {
        const result = await resolveSquad(callApi, teamId);
        return result.ok
          ? { data: { items: result.value.data, ...originOf(result.value) } }
          : failure(result.reason);
      },
    }),

    /** Details by ID; falls back to the cached list item, then seed. */
    getItemDetails: build.query<
      CatalogDetailResult,
      { id: string; kind: ItemKind }
    >({
      queryFn: async ({ id, kind }, api, _extra, callApi) => {
        const state = api.getState() as { favourites?: FavouritesState };
        const result = await resolveDetail(
          callApi,
          kind,
          id,
          state.favourites,
          api.forced,
        );
        if (result.ok && result.value.data) {
          return {
            data: { item: result.value.data, ...originOf(result.value) },
          };
        }
        return failure(result.ok ? 'bad-response' : result.reason);
      },
    }),
  }),
});

function originOf(value: { origin: DataOrigin; reason?: FallbackReason }) {
  return { origin: value.origin, reason: value.reason };
}

/** Reads the FallbackReason out of an endpoint error (for UI messages). */
export function reasonFromError(error: unknown): FallbackReason | undefined {
  const reason = field<unknown>(error, 'error');
  return reason === 'offline' ||
    reason === 'rate-limited' ||
    reason === 'server-error' ||
    reason === 'bad-response'
    ? reason
    : undefined;
}

export const {
  useGetTeamsQuery,
  useGetMatchesQuery,
  useGetMatchDetailsQuery,
  useGetPlayersPageInfiniteQuery,
  useGetGroundsPageInfiniteQuery,
  useGetTeamSquadQuery,
  useGetItemDetailsQuery,
} = sportsDbApi;
