import type { CatalogItem, ItemFact } from '../item';
import { getBaseRating } from './baseRatings';
import { formatIsoDate, formatThousands, joinParts } from './formatters';
import type { RawPlayer, RawTeam, RawVenue } from './sportsDbTypes';

/**
 * Pure mappers from raw TheSportsDB records to the app's CatalogItem.
 * TheSportsDB is community-edited, so every field is validated: a record
 * without an ID or name is dropped (null) rather than crashing the UI.
 */

// Field sanitisers ----------------------------------------------------------

export function cleanText(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return undefined;
  }
  const text = String(value).replace(/\s+/g, ' ').trim();
  return text.length > 0 ? text : undefined;
}

/** Keeps only http(s) URLs; TheSportsDB images are served over https. */
export function cleanUrl(value: unknown): string | undefined {
  const text = cleanText(value);
  if (!text) {
    return undefined;
  }
  return /^https?:\/\/\S+$/i.test(text)
    ? text.replace(/^http:/i, 'https:')
    : undefined;
}

/** Positive integer from a number or numeric string, otherwise undefined. */
export function cleanPositiveInt(value: unknown): number | undefined {
  const text = cleanText(value);
  if (!text || !/^\d+$/.test(text)) {
    return undefined;
  }
  const number = Number(text);
  return number > 0 ? number : undefined;
}

/** IDs must be non-zero digit strings ("0" means "unknown" in TheSportsDB). */
export function cleanId(value: unknown): string | undefined {
  const text = cleanText(value);
  return text && /^\d+$/.test(text) && Number(text) > 0 ? text : undefined;
}

function facts(entries: readonly [string, string | undefined][]): ItemFact[] {
  return entries
    .filter((entry): entry is [string, string] => !!entry[1])
    .map(([label, value]) => ({ label, value }));
}

// Players -----------------------------------------------------------------

const NON_PLAYER_ROLE = /\b(manager|coach|director|mentor|physio|analyst)\b/i;

/** True for squad entries that are staff (e.g. "Manager"), not players. */
export function isStaffRole(position: string | undefined): boolean {
  return !!position && NON_PLAYER_ROLE.test(position);
}

/**
 * @param squadTeamId the IPL team whose squad the player was loaded from.
 * A player's own `strTeam`/`idTeam` can point at another club.
 */
export function mapPlayer(
  raw: RawPlayer | null | undefined,
  squadTeamId?: string,
): CatalogItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const id = cleanId(raw.idPlayer);
  const name = cleanText(raw.strPlayer);
  const position = cleanText(raw.strPosition);
  if (!id || !name || isStaffRole(position)) {
    return null;
  }
  const nationality = cleanText(raw.strNationality);
  const team = cleanText(raw.strTeam);
  return {
    id,
    kind: 'player',
    title: name,
    subtitle: joinParts([position ?? 'Cricketer', nationality]),
    description: cleanText(raw.strDescriptionEN) ?? '',
    imageUrl: cleanUrl(raw.strThumb) ?? cleanUrl(raw.strCutout),
    facts: facts([
      ['Role', position],
      ['Team', team],
      ['Nationality', nationality],
      ['Born', formatIsoDate(cleanText(raw.dateBorn))],
      ['Birthplace', cleanText(raw.strBirthLocation)],
      ['Height', cleanText(raw.strHeight)],
      ['Batting side', cleanText(raw.strSide)],
    ]),
    baseRating: getBaseRating('player', id),
    teamId: squadTeamId ?? cleanId(raw.squadTeamId) ?? cleanId(raw.idTeam),
  };
}

// Teams -------------------------------------------------------------------

export function mapTeam(raw: RawTeam | null | undefined): CatalogItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const id = cleanId(raw.idTeam);
  const name = cleanText(raw.strTeam);
  if (!id || !name) {
    return null;
  }
  const league = cleanText(raw.strLeague);
  const stadium = cleanText(raw.strStadium);
  const formed = cleanPositiveInt(raw.intFormedYear);
  return {
    id,
    kind: 'team',
    title: name,
    subtitle: joinParts([cleanText(raw.strTeamShort), stadium ?? league]),
    description: cleanText(raw.strDescriptionEN) ?? '',
    imageUrl: cleanUrl(raw.strBadge) ?? cleanUrl(raw.strLogo),
    bannerUrl: cleanUrl(raw.strBanner) ?? cleanUrl(raw.strFanart1),
    facts: facts([
      ['Short name', cleanText(raw.strTeamShort)],
      ['League', league],
      ['Founded', formed ? String(formed) : undefined],
      ['Home ground', stadium],
      ['City', cleanText(raw.strLocation)],
      ['Country', cleanText(raw.strCountry)],
    ]),
    baseRating: getBaseRating('team', id),
    venueId: cleanId(raw.idVenue),
  };
}

// Grounds -----------------------------------------------------------------

export function mapVenue(raw: RawVenue | null | undefined): CatalogItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const id = cleanId(raw.idVenue);
  const name = cleanText(raw.strVenue);
  if (!id || !name) {
    return null;
  }
  const location = cleanText(raw.strLocation);
  const country = cleanText(raw.strCountry);
  const capacity = cleanPositiveInt(raw.intCapacity);
  const opened = cleanPositiveInt(raw.intFormedYear);
  const capacityText = capacity ? formatThousands(capacity) : undefined;
  return {
    id,
    kind: 'ground',
    title: name,
    subtitle: joinParts([
      location ?? country,
      capacityText ? `${capacityText} seats` : undefined,
    ]),
    description: cleanText(raw.strDescriptionEN) ?? '',
    imageUrl: cleanUrl(raw.strThumb) ?? cleanUrl(raw.strFanart1),
    facts: facts([
      ['City', location],
      ['Country', country],
      ['Capacity', capacityText],
      ['Opened', opened ? String(opened) : undefined],
    ]),
    baseRating: getBaseRating('ground', id),
  };
}

/**
 * A minimal ground built from a team record (venue ID, stadium name, city).
 * Used when the venue lookup is unavailable, so the ground still appears.
 */
export function mapGroundFromTeam(
  raw: RawTeam | null | undefined,
): CatalogItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  return mapVenue({
    idVenue: raw.idVenue,
    strVenue: raw.strStadium,
    strLocation: raw.strLocation,
    strCountry: raw.strCountry,
  });
}

/** Same as mapGroundFromTeam, but from an already-mapped team item. */
export function groundStubFromTeam(team: CatalogItem): CatalogItem | null {
  const stadium = team.facts.find(fact => fact.label === 'Home ground');
  const city = team.facts.find(fact => fact.label === 'City');
  const country = team.facts.find(fact => fact.label === 'Country');
  return mapVenue({
    idVenue: team.venueId,
    strVenue: stadium?.value,
    strLocation: city?.value,
    strCountry: country?.value,
  });
}

// Lists -------------------------------------------------------------------

/**
 * Maps a raw list that may be null, not an array, or contain junk entries.
 * Invalid records are dropped and duplicate IDs are removed.
 */
export function mapList<Raw>(
  raw: unknown,
  mapper: (item: Raw) => CatalogItem | null,
): CatalogItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const items: CatalogItem[] = [];
  for (const entry of raw as Raw[]) {
    const item = mapper(entry);
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      items.push(item);
    }
  }
  return items;
}
