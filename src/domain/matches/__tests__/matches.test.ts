import {
  hasScore,
  matchStage,
  statusLabel,
  withDetails,
  mapEvent,
  mapEvents,
  mergeMatches,
  seasonToShow,
  splitMatches,
  type Match,
} from '../matches';

const finalEvent = {
  idEvent: '2478597',
  dateEvent: '2026-05-31',
  strTime: '14:00:00',
  strHomeTeam: 'Gujarat Titans',
  strAwayTeam: 'Royal Challengers Bangalore',
  idHomeTeam: '145834',
  idAwayTeam: 135796,
  intHomeScore: '156',
  intAwayScore: '161',
  strResult: 'RCB won by 5 wickets.',
  strVenue: 'Narendra Modi Stadium',
  strSeason: '2026',
};

function match(id: string, date: string, extra: Partial<Match> = {}): Match {
  return { id, date, homeTeam: 'A', awayTeam: 'B', ...extra };
}

describe('mapEvent', () => {
  it('maps a full event', () => {
    expect(mapEvent(finalEvent)).toEqual({
      id: '2478597',
      date: '2026-05-31',
      timeUtc: '14:00',
      homeTeam: 'Gujarat Titans',
      awayTeam: 'Royal Challengers Bangalore',
      homeTeamId: '145834',
      awayTeamId: '135796',
      homeScore: '156',
      awayScore: '161',
      result: 'RCB won by 5 wickets.',
      venue: 'Narendra Modi Stadium',
      season: '2026',
    });
  });

  it('leaves out empty, "null" and midnight placeholder fields', () => {
    const mapped = mapEvent({
      ...finalEvent,
      strTime: '00:00:00',
      intHomeScore: null,
      intAwayScore: '',
      strResult: 'null',
    });
    expect(mapped).not.toHaveProperty('timeUtc');
    expect(mapped).not.toHaveProperty('homeScore');
    expect(mapped).not.toHaveProperty('awayScore');
    expect(mapped).not.toHaveProperty('result');
  });

  it('rejects events without an ID, a valid date or both teams', () => {
    expect(mapEvent(null)).toBeNull();
    expect(mapEvent({ ...finalEvent, idEvent: '' })).toBeNull();
    expect(mapEvent({ ...finalEvent, dateEvent: '31/05/2026' })).toBeNull();
    expect(mapEvent({ ...finalEvent, strAwayTeam: undefined })).toBeNull();
  });

  it('maps lists and ignores non-arrays and bad entries', () => {
    expect(mapEvents([finalEvent, { idEvent: 'x' }])).toHaveLength(1);
    expect(mapEvents(null)).toEqual([]);
    expect(mapEvents('events')).toEqual([]);
  });
});

describe('mergeMatches', () => {
  it('keeps each match once, the later source winning', () => {
    const merged = mergeMatches(
      [match('1', '2026-03-28'), match('2', '2026-03-29')],
      [match('2', '2026-03-29', { homeScore: '200' })],
    );
    expect(merged.map(m => m.id)).toEqual(['1', '2']);
    expect(merged[1].homeScore).toBe('200');
  });
});

describe('splitMatches', () => {
  const today = '2026-04-10';
  const list = [
    match('played-old', '2026-03-28', { homeScore: '180', awayScore: '170' }),
    match('played-new', '2026-04-09', { homeScore: '150', awayScore: '151' }),
    match('next-late', '2026-04-12', { timeUtc: '14:00' }),
    match('next-early', '2026-04-12', { timeUtc: '10:00' }),
    match('today', '2026-04-10'),
    match('abandoned', '2026-04-01'),
  ];

  it('puts upcoming soonest first and results newest first', () => {
    const { upcoming, results } = splitMatches(list, today);
    expect(upcoming.map(m => m.id)).toEqual([
      'today',
      'next-early',
      'next-late',
    ]);
    expect(results.map(m => m.id)).toEqual(['played-new', 'played-old']);
  });

  it('drops past matches without a score', () => {
    const { upcoming, results } = splitMatches(list, today);
    expect([...upcoming, ...results].map(m => m.id)).not.toContain('abandoned');
  });

  it('treats one side scored as a result', () => {
    expect(hasScore(match('x', '2026-01-01', { homeScore: '10' }))).toBe(true);
    expect(hasScore(match('x', '2026-01-01'))).toBe(false);
  });
});

describe('seasonToShow', () => {
  it('uses the newest season among the latest results', () => {
    expect(
      seasonToShow(
        [
          match('a', '2025-05-01', { season: '2025' }),
          match('b', '2026-05-31', { season: '2026' }),
        ],
        '2026-12-13',
      ),
    ).toBe('2026');
  });

  it('falls back to this year', () => {
    expect(seasonToShow([], '2026-12-13')).toBe('2026');
  });
});

describe('match details', () => {
  it('maps the extra single-match fields', () => {
    expect(
      mapEvent({
        ...finalEvent,
        idVenue: '21085',
        strCity: 'Ahmedabad',
        strDescriptionEN: 'Night Match',
        intRound: '200',
        strStatus: 'FT',
        strThumb: 'https://r2.thesportsdb.com/thumb.jpg',
      }),
    ).toMatchObject({
      venueId: '21085',
      city: 'Ahmedabad',
      description: 'Night Match',
      round: '200',
      status: 'FT',
      thumbUrl: 'https://r2.thesportsdb.com/thumb.jpg',
    });
  });

  it('ignores non-https artwork', () => {
    expect(
      mapEvent({ ...finalEvent, strThumb: 'http://x/thumb.jpg' }),
    ).not.toHaveProperty('thumbUrl');
  });

  it('names stages', () => {
    expect(matchStage('1')).toBe('Match 1');
    expect(matchStage('74')).toBe('Match 74');
    expect(matchStage('200')).toBe('Final');
    expect(matchStage('150')).toBe('Semi-final');
    expect(matchStage('125')).toBe('Quarter-final');
    expect(matchStage('170')).toBe('Playoff');
    expect(matchStage('500')).toBeUndefined();
    expect(matchStage('0')).toBeUndefined();
    expect(matchStage('abc')).toBeUndefined();
    expect(matchStage(undefined)).toBeUndefined();
  });

  it('adds lookup fields to the list match, only for the same ID', () => {
    const base = match('1', '2026-05-31', { homeScore: '156' });
    const detail = match('1', '2026-05-31', { homeScore: '156', city: 'X' });
    expect(withDetails(base, detail)).toMatchObject({ city: 'X' });
    expect(withDetails(base, { ...detail, id: '2' })).toBe(base);
    expect(withDetails(base, null)).toBe(base);
  });

  it('labels statuses', () => {
    expect(statusLabel('FT')).toBe('Finished');
    expect(statusLabel('NS')).toBe('Not started');
    expect(statusLabel('Postponed')).toBe('Postponed');
    expect(statusLabel(undefined)).toBeUndefined();
  });
});
