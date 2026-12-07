/**
 * Raw TheSportsDB v1 response shapes. The data is community-edited, so every
 * field is treated as possibly missing, null, empty or the wrong type.
 * Only mappers.ts reads these types.
 */
type Maybe<T> = T | null | undefined;

export interface RawTeam {
  idTeam?: Maybe<string | number>;
  strTeam?: Maybe<string>;
  strTeamShort?: Maybe<string>;
  intFormedYear?: Maybe<string | number>;
  strLeague?: Maybe<string>;
  idVenue?: Maybe<string | number>;
  strStadium?: Maybe<string>;
  strLocation?: Maybe<string>;
  strCountry?: Maybe<string>;
  strBadge?: Maybe<string>;
  strLogo?: Maybe<string>;
  strBanner?: Maybe<string>;
  strFanart1?: Maybe<string>;
  strDescriptionEN?: Maybe<string>;
}

export interface RawPlayer {
  idPlayer?: Maybe<string | number>;
  idTeam?: Maybe<string | number>;
  /** Only present in bundled seed data: the IPL squad the player came from. */
  squadTeamId?: Maybe<string | number>;
  strPlayer?: Maybe<string>;
  strTeam?: Maybe<string>;
  strNationality?: Maybe<string>;
  strPosition?: Maybe<string>;
  dateBorn?: Maybe<string>;
  strBirthLocation?: Maybe<string>;
  strHeight?: Maybe<string>;
  strSide?: Maybe<string>;
  strThumb?: Maybe<string>;
  strCutout?: Maybe<string>;
  strDescriptionEN?: Maybe<string>;
}

export interface RawVenue {
  idVenue?: Maybe<string | number>;
  strVenue?: Maybe<string>;
  strLocation?: Maybe<string>;
  strCountry?: Maybe<string>;
  intCapacity?: Maybe<string | number>;
  intFormedYear?: Maybe<string | number>;
  strThumb?: Maybe<string>;
  strFanart1?: Maybe<string>;
  strDescriptionEN?: Maybe<string>;
}

export interface TeamsResponse {
  teams?: Maybe<RawTeam[]>;
}
export interface PlayersResponse {
  player?: Maybe<RawPlayer[]>;
}
export interface PlayerLookupResponse {
  players?: Maybe<RawPlayer[]>;
}
export interface VenuesResponse {
  venues?: Maybe<RawVenue[]>;
}
