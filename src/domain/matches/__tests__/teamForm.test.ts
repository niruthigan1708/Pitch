import type { Match } from '../matches';
import {
  formSummary,
  matchDiaryDraft,
  matchOutcome,
  teamForm,
} from '../teamForm';

function played(
  id: string,
  date: string,
  home: [string, string],
  away: [string, string],
  extra: Partial<Match> = {},
): Match {
  return {
    id,
    date,
    homeTeam: `Team ${home[0]}`,
    homeTeamId: home[0],
    homeScore: home[1],
    awayTeam: `Team ${away[0]}`,
    awayTeamId: away[0],
    awayScore: away[1],
    ...extra,
  };
}

function fixture(id: string, date: string, home: string, away: string): Match {
  return {
    id,
    date,
    homeTeam: `Team ${home}`,
    homeTeamId: home,
    awayTeam: `Team ${away}`,
    awayTeamId: away,
  };
}

describe('matchOutcome', () => {
  const m = played('1', '2026-04-01', ['a', '180'], ['b', '175']);

  it('compares totals from either side', () => {
    expect(matchOutcome(m, 'a')).toBe('W');
    expect(matchOutcome(m, 'b')).toBe('L');
  });

  it('reads a tie', () => {
    expect(
      matchOutcome(played('2', '2026-04-01', ['a', '160'], ['b', '160']), 'a'),
    ).toBe('T');
  });

  it('is null for another team or a missing score', () => {
    expect(matchOutcome(m, 'c')).toBeNull();
    expect(matchOutcome({ ...m, awayScore: undefined }, 'a')).toBeNull();
  });
});

describe('teamForm', () => {
  const matches = [
    played('1', '2026-04-01', ['a', '180'], ['b', '175']),
    played('2', '2026-04-03', ['c', '200'], ['a', '150']),
    played('3', '2026-04-05', ['a', '160'], ['d', '161']),
    played('4', '2026-04-07', ['b', '140'], ['c', '141']),
    fixture('5', '2026-04-20', 'a', 'c'),
    fixture('6', '2026-04-12', 'd', 'a'),
    fixture('7', '2026-04-02', 'a', 'b'), // unplayed and in the past
  ];

  it('lists the team’s results, most recent first', () => {
    const form = teamForm(matches, 'a', '2026-04-10');
    expect(form.recent.map(e => [e.match.id, e.outcome, e.opponent])).toEqual([
      ['3', 'L', 'Team d'],
      ['2', 'L', 'Team c'],
      ['1', 'W', 'Team b'],
    ]);
    expect(form.recent[0].opponentId).toBe('d');
  });

  it('finds the soonest unplayed match from today on', () => {
    expect(teamForm(matches, 'a', '2026-04-10').next?.id).toBe('6');
    expect(teamForm(matches, 'a', '2026-04-15').next?.id).toBe('5');
    expect(teamForm(matches, 'a', '2026-05-01').next).toBeUndefined();
  });

  it('keeps at most `limit` results', () => {
    expect(teamForm(matches, 'a', '2026-04-10', 2).recent).toHaveLength(2);
  });

  it('is empty for a team with no matches', () => {
    expect(teamForm(matches, 'z', '2026-04-10')).toEqual({ recent: [] });
  });
});

describe('formSummary', () => {
  it('counts wins and losses, and ties only when there are any', () => {
    const form = teamForm(
      [
        played('1', '2026-04-01', ['a', '180'], ['b', '175']),
        played('2', '2026-04-02', ['a', '150'], ['b', '175']),
      ],
      'a',
      '2026-04-10',
    );
    expect(formSummary(form.recent)).toBe('1 won, 1 lost');
    const tie = teamForm(
      [played('3', '2026-04-03', ['a', '150'], ['b', '150'])],
      'a',
      '2026-04-10',
    );
    expect(formSummary(tie.recent)).toBe('0 won, 0 lost, 1 tied');
  });
});

describe('matchDiaryDraft', () => {
  it('describes a played match with its stage, venue and result', () => {
    const final = played('1', '2026-05-31', ['gt', '156'], ['rcb', '161'], {
      season: '2026',
      round: '200',
      venue: 'Narendra Modi Stadium',
      result: 'RCB won by 5 wickets.',
    });
    expect(matchDiaryDraft(final, { home: 'GT', away: 'RCB' })).toBe(
      'IPL 2026 Final: GT 156 v RCB 161 at Narendra Modi Stadium. RCB won by 5 wickets.\n\n',
    );
  });

  it('adds a full stop to the result and copes with missing fields', () => {
    const m = played('2', '2026-04-01', ['a', '1'], ['b', '2'], {
      result: 'B won',
    });
    expect(matchDiaryDraft(m, { home: 'A', away: 'B' })).toBe(
      'IPL: A 1 v B 2. B won.\n\n',
    );
    expect(
      matchDiaryDraft(fixture('3', '2026-04-01', 'a', 'b'), {
        home: 'A',
        away: 'B',
      }),
    ).toBe('IPL: A v B.\n\n');
  });
});
