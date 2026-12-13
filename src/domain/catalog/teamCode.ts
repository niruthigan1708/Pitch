import type { CatalogItem } from '../item';

/** "Royal Challengers Bangalore" → "RCB" (first letters of up to 3 words). */
export function initialsCode(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 3)
    .map(word => word[0]?.toUpperCase() ?? '')
    .join('');
}

/** The team's "Short name" fact (e.g. "CSK"), else initials of its name. */
export function teamShortCode(
  team: Pick<CatalogItem, 'title' | 'facts'>,
): string {
  const shortFact = team.facts.find(fact => fact.label === 'Short name')?.value;
  return shortFact || initialsCode(team.title);
}
