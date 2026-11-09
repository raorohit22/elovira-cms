/**
 * @file data-table-filters-sort.test.ts
 * @description Unit tests for custom data grid filtering and multi-column sorting engines.
 */

import { describe, it, expect } from 'vitest';

import {
  evaluateTextFilter,
  evaluateNumberFilter,
  evaluateDateFilter,
  rowPassesFilterRule,
  extractDistinctEntries,
  isBlankValue,
} from '../grid-filters';

import {
  toggleColumnSort,
  getColumnSortPriority,
  compareCellValues,
  sortDataRecords,
} from '../grid-sorting';

describe('Column Filtering Engine', () => {
  it('evaluates text filter operators correctly', () => {
    expect(evaluateTextFilter('Cardiology', 'contains', 'cardio')).toBe(true);
    expect(evaluateTextFilter('Cardiology', 'notContains', 'neuro')).toBe(true);
    expect(evaluateTextFilter('Cardiology', 'startsWith', 'card')).toBe(true);
    expect(evaluateTextFilter('Cardiology', 'endsWith', 'logy')).toBe(true);
    expect(evaluateTextFilter('Cardiology', 'equals', 'Cardiology')).toBe(true);
    expect(evaluateTextFilter('Cardiology', 'notEquals', 'Neurology')).toBe(true);
    expect(evaluateTextFilter('', 'blank', '')).toBe(true);
    expect(evaluateTextFilter(null, 'blank', '')).toBe(true);
    expect(evaluateTextFilter('Valid', 'notBlank', '')).toBe(true);
  });

  it('evaluates numeric filter operators correctly', () => {
    expect(evaluateNumberFilter(50, '=', 50)).toBe(true);
    expect(evaluateNumberFilter(50, '!=', 40)).toBe(true);
    expect(evaluateNumberFilter(50, '>', 40)).toBe(true);
    expect(evaluateNumberFilter(50, '<', 60)).toBe(true);
    expect(evaluateNumberFilter(50, '>=', 50)).toBe(true);
    expect(evaluateNumberFilter(50, '<=', 50)).toBe(true);
    expect(evaluateNumberFilter(50, 'between', 40, 60)).toBe(true);
    expect(evaluateNumberFilter(70, 'between', 40, 60)).toBe(false);
    expect(evaluateNumberFilter(null, 'blank')).toBe(true);
    expect(evaluateNumberFilter(10, 'notBlank')).toBe(true);
  });

  it('evaluates date filter operators correctly', () => {
    const d1 = new Date('2026-11-05');
    const d2 = new Date('2026-11-05');
    const dBefore = new Date('2026-11-01');
    const dAfter = new Date('2026-11-10');

    expect(evaluateDateFilter(d1, '=', d2)).toBe(true);
    expect(evaluateDateFilter(d1, 'after', dBefore)).toBe(true);
    expect(evaluateDateFilter(d1, 'before', dAfter)).toBe(true);
    expect(evaluateDateFilter(d1, 'between', dBefore, dAfter)).toBe(true);
    expect(evaluateDateFilter(null, 'blank')).toBe(true);
    expect(evaluateDateFilter(d1, 'notBlank')).toBe(true);
  });

  it('evaluates complete filter rules with distinct sets', () => {
    const rule = {
      columnId: 'dept',
      filterType: 'text' as const,
      operator: 'in',
      selectedValues: new Set(['Cardiology', 'Pediatrics']),
    };
    expect(rowPassesFilterRule('Cardiology', rule)).toBe(true);
    expect(rowPassesFilterRule('Neurology', rule)).toBe(false);
  });

  it('extracts distinct entries and frequencies', () => {
    const data = [
      { dept: 'Cardiology' },
      { dept: 'Neurology' },
      { dept: 'Cardiology' },
      { dept: '' },
    ];
    const entries = extractDistinctEntries(data, (r) => r.dept);
    expect(entries.length).toBe(3);
    const card = entries.find((e) => e.value === 'Cardiology');
    expect(card?.count).toBe(2);
    const blanks = entries.find((e) => e.value === '(Blanks)');
    expect(blanks?.count).toBe(1);
  });

  it('identifies blank values accurately', () => {
    expect(isBlankValue(null)).toBe(true);
    expect(isBlankValue(undefined)).toBe(true);
    expect(isBlankValue('')).toBe(true);
    expect(isBlankValue('Hello')).toBe(false);
    expect(isBlankValue(0)).toBe(false);
  });
});

describe('Multi-Column Sorting Engine', () => {
  it('cycles single column sort through asc -> desc -> none', () => {
    let sorting = toggleColumnSort([], 'name', false);
    expect(sorting).toEqual([{ id: 'name', desc: false }]);

    sorting = toggleColumnSort(sorting, 'name', false);
    expect(sorting).toEqual([{ id: 'name', desc: true }]);

    sorting = toggleColumnSort(sorting, 'name', false);
    expect(sorting).toEqual([]);
  });

  it('supports Shift+Click multi-column sorting hierarchy', () => {
    let sorting = toggleColumnSort([], 'dept', false);
    expect(sorting).toEqual([{ id: 'dept', desc: false }]);

    // Shift-click second column
    sorting = toggleColumnSort(sorting, 'salary', true);
    expect(sorting).toEqual([
      { id: 'dept', desc: false },
      { id: 'salary', desc: false },
    ]);

    // Shift-click second column again (toggles to desc)
    sorting = toggleColumnSort(sorting, 'salary', true);
    expect(sorting).toEqual([
      { id: 'dept', desc: false },
      { id: 'salary', desc: true },
    ]);

    // Shift-click second column third time (removes from multi-sort)
    sorting = toggleColumnSort(sorting, 'salary', true);
    expect(sorting).toEqual([{ id: 'dept', desc: false }]);
  });

  it('retrieves 1-based sort priority badges', () => {
    const sorting = [
      { id: 'dept', desc: false },
      { id: 'salary', desc: true },
      { id: 'experience', desc: false },
    ];
    expect(getColumnSortPriority(sorting, 'dept')).toBe(1);
    expect(getColumnSortPriority(sorting, 'salary')).toBe(2);
    expect(getColumnSortPriority(sorting, 'experience')).toBe(3);
    expect(getColumnSortPriority(sorting, 'unknown')).toBe(null);
    expect(getColumnSortPriority([{ id: 'dept', desc: false }], 'dept')).toBe(null);
  });

  it('sorts domain records with multi-column comparator', () => {
    const staff = [
      { dept: 'B', salary: 3000 },
      { dept: 'A', salary: 5000 },
      { dept: 'A', salary: 2000 },
    ];
    const sorting = [
      { id: 'dept', desc: false },
      { id: 'salary', desc: false },
    ];
    const accessors = {
      dept: (r: { dept: string }) => r.dept,
      salary: (r: { salary: number }) => r.salary,
    };
    const sorted = sortDataRecords(staff, sorting, accessors);
    expect(sorted).toEqual([
      { dept: 'A', salary: 2000 },
      { dept: 'A', salary: 5000 },
      { dept: 'B', salary: 3000 },
    ]);
  });

  it('compares arbitrary cell values with nulls placed at bottom', () => {
    expect(compareCellValues(10, 20, false) < 0).toBe(true);
    expect(compareCellValues(20, 10, false) > 0).toBe(true);
    expect(compareCellValues(null, 10, false) > 0).toBe(true);
    expect(compareCellValues(10, null, false) < 0).toBe(true);
  });
});
