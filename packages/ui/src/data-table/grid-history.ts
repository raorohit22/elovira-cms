/**
 * @file grid-history.ts
 * @description Undo / Redo history engine for cell mutations, fills, edits, and pastes.
 *
 * Implements bounded transaction stacks (Undo / Redo) mirroring gp-grid's WriteHistory,
 * allowing users to revert and re-apply changes with Ctrl+Z and Ctrl+Y (Ctrl+Shift+Z).
 *
 * Architecture Notes:
 * - Pure transaction stack manager with bounded history depth (Rule 6).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Full TypeScript type safety without any external dependencies (Rule 19, Rule 37).
 */

import type { CellValue } from './grid-types';

/** Representation of an individual cell value mutation */
export interface CellChange {
  row: number;
  col: number;
  oldValue: CellValue;
  newValue: CellValue;
}

/** Atomically reversible transaction containing one or more cell changes */
export interface HistoryTransaction {
  description: string;
  changes: CellChange[];
}

/**
 * Manages Undo and Redo stacks for grid cell write operations.
 */
export class GridHistoryManager {
  private undoStack: HistoryTransaction[] = [];
  private redoStack: HistoryTransaction[] = [];
  private readonly maxDepth: number;

  constructor(maxDepth = 50) {
    this.maxDepth = maxDepth;
  }

  /**
   * Records a new transaction, clearing the redo branch.
   */
  record(transaction: HistoryTransaction): void {
    if (transaction.changes.length === 0) return;
    this.undoStack.push(transaction);
    this.redoStack = [];
    if (this.undoStack.length > this.maxDepth) {
      this.undoStack.shift();
    }
  }

  /**
   * Returns true if there are operations available to undo.
   */
  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  /**
   * Returns true if there are operations available to redo.
   */
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  /**
   * Pops the latest transaction and invokes the rollback callback.
   *
   * @param applyChanges - Callback applying cell changes back to the state
   * @returns true if an undo operation was successfully dispatched
   */
  undo(applyChanges: (changes: CellChange[], reverse: boolean) => void): boolean {
    const tx = this.undoStack.pop();
    if (!tx) return false;
    applyChanges(tx.changes, true);
    this.redoStack.push(tx);
    return true;
  }

  /**
   * Pops the latest undone transaction and re-applies it.
   *
   * @param applyChanges - Callback re-applying cell changes to the state
   * @returns true if a redo operation was successfully dispatched
   */
  redo(applyChanges: (changes: CellChange[], reverse: boolean) => void): boolean {
    const tx = this.redoStack.pop();
    if (!tx) return false;
    applyChanges(tx.changes, false);
    this.undoStack.push(tx);
    return true;
  }

  /**
   * Resets both history stacks.
   */
  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
}
