import { DEFAULT_BASE_RATING } from '../baseRatings';
import {
  cleanUrl,
  groundStubFromTeam,
  mapGroundFromTeam,
  mapList,
  mapPlayer,
  mapTeam,
  mapVenue,
} from '../mappers';
import type { RawPlayer, RawTeam } from '../sportsDbTypes';

// Shapes copied from real TheSportsDB responses (trimmed).
const rawTeam: RawTeam = {
  idTeam: '135794',
  strTeam: 'Kolkata Knight Riders',
  strTeamShort: 'KKR',
  intFormedYear: '2008',
  strLeague: 'Indian Premier League',
  idVenue: '25883',
  strStadium: 'Eden Gardens',
  strLocation: 'Kolkata',
  strCountry: 'India',
  strBadge:
    'https://r2.thesportsdb.com/images/media/team/badge/ows99r1487678296.png',
  strDescriptionEN: '  The Kolkata Knight Riders\n\nare a franchise.  ',
};

const rawPlayer: RawPlayer = {
  idPlayer: '34170942',
  idTeam: '135796',
  strPlayer: 'Virat Kohli',
  strTeam: 'Royal Challengers Bangalore',
  strNationality: 'India',
  strPosition: 'Batsman',
  dateBorn: '1988-11-05',
  strBirthLocation: 'Delhi, India',
  strHeight: '',
  strSide: 'Right',
  strThumb:
    'https://r2.thesportsdb.com/images/media/player/thumb/tvnmqc1700659399.jpg',
};

describe('mapTeam', () => {
  it('maps a full team record', () => {
    const team = mapTeam(rawTeam);
    expect(team).toMatchObject({
      id: '135794',
      kind: 'team',
      title: 'Kolkata Knight Riders',
      subtitle: 'KKR · Eden Gardens',
      description: 'The Kolkata Knight Riders are a franchise.',
      imageUrl: rawTeam.strBadge,
      venueId: '25883',
      baseRating: 4.0,
    });
    expect(team?.facts).toContainEqual({ label: 'Founded', value: '2008' });
  });

  it('drops records without an ID or name', () => {
    expect(mapTeam({ ...rawTeam, idTeam: null })).toBeNull();
    expect(mapTeam({ ...rawTeam, idTeam: '0' })).toBeNull();
    expect(mapTeam({ ...rawTeam, strTeam: '   ' })).toBeNull();
    expect(mapTeam(null)).toBeNull();
  });

  it('tolerates missing optional fields and wrong types', () => {
    const team = mapTeam({
      idTeam: 99,
      strTeam: 'Test XI',
      intFormedYear: 'unknown',
      strBadge: 'not a url',
      idVenue: '0',
    });
    expect(team).toMatchObject({
      id: '99',
      title: 'Test XI',
      subtitle: '',
      description: '',
      imageUrl: undefined,
      venueId: undefined,
      baseRating: DEFAULT_BASE_RATING,
    });
    expect(team?.facts).toEqual([]);
  });
});

describe('mapPlayer', () => {
  it('maps a player, formats the birth date and skips empty facts', () => {
    const player = mapPlayer(rawPlayer, '135796');
    expect(player).toMatchObject({
      id: '34170942',
      kind: 'player',
      title: 'Virat Kohli',
      subtitle: 'Batsman · India',
      teamId: '135796',
    });
    expect(player?.facts).toContainEqual({
      label: 'Born',
      value: '5 Nov 1988',
    });
    expect(player?.facts.find(f => f.label === 'Height')).toBeUndefined();
  });

  it('keeps the squad team, not the player’s own club, as teamId', () => {
    const player = mapPlayer({ ...rawPlayer, idTeam: '135761' }, '135793');
    expect(player?.teamId).toBe('135793');
  });

  it('falls back to the cutout image and a generic role', () => {
    const player = mapPlayer({
      idPlayer: '1',
      strPlayer: 'Unknown Player',
      strThumb: null,
      strCutout: 'http://r2.thesportsdb.com/cutout.png',
    });
    expect(player?.imageUrl).toBe('https://r2.thesportsdb.com/cutout.png');
    expect(player?.subtitle).toBe('Cricketer');
  });

  it('excludes coaching staff listed in squads', () => {
    expect(mapPlayer({ ...rawPlayer, strPosition: 'Manager' })).toBeNull();
    expect(mapPlayer({ ...rawPlayer, strPosition: 'Head Coach' })).toBeNull();
  });
});

describe('mapVenue and ground stubs', () => {
  it('maps a venue with a formatted capacity', () => {
    const ground = mapVenue({
      idVenue: '25883',
      strVenue: 'Eden Gardens',
      strLocation: 'Kolkata, West Bengal India',
      strCountry: 'India',
      intCapacity: '68000',
      strThumb: 'https://r2.thesportsdb.com/images/media/venue/thumb/x.jpg',
    });
    expect(ground).toMatchObject({
      id: '25883',
      kind: 'ground',
      subtitle: 'Kolkata, West Bengal India · 68,000 seats',
    });
    expect(ground?.facts).toContainEqual({
      label: 'Capacity',
      value: '68,000',
    });
  });

  it('builds a ground from a team record when the venue lookup is unavailable', () => {
    const stub = mapGroundFromTeam(rawTeam);
    expect(stub).toMatchObject({
      id: '25883',
      title: 'Eden Gardens',
      subtitle: 'Kolkata',
      imageUrl: undefined,
    });
    const team = mapTeam(rawTeam);
    expect(team && groundStubFromTeam(team)).toMatchObject({
      id: '25883',
      title: 'Eden Gardens',
    });
  });
});

describe('mapList', () => {
  it('handles null, non-array and junk entries, and removes duplicates', () => {
    expect(mapList(null, mapTeam)).toEqual([]);
    expect(mapList({ teams: [] }, mapTeam)).toEqual([]);
    const items = mapList<RawTeam>(
      [rawTeam, null, 'oops', { strTeam: 'No id' }, rawTeam],
      mapTeam,
    );
    expect(items.map(item => item.id)).toEqual(['135794']);
  });
});

describe('cleanUrl', () => {
  it('accepts http(s) URLs only and upgrades http to https', () => {
    expect(cleanUrl('https://a.b/c.png')).toBe('https://a.b/c.png');
    expect(cleanUrl('http://a.b/c.png')).toBe('https://a.b/c.png');
    expect(cleanUrl(['javascript', 'alert(1)'].join(':'))).toBeUndefined();
    expect(cleanUrl('')).toBeUndefined();
    expect(cleanUrl(42)).toBeUndefined();
  });
});
