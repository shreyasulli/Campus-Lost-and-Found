import type { Item } from "./supabase";
const words = (s: string) => new Set(s.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
const overlap = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let n = 0; a.forEach((w) => b.has(w) && n++);
  return n / Math.min(a.size, b.size);
};
/** Score 0-100: name 35, category 20, description 20, location 15, date 10. */
export function matchScore(a: Item, b: Item) {
  const days = Math.abs(new Date(a.event_date).getTime() - new Date(b.event_date).getTime()) / 864e5;
  return Math.round(
    35 * overlap(words(a.title), words(b.title)) + (a.category === b.category ? 20 : 0) +
    20 * overlap(words(a.description ?? ""), words(b.description ?? "")) +
    15 * overlap(words(a.location), words(b.location)) + 10 * Math.max(0, 1 - days / 14));
}
export const rankMatches = (item: Item, pool: Item[]) =>
  pool.filter((p) => p.type !== item.type && p.status !== "returned")
    .map((p) => ({ item: p, score: matchScore(item, p) })).filter((m) => m.score >= 30)
    .sort((x, y) => y.score - x.score).slice(0, 5);
