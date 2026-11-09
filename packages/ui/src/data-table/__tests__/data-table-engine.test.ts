/**
 * @file data-table-engine.test.ts
 * @description Unit tests for custom data grid selection, drag-to-fill, editing, and clipboard engines.
 */

import { describe, it, expect } from 'vitest';

import {
  normalizeRange,
  isCellInRange,
  isCellActive,
  clampCellPosition,
  stepCellPosition,
  createRangeFromAnchor,
  isFillHandleCorner,
} from '../grid-selection';

import { detectFillPattern, applyFillPattern, calculateFilledCells } from '../grid-fill';

import { createEditSession, updateEditSession, coerceEditValue } from '../grid-editing';

import {
  serializeCellsToTSV,
  parseTSV,
  applyTSVMatrix,
  formatCellValueForClipboard,
} from '../grid-clipboard';

describe('Grid Selection Engine', () => {
  it('normalizes inverted cell ranges accurately', () => {
    const range = { startRow: 5, startCol: 8, endRow: 2, endCol: 3 };
    const normalized = normalizeRange(range);
    expect(normalized).toEqual({
      minRow: 2,
      maxRow: 5,
      minCol: 3,
      maxCol: 8,
    });
  });

  it('checks whether a cell falls inside a range', () => {
    const range = { startRow: 1, startCol: 1, endRow: 3, endCol: 4 };
    expect(isCellInRange(2, 3, range)).toBe(true);
    expect(isCellInRange(0, 3, range)).toBe(false);
    expect(isCellInRange(2, 5, range)).toBe(false);
    expect(isCellInRange(1, 1, null)).toBe(false);
  });

  it('identifies active cells correctly', () => {
    const active = { row: 4, col: 2 };
    expect(isCellActive(4, 2, active)).toBe(true);
    expect(isCellActive(4, 3, active)).toBe(false);
    expect(isCellActive(4, 2, null)).toBe(false);
  });

  it('identifies bottom-right fill handle corner anchor', () => {
    const range = { startRow: 1, startCol: 1, endRow: 3, endCol: 4 };
    expect(isFillHandleCorner(3, 4, range, null)).toBe(true);
    expect(isFillHandleCorner(1, 1, range, null)).toBe(false);
    expect(isFillHandleCorner(2, 2, null, { row: 2, col: 2 })).toBe(true);
  });

  it('clamps cell coordinates strictly within bounds', () => {
    expect(clampCellPosition({ row: -5, col: -2 }, 10, 5)).toEqual({ row: 0, col: 0 });
    expect(clampCellPosition({ row: 15, col: 20 }, 10, 5)).toEqual({ row: 9, col: 4 });
    expect(clampCellPosition({ row: 4, col: 2 }, 10, 5)).toEqual({ row: 4, col: 2 });
  });

  it('steps cell coordinates in cardinal directions', () => {
    const start = { row: 2, col: 2 };
    expect(stepCellPosition(start, 'up', 5, 5)).toEqual({ row: 1, col: 2 });
    expect(stepCellPosition(start, 'down', 5, 5)).toEqual({ row: 3, col: 2 });
    expect(stepCellPosition(start, 'left', 5, 5)).toEqual({ row: 2, col: 1 });
    expect(stepCellPosition(start, 'right', 5, 5)).toEqual({ row: 2, col: 3 });
  });

  it('creates ranges extending from anchor', () => {
    const anchor = { row: 2, col: 2 };
    const target = { row: 5, col: 4 };
    expect(createRangeFromAnchor(anchor, target)).toEqual({
      startRow: 2,
      startCol: 2,
      endRow: 5,
      endCol: 4,
    });
  });
});

describe('Drag-to-Fill Engine', () => {
  it('detects arithmetic progression in numeric values', () => {
    const pattern = detectFillPattern([10, 20, 30]);
    expect(pattern.type).toBe('arithmetic');
    if (pattern.type === 'arithmetic') {
      expect(pattern.start).toBe(10);
      expect(pattern.step).toBe(10);
    }
  });

  it('detects repeating sequence in categorical strings', () => {
    const pattern = detectFillPattern(['Active', 'Pending']);
    expect(pattern.type).toBe('repeat');
    if (pattern.type === 'repeat') {
      expect(pattern.values).toEqual(['Active', 'Pending']);
    }
  });

  it('replicates constant values when single item is seeded', () => {
    const pattern = detectFillPattern(['Cardiology']);
    expect(pattern.type).toBe('constant');
    if (pattern.type === 'constant') {
      expect(pattern.value).toBe('Cardiology');
    }
  });

  it('applies arithmetic pattern forwards and backwards', () => {
    const pattern = { type: 'arithmetic' as const, start: 5, step: 5 };
    expect(applyFillPattern(pattern, [5, 10], 0, false)).toBe(15);
    expect(applyFillPattern(pattern, [5, 10], 1, false)).toBe(20);
    expect(applyFillPattern(pattern, [5, 10], 0, true)).toBe(0);
    expect(applyFillPattern(pattern, [5, 10], 1, true)).toBe(-5);
  });

  it('computes filled cells for vertical drag down', () => {
    const data = [
      [1, 10],
      [2, 20],
    ];
    const getValue = (r: number, c: number) => data[r]?.[c] ?? null;
    const filled = calculateFilledCells(
      { startRow: 0, startCol: 0, endRow: 1, endCol: 1 },
      3,
      1,
      getValue,
    );
    expect(filled.length).toBe(4);
    expect(filled[0]).toEqual({ row: 2, col: 0, value: 3 });
    expect(filled[1]).toEqual({ row: 3, col: 0, value: 4 });
    expect(filled[2]).toEqual({ row: 2, col: 1, value: 30 });
    expect(filled[3]).toEqual({ row: 3, col: 1, value: 40 });
  });
});

describe('Editing Session Engine', () => {
  it('initializes edit session correctly', () => {
    const session = createEditSession(2, 3, 'salary', 5000);
    expect(session).toEqual({
      row: 2,
      col: 3,
      columnId: 'salary',
      initialValue: 5000,
      currentValue: 5000,
    });
  });

  it('buffers live edit updates', () => {
    const session = createEditSession(2, 3, 'salary', 5000);
    const updated = updateEditSession(session, 6500);
    expect(updated.currentValue).toBe(6500);
    expect(session.currentValue).toBe(5000);
  });

  it('coerces values based on column type hint', () => {
    expect(coerceEditValue('42', 'number')).toBe(42);
    expect(coerceEditValue('3.14', 'number')).toBe(3.14);
    expect(coerceEditValue('true', undefined)).toBe(true);
    expect(coerceEditValue('false', undefined)).toBe(false);
    expect(coerceEditValue('  ', 'text')).toBe(null);
    expect(coerceEditValue('John Doe', 'text')).toBe('John Doe');
  });
});

describe('Clipboard Engine', () => {
  it('serializes cells to TSV format', () => {
    const grid = [
      ['Dr. Smith', 'Cardiology'],
      ['Dr. Jones', 'Neurology'],
    ];
    const getValue = (r: number, c: number) => grid[r][c];
    const tsv = serializeCellsToTSV({ startRow: 0, startCol: 0, endRow: 1, endCol: 1 }, getValue);
    expect(tsv).toBe('Dr. Smith\tCardiology\nDr. Jones\tNeurology');
  });

  it('parses TSV string into 2D matrix', () => {
    const tsv = '10\t20\n30\t40\n';
    const parsed = parseTSV(tsv);
    expect(parsed).toEqual([
      ['10', '20'],
      ['30', '40'],
    ]);
  });

  it('formats dates and values cleanly for clipboard', () => {
    expect(formatCellValueForClipboard(null)).toBe('');
    expect(formatCellValueForClipboard(100)).toBe('100');
    expect(formatCellValueForClipboard('Hello\tWorld')).toBe('Hello World');
  });

  it('applies parsed TSV matrix to cell setters', () => {
    const matrix = [
      ['A', 'B'],
      ['C', 'D'],
    ];
    const target: Record<string, string> = {};
    const setCell = (r: number, c: number, v: string) => {
      target[`${r},${c}`] = v;
    };
    const count = applyTSVMatrix(matrix, { row: 1, col: 1 }, setCell, 5, 5);
    expect(count).toBe(4);
    expect(target['1,1']).toBe('A');
    expect(target['1,2']).toBe('B');
    expect(target['2,1']).toBe('C');
    expect(target['2,2']).toBe('D');
  });
});
