import { isIsoDay, type IsoDay } from '../diary/diaryDate';

/**
 * IPL matches from TheSportsDB events. Pure: no network or React here.
 *
 * The free API key gives a partial picture: the next few fixtures (only
 * during the season), the latest result, and the first 15 matches of a
 * season. The Matches screen says so instead of pretending to be complete.
 */

export interface Match {
  id: string;
  /** Day of the match, e.g. "2026-05-31". */
  date: IsoDay;
  /** Start time in UTC as "HH:MM", when known. */
  timeUtc?: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamId?: string;
  awayTeamId?: string;
  /** Runs, as text ("174"); only once the match has a score. */
  homeScore?: string;
  awayScore?: string;
  /** e.g. "RCB won by 5 wickets." (the API only fills this sometimes). */
  result?: string;
  venue?: string;
  season?: string;
  /** Venue ID, for the ground's Details screen (single-match lookup only). */
  venueId?: string;
  city?: string;
  /** e.g. "Night Match" (single-match lookup only). */
  description?: string;
  /** TheSportsDB round: the match number, or a stage code such as 200. */
  round?: string;
  /** e.g. "FT" for finished. */
  status?: string;
  /** Match artwork. */
  thumbUrl?: string;
}

/** The raw event fields this app reads (everything is optional). */
export interface RawEvent {
  idEvent?: unknown;
  dateEvent?: unknown;
  strTime?: unknown;
  strHomeTeam?: unknown;
  strAwayTeam?: unknown;
  idHomeTeam?: unknown;
  idAwayTeam?: unknown;
  intHomeScore?: unknown;
  intAwayScore?: unknown;
  strResult?: unknown;
  strVenue?: unknown;
  strSeason?: unknown;
  idVenue?: unknown;
  strCity?: unknown;
  strDescriptionEN?: unknown;
  intRound?: unknown;
  strStatus?: unknown;
  strThumb?: unknown;
}

function text(value: unknown): string | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed && trimmed.toLowerCase() !== 'null' ? trimmed : undefined;
}

/** Only https image URLs are used. */
function httpsUrl(value: unknown): string | undefined {
  const url = text(value);
  return url?.startsWith('https://') ? url : undefined;
}

/** "14:00:00" → "14:00"; anything else (including "00:00:00") → undefined. */
function timeOf(value: unknown): string | undefined {
  const raw = text(value);
  const match = raw?.match(/^(\d{2}):(\d{2})/);
  if (!match || (match[1] === '00' && match[2] === '00')) {
    return undefined;
  }
  return `${match[1]}:${match[2]}`;
}

/** Null when the event lacks an ID, a valid date or either team. */
export function mapEvent(raw: unknown): Match | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const event = raw as RawEvent;
  const id = text(event.idEvent);
  const date = text(event.dateEvent);
  const homeTeam = text(event.strHomeTeam);
  const awayTeam = text(event.strAwayTeam);
  if (!id || !date || !isIsoDay(date) || !homeTeam || !awayTeam) {
    return null;
  }
  const optional = {
    timeUtc: timeOf(event.strTime),
    homeTeamId: text(event.idHomeTeam),
    awayTeamId: text(event.idAwayTeam),
    homeScore: text(event.intHomeScore),
    awayScore: text(event.intAwayScore),
    result: text(event.strResult),
    venue: text(event.strVenue),
    season: text(event.strSeason),
    venueId: text(event.idVenue),
    city: text(event.strCity),
    description: text(event.strDescriptionEN),
    round: text(event.intRound),
    status: text(event.strStatus),
    thumbUrl: httpsUrl(event.strThumb),
  };
  const match: Match = { id, date, homeTeam, awayTeam };
  for (const [key, value] of Object.entries(optional)) {
    if (value !== undefined) {
      (match as unknown as Record<string, string>)[key] = value;
    }
  }
  return match;
}

export function mapEvents(raw: unknown): Match[] {
  return Array.isArray(raw)
    ? raw.map(mapEvent).filter((m): m is Match => m !== null)
    : [];
}

/** One list from several sources, each match once (later sources win). */
export function mergeMatches(...lists: readonly Match[][]): Match[] {
  const byId = new Map<string, Match>();
  for (const list of lists) {
    for (const match of list) {
      byId.set(match.id, match);
    }
  }
  return [...byId.values()];
}

export function hasScore(match: Match): boolean {
  return match.homeScore !== undefined || match.awayScore !== undefined;
}

export interface MatchSplit {
  /** Not yet played, soonest first. */
  upcoming: Match[];
  /** Played, most recent first. */
  results: Match[];
}

/**
 * A match with a score is a result. One without a score is upcoming from
 * today on; an unscored match in the past (abandoned, or missing data)
 * is left out rather than shown as upcoming.
 */
export function splitMatches(
  matches: readonly Match[],
  today: IsoDay,
): MatchSplit {
  const byDate = (a: Match, b: Match) =>
    a.date.localeCompare(b.date) ||
    (a.timeUtc ?? '').localeCompare(b.timeUtc ?? '');
  const upcoming = matches
    .filter(match => !hasScore(match) && match.date >= today)
    .sort(byDate);
  const results = matches.filter(hasScore).sort((a, b) => byDate(b, a));
  return { upcoming, results };
}

/** The season to list: the latest result's season, else this year. */
export function seasonToShow(latest: readonly Match[], today: IsoDay): string {
  const seasons = latest
    .map(match => match.season)
    .filter((s): s is string => !!s)
    .sort((a, b) => b.localeCompare(a));
  return seasons[0] ?? today.slice(0, 4);
}

/**
 * A readable stage for TheSportsDB's round number: league matches are
 * numbered (1, 2, …); playoffs use codes, 200 being the final.
 */
export function matchStage(round: string | undefined): string | undefined {
  const n = Number(round);
  if (!round || !Number.isInteger(n) || n <= 0) {
    return undefined;
  }
  if (n === 200) {
    return 'Final';
  }
  if (n === 150) {
    return 'Semi-final';
  }
  if (n === 125) {
    return 'Quarter-final';
  }
  if (n > 150 && n < 200) {
    return 'Playoff';
  }
  return n < 100 ? `Match ${n}` : undefined;
}

/** The list's match with any fields the single-match lookup adds. */
export function withDetails(
  base: Match,
  detail: Match | null | undefined,
): Match {
  if (!detail || detail.id !== base.id) {
    return base;
  }
  return { ...base, ...detail };
}

/** "FT" → "Finished"; other codes are shown as they are. */
export function statusLabel(status: string | undefined): string | undefined {
  if (!status) {
    return undefined;
  }
  return status === 'FT'
    ? 'Finished'
    : status === 'NS'
    ? 'Not started'
    : status;
}
