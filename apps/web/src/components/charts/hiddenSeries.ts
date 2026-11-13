/**
 * @file hiddenSeries.ts
 * @description Pure functions managing interactive series visibility state.
 *
 * @module components/charts/hiddenSeries
 */

export function toggleHiddenSeries(
  hidden: string[],
  name: string,
  drawn: string[],
): string[] {
  if (hidden.includes(name)) return hidden.filter((n) => n !== name);
  if (drawn.length === 1 && drawn[0] === name) return hidden;
  return [...hidden, name];
}

export function pruneHiddenSeries(hidden: string[], names: string[]): string[] {
  const kept = hidden.filter((name) => names.includes(name));
  return kept.length === hidden.length ? hidden : kept;
}
