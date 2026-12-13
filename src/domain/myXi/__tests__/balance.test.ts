import { countRoles, playerRole, xiBalanceHints } from '../balance';
import type { XiPlayer } from '../myXi';

let nextId = 0;
function player(role: string): XiPlayer {
  nextId += 1;
  return {
    id: String(nextId),
    title: `Player ${nextId}`,
    subtitle: `${role} · India`,
    nationality: 'India',
  };
}

function many(role: string, count: number): XiPlayer[] {
  return Array.from({ length: count }, () => player(role));
}

describe('playerRole', () => {
  it.each([
    ['Wicket Keeper · India', 'wicketkeeper'],
    ['Wicketkeeper · India', 'wicketkeeper'],
    ['All-Rounder · Australia', 'all-rounder'],
    ['Pace Bowler · England', 'bowler'],
    ['Bowler · Afghanistan', 'bowler'],
    ['Batsman · India', 'batsman'],
    ['Batter · India', 'batsman'],
    ['Manager · India', undefined],
    ['', undefined],
  ])('%s → %s', (subtitle, role) => {
    expect(playerRole(subtitle)).toBe(role);
  });
});

describe('countRoles', () => {
  it('counts all-rounders as both batting and bowling options', () => {
    const counts = countRoles([
      player('Wicket Keeper'),
      player('All-Rounder'),
      player('Bowler'),
      player('Batsman'),
      player('Manager'),
    ]);
    expect(counts).toEqual({
      wicketkeepers: 1,
      bowlingOptions: 2,
      battingOptions: 3,
    });
  });
});

describe('xiBalanceHints', () => {
  it('says nothing for an empty XI', () => {
    expect(xiBalanceHints([])).toEqual([]);
  });

  it('says nothing for a balanced XI', () => {
    const xi = [
      player('Wicket Keeper'),
      ...many('Batsman', 4),
      ...many('All-Rounder', 2),
      ...many('Bowler', 4),
    ];
    expect(xiBalanceHints(xi)).toEqual([]);
  });

  it('flags a missing wicketkeeper and counts the gaps', () => {
    const hints = xiBalanceHints(many('Batsman', 3));
    expect(hints).toEqual([
      'No wicketkeeper yet.',
      'Needs 5 more bowling options (bowler or all-rounder) to cover 20 overs.',
      'Needs 3 more batting options (batter, keeper or all-rounder).',
    ]);
  });

  it('uses the singular for a gap of one', () => {
    const xi = [
      player('Wicket Keeper'),
      ...many('Batsman', 5),
      ...many('Bowler', 4),
    ];
    expect(xiBalanceHints(xi)).toEqual([
      'Needs 1 more bowling option (bowler or all-rounder) to cover 20 overs.',
    ]);
  });

  it('flags a bowling-heavy XI as short on batting', () => {
    const xi = [player('Wicket Keeper'), ...many('Bowler', 10)];
    expect(xiBalanceHints(xi)).toEqual([
      'Needs 5 more batting options (batter, keeper or all-rounder).',
    ]);
  });
});
