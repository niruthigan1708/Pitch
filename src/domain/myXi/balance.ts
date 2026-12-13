import type { XiPlayer } from './myXi';

/**
 * Role-balance hints for My XI. Advice only: the XI can still be saved and
 * completed with any mix. Pure, so every rule is unit tested.
 */

export type PlayerRole = 'wicketkeeper' | 'all-rounder' | 'bowler' | 'batsman';

/** T20: 20 overs, at most 4 each, so at least 5 bowlers are needed. */
export const MIN_BOWLING_OPTIONS = 5;
/** Top and middle order: a common minimum for a balanced T20 side. */
export const MIN_BATTING_OPTIONS = 6;

/**
 * Role from the card subtitle ("Pace Bowler · India"). Undefined when the
 * data has no cricket role (e.g. "Manager" or plain "Cricketer").
 */
export function playerRole(subtitle: string): PlayerRole | undefined {
  const lower = subtitle.toLowerCase();
  if (lower.includes('wicketkeeper') || lower.includes('wicket keeper')) {
    return 'wicketkeeper';
  }
  if (lower.includes('all-rounder') || lower.includes('all rounder')) {
    return 'all-rounder';
  }
  if (lower.includes('bowler')) {
    return 'bowler';
  }
  if (lower.includes('batsman') || lower.includes('batter')) {
    return 'batsman';
  }
  return undefined;
}

export interface XiRoleCounts {
  wicketkeepers: number;
  /** Bowlers plus all-rounders. */
  bowlingOptions: number;
  /** Batsmen, wicketkeepers and all-rounders. */
  battingOptions: number;
}

export function countRoles(players: readonly XiPlayer[]): XiRoleCounts {
  const counts: XiRoleCounts = {
    wicketkeepers: 0,
    bowlingOptions: 0,
    battingOptions: 0,
  };
  for (const player of players) {
    const role = playerRole(player.subtitle);
    if (role === 'wicketkeeper') {
      counts.wicketkeepers += 1;
      counts.battingOptions += 1;
    } else if (role === 'all-rounder') {
      counts.bowlingOptions += 1;
      counts.battingOptions += 1;
    } else if (role === 'bowler') {
      counts.bowlingOptions += 1;
    } else if (role === 'batsman') {
      counts.battingOptions += 1;
    }
  }
  return counts;
}

function plural(count: number, word: string): string {
  return `${count} more ${word}${count === 1 ? '' : 's'}`;
}

/** Short, actionable hints; empty when the XI is empty or balanced. */
export function xiBalanceHints(players: readonly XiPlayer[]): string[] {
  if (players.length === 0) {
    return [];
  }
  const counts = countRoles(players);
  const hints: string[] = [];
  if (counts.wicketkeepers === 0) {
    hints.push('No wicketkeeper yet.');
  }
  const bowlingGap = MIN_BOWLING_OPTIONS - counts.bowlingOptions;
  if (bowlingGap > 0) {
    hints.push(
      `Needs ${plural(
        bowlingGap,
        'bowling option',
      )} (bowler or all-rounder) to cover 20 overs.`,
    );
  }
  const battingGap = MIN_BATTING_OPTIONS - counts.battingOptions;
  if (battingGap > 0) {
    hints.push(
      `Needs ${plural(
        battingGap,
        'batting option',
      )} (batter, keeper or all-rounder).`,
    );
  }
  return hints;
}
