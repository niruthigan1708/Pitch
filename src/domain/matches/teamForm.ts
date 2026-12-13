import type { IsoDay } from '../diary/diaryDate';
import { hasScore, matchStage, type Match } from './matches';

/**
 * A team's recent results and next fixture, from whatever matches the app
 * has. Pure: no network or React here.
 */

/** Win, loss or tie, from the team's side. */
export type MatchOutcome = 'W' | 'L' | 'T';

export interface FormEntry {
  match: Match;
  outcome: MatchOutcome;
  opponent: string;
  opponentId?: string;
}

export interface TeamForm {
  /** Most recent first, at most `limit` entries. */
  recent: FormEntry[];
  /** The team's next unplayed match from today on, if any. */
  next?: Match;
}

export const FORM_LENGTH = 5;

/** "156" → 156; anything that does not start with runs → null. */
function runs(score: string | undefined): number | null {
  const match = score?.match(/^\d+/);
  return match ? Number(match[0]) : null;
}

/**
 * The outcome for `teamId`, or null when the team did not play in the match
 * or the scores cannot be compared. In T20 cricket the higher total wins.
 */
export function matchOutcome(
  match: Match,
  teamId: string,
): MatchOutcome | null {
  const home = match.homeTeamId === teamId;
  const away = match.awayTeamId === teamId;
  if (home === away) {
    return null;
  }
  const own = runs(home ? match.homeScore : match.awayScore);
  const other = runs(home ? match.awayScore : match.homeScore);
  if (own === null || other === null) {
    return null;
  }
  return own > other ? 'W' : own < other ? 'L' : 'T';
}

function involves(match: Match, teamId: string): boolean {
  return match.homeTeamId === teamId || match.awayTeamId === teamId;
}

function byDate(a: Match, b: Match): number {
  return (
    a.date.localeCompare(b.date) ||
    (a.timeUtc ?? '').localeCompare(b.timeUtc ?? '')
  );
}

export function teamForm(
  matches: readonly Match[],
  teamId: string,
  today: IsoDay,
  limit = FORM_LENGTH,
): TeamForm {
  const recent: FormEntry[] = [];
  const played = matches
    .filter(match => involves(match, teamId) && hasScore(match))
    .sort((a, b) => byDate(b, a));
  for (const match of played) {
    const outcome = matchOutcome(match, teamId);
    if (!outcome) {
      continue;
    }
    const home = match.homeTeamId === teamId;
    recent.push({
      match,
      outcome,
      opponent: home ? match.awayTeam : match.homeTeam,
      opponentId: home ? match.awayTeamId : match.homeTeamId,
    });
    if (recent.length === limit) {
      break;
    }
  }
  const next = matches
    .filter(
      match =>
        involves(match, teamId) && !hasScore(match) && match.date >= today,
    )
    .sort(byDate)[0];
  return next ? { recent, next } : { recent };
}

export const OUTCOME_LABEL: Record<MatchOutcome, string> = {
  W: 'Won',
  L: 'Lost',
  T: 'Tied',
};

/** "3 won, 2 lost" (ties only when there are any). */
export function formSummary(recent: readonly FormEntry[]): string {
  const count = (outcome: MatchOutcome) =>
    recent.filter(entry => entry.outcome === outcome).length;
  const parts = [`${count('W')} won`, `${count('L')} lost`];
  if (count('T') > 0) {
    parts.push(`${count('T')} tied`);
  }
  return parts.join(', ');
}

/**
 * Starting text for a diary entry about a match, e.g.
 * "IPL 2026 Final: GT 156 v RCB 161 at Narendra Modi Stadium. RCB won by 5 wickets."
 * followed by a blank line to write under.
 */
export function matchDiaryDraft(
  match: Match,
  codes: { home: string; away: string },
): string {
  const stage = matchStage(match.round);
  const heading = [match.season ? `IPL ${match.season}` : 'IPL', stage]
    .filter(Boolean)
    .join(' ');
  const teams = hasScore(match)
    ? `${codes.home} ${match.homeScore ?? '-'} v ${codes.away} ${
        match.awayScore ?? '-'
      }`
    : `${codes.home} v ${codes.away}`;
  const venue = match.venue ? ` at ${match.venue}` : '';
  const result = match.result ? ` ${match.result.replace(/\.?$/, '.')}` : '';
  return `${heading}: ${teams}${venue}.${result}\n\n`;
}
