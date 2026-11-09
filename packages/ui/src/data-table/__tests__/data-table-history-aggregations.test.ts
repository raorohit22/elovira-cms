/**
 * @file data-table-history-aggregations.test.ts
 * @description Unit tests for Undo/Redo history, aggregations, paste matrix, and range clearing.
 */

import { describe, it, expect } from 'vitest';
import { GridHistoryManager } from '../grid-history';
import {
  aggregateSum,
  aggregateAvg,
  aggregateCount,
  aggregateMin,
  aggregateMax,
  calculateAggregate,
} from '../grid-aggregations';
import { executeClearRange } from '../grid-selection';
import { executePasteMatrix, parseTSV } from '../grid-clipboard';

describe('GridHistoryManager (Undo / Redo)', () => {
  it('records transactions and performs undo and redo correctly', () => {
    const manager = new GridHistoryManager(10);
    expect(manager.canUndo()).toBe(false);
    expect(manager.canRedo()).toBe(false);

    const cellState: Record<string, string> = { '0,0': 'A' };

    manager.record({
      description: 'Update Cell',
      changes: [{ row: 0, col: 0, oldValue: 'A', newValue: 'B' }],
    });

    expect(manager.canUndo()).toBe(true);
    expect(manager.canRedo()).toBe(false);

    // Apply undo
    const undoSuccess = manager.undo((changes, reverse) => {
      expect(reverse).toBe(true);
      for (const ch of changes) {
        cellState[`${ch.row},${ch.col}`] = ch.oldValue as string;
      }
    });
    expect(undoSuccess).toBe(true);
    expect(cellState['0,0']).toBe('A');
    expect(manager.canUndo()).toBe(false);
    expect(manager.canRedo()).toBe(true);

    // Apply redo
    const redoSuccess = manager.redo((changes, reverse) => {
      expect(reverse).toBe(false);
      for (const ch of changes) {
        cellState[`${ch.row},${ch.col}`] = ch.newValue as string;
      }
    });
    expect(redoSuccess).toBe(true);
    expect(cellState['0,0']).toBe('B');
    expect(manager.canUndo()).toBe(true);
    expect(manager.canRedo()).toBe(false);
  });

  it('bounds maximum history depth', () => {
    const manager = new GridHistoryManager(2);
    manager.record({ description: '1', changes: [{ row: 0, col: 0, oldValue: 0, newValue: 1 }] });
    manager.record({ description: '2', changes: [{ row: 0, col: 0, oldValue: 1, newValue: 2 }] });
    manager.record({ description: '3', changes: [{ row: 0, col: 0, oldValue: 2, newValue: 3 }] });

    // Only 2 should remain
    expect(manager.undo(() => {})).toBe(true);
    expect(manager.undo(() => {})).toBe(true);
    expect(manager.undo(() => {})).toBe(false);
  });
});

describe('Grid Aggregations', () => {
  it('calculates sum and average correctly ignoring invalid numbers', () => {
    const values = [10, 20, 'invalid', null, 30];
    expect(aggregateSum(values as any)).toBe(60);
    expect(aggregateAvg(values as any)).toBe(20);
  });

  it('calculates count, min, and max', () => {
    const values = [15, 5, 25, null, ''];
    expect(aggregateCount(values as any)).toBe(3);
    expect(aggregateMin(values as any)).toBe(5);
    expect(aggregateMax(values as any)).toBe(25);
  });

  it('dispatches calculateAggregate properly', () => {
    const numbers = [10, 20, 30];
    expect(calculateAggregate(numbers, 'sum')).toBe(60);
    expect(calculateAggregate(numbers, 'avg')).toBe(20);
    expect(calculateAggregate(numbers, 'count')).toBe(3);
    expect(calculateAggregate(numbers, 'min')).toBe(10);
    expect(calculateAggregate(numbers, 'max')).toBe(30);
  });
});

describe('Clipboard Matrix Paste & Range Clear', () => {
  it('executes paste matrix and records history changes', () => {
    const grid: Record<string, string> = { '0,0': 'Old0', '0,1': 'Old1' };
    const matrix = parseTSV('New0\tNew1\nNew2\tNew3');

    const changes = executePasteMatrix(
      { row: 0, col: 0 },
      matrix,
      2,
      2,
      (r, c) => grid[`${r},${c}`] ?? '',
      (r, c, v) => {
        grid[`${r},${c}`] = String(v);
      },
    );

    expect(changes.length).toBe(4);
    expect(grid['0,0']).toBe('New0');
    expect(grid['0,1']).toBe('New1');
    expect(grid['1,0']).toBe('New2');
    expect(grid['1,1']).toBe('New3');
  });

  it('executes clear range across bounded cells', () => {
    const grid: Record<string, string> = { '0,0': 'ValA', '0,1': 'ValB' };
    const changes = executeClearRange(
      { startRow: 0, startCol: 0, endRow: 0, endCol: 1 },
      (r, c) => grid[`${r},${c}`] ?? '',
      (r, c, v) => {
        grid[`${r},${c}`] = String(v);
      },
    );

    expect(changes.length).toBe(2);
    expect(grid['0,0']).toBe('');
    expect(grid['0,1']).toBe('');
  });
});
