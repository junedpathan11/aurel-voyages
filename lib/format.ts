/**
 * Display helpers for derived counts. Counts shown to visitors always come
 * from database relations (see lib/data.ts); these helpers only format them.
 */

const numberWords = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
] as const;

/** "Four" for 0–10, the numeral itself above that. */
export function countWord(count: number): string {
  return count >= 0 && count <= 10 ? (numberWords[count] ?? String(count)) : String(count);
}

export function countPhrase(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
