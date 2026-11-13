/**
 * @file seriesPivot.ts
 * @description Long-to-wide data reshaping and series capping for Cartesian charts.
 *
 * @module components/charts/seriesPivot
 */

import { toNumber, devWarn } from './axisChartConstants';
import { OTHERS_KEY } from './utils';

const MIN_MAX_SERIES = 2;

export interface PivotedData {
  data: Record<string, unknown>[];
  names: string[];
}

/** Calculate absolute weight sum for each series name across all rows */
export function seriesWeights(
  rows: Record<string, unknown>[],
  names: string[],
): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const name of names) weights[name] = 0;
  for (const row of rows) {
    for (const name of names) {
      weights[name] += Math.abs(toNumber(row[name]) ?? 0);
    }
  }
  return weights;
}

/** Long rows to wide: one row per x value, one column per split value */
export function pivot(
  rows: Record<string, unknown>[],
  x: string,
  y: string,
  splitBy: string,
  carry: string[] = [],
): PivotedData {
  const names: string[] = [];
  const byCategory = new Map<string, Record<string, unknown>>();
  const carriedFirst = new Map<string, Record<string, unknown>>();
  const varied = new Set<string>();

  for (const row of rows) {
    const key = String(row[x]);
    let wide = byCategory.get(key);
    if (!wide) {
      wide = { [x]: row[x] };
      const first: Record<string, unknown> = {};
      for (const column of carry) {
        wide[column] = row[column];
        first[column] = row[column];
      }
      byCategory.set(key, wide);
      carriedFirst.set(key, first);
    } else {
      const first = carriedFirst.get(key) ?? {};
      for (const column of carry) {
        if (String(first[column]) !== String(row[column])) varied.add(column);
      }
    }
    const name = String(row[splitBy]);
    if (!names.includes(name)) names.push(name);
    wide[name] = row[y];
  }

  if (varied.size) {
    const named = [...varied].map((col) => `"${col}"`).join(', ');
    devWarn(
      `${named} is carried across splitBy="${splitBy}" once per "${x}". The rows at one "${x}" disagree.`,
    );
  }

  const data = [...byCategory.values()];
  for (const wide of data) {
    for (const name of names) {
      if (!(name in wide)) wide[name] = null;
    }
  }

  return { data, names };
}

/** Series past maxSeries are summed into one "Others" series */
export function capSeries(pivoted: PivotedData, maxSeries?: number): PivotedData {
  const { data, names } = pivoted;
  if (!maxSeries) return pivoted;

  const max = Math.max(MIN_MAX_SERIES, maxSeries);
  if (names.length <= max) return pivoted;

  const weights = seriesWeights(data, names);
  const ranked = [...names].sort((a, b) => weights[b] - weights[a]);
  const kept = new Set(ranked.slice(0, max - 1));

  const collapsed = names.filter((name) => !kept.has(name));
  for (const row of data) {
    let total: number | null = null;
    for (const name of collapsed) {
      const value = toNumber(row[name]);
      if (value !== null) total = (total ?? 0) + value;
      delete row[name];
    }
    row[OTHERS_KEY] = total;
  }

  return {
    data,
    names: [...names.filter((name) => kept.has(name)), OTHERS_KEY],
  };
}
