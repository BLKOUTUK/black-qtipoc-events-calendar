import { Gathering } from '../types/surface';

/**
 * "If you liked this" picks for an event page (12 Dec 2026). No AI and no new table: scores the
 * other live gatherings against the one shown. Same organiser +3, each shared tag +1, same borough +1.
 * - Organiser names are compared loosely ("Black Meat Market" = "Black Meat Market UK").
 * - The same organiser on the same date is treated as the same event listed twice, never a pick.
 * - 18+ gatherings are only suggested from an 18+ page.
 */

const ADULTS_ONLY_TAGS = ['18+', 'adults only', 'adult', '18 plus', 'over 18', 'kink', 'fetish', 'play party', 'nsfw'];

function norm(s: string | null | undefined): string {
  return (s || '').trim().toLowerCase();
}

export function organiserKey(name: string | null | undefined): string {
  return norm(name)
    .replace(/[^a-z0-9+ ]+/g, ' ')
    .replace(/\b(uk|cic|ltd|limited|inc)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tagSet(g: Gathering): Set<string> {
  return new Set((g.tags || []).map(norm).filter((t) => t && !t.startsWith('confidence:')));
}

function adultsOnly(g: Gathering): boolean {
  return (g.tags || []).some((t) => ADULTS_ONLY_TAGS.includes(norm(t)));
}

export function scoreMatch(base: Gathering, other: Gathering): number {
  let score = 0;
  const org = organiserKey(base.organizer);
  if (org && org === organiserKey(other.organizer)) score += 3;
  const baseTags = tagSet(base);
  tagSet(other).forEach((t) => {
    if (baseTags.has(t)) score += 1;
  });
  if (norm(base.borough) && norm(base.borough) === norm(other.borough)) score += 1;
  return score;
}

export function pickMoreLikeThis(base: Gathering, all: Gathering[], limit = 3): Gathering[] {
  const baseOrg = organiserKey(base.organizer);
  const baseAdult = adultsOnly(base);
  const seen = new Set<string>();
  return all
    .filter((g) => g.id !== base.id)
    .filter((g) => !(g.date === base.date && organiserKey(g.organizer) === baseOrg))
    .filter((g) => baseAdult || !adultsOnly(g))
    .map((g) => ({ g, score: scoreMatch(base, g) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.g.date.localeCompare(b.g.date))
    .filter(({ g }) => {
      // Two listings of one event: keep the first.
      const key = `${g.date}|${organiserKey(g.organizer)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit)
    .map((x) => x.g);
}
