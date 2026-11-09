/**
 * @file usePlotKeyboard.ts
 * @description Accessible keyboard cursor navigation across chart marks.
 *
 * @module components/charts/core/usePlotKeyboard
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface PlotKeyboardArgs<T> {
  marks: readonly T[];
  key: (mark: T) => string | number | undefined;
  move: (index: number, previous: number | null) => void;
  activate: (index: number) => void;
  clear: (previous: number | null) => void;
  cross?: (delta: number, currentIndex: number, goTo: (index: number) => void) => void;
  along?: (delta: number, currentIndex: number, goTo: (index: number) => void) => void;
}

export interface PlotKeyboardReturn {
  index: number | null;
  goTo: (index: number) => void;
  refresh: () => void;
  attrs: {
    tabIndex: number | undefined;
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    onPointerDown: () => void;
    onPointerUp: () => void;
    onFocus: () => void;
    onBlur: () => void;
  };
}

export function usePlotKeyboard<T>({
  marks,
  key: keyFn,
  move,
  activate,
  clear,
  cross,
  along,
}: PlotKeyboardArgs<T>): PlotKeyboardReturn {
  const [index, setIndex] = useState<number | null>(null);
  const fromPointerRef = useRef(false);
  const heldRef = useRef<string | number | undefined>(undefined);
  const indexRef = useRef(index);
  indexRef.current = index;

  const marksRef = useRef(marks);
  marksRef.current = marks;
  const count = marks.length;

  const place = useCallback(
    (next: number) => {
      const previous = indexRef.current;
      setIndex(next);
      heldRef.current = keyFn(marksRef.current[next]);
      move(next, previous);
    },
    [keyFn, move],
  );

  const step = useCallback(
    (delta: number) => {
      const len = marksRef.current.length;
      if (!len) return;
      const current = indexRef.current;
      const from = current ?? (delta > 0 ? -1 : len);
      place(Math.min(len - 1, Math.max(0, from + delta)));
    },
    [place],
  );

  const goTo = useCallback(
    (next: number) => {
      const len = marksRef.current.length;
      if (!len) return;
      place(Math.min(len - 1, Math.max(0, next)));
    },
    [place],
  );

  const leave = useCallback(() => {
    const previous = indexRef.current;
    setIndex(null);
    heldRef.current = undefined;
    fromPointerRef.current = false;
    clear(previous);
  }, [clear]);

  const findHeld = useCallback(
    (from: number) => {
      if (heldRef.current === undefined) return -1;
      let at = -1;
      let gap = Infinity;
      marksRef.current.forEach((mark, i) => {
        if (keyFn(mark) !== heldRef.current) return;
        if (Math.abs(i - from) >= gap) return;
        at = i;
        gap = Math.abs(i - from);
      });
      return at;
    },
    [keyFn],
  );

  const refresh = useCallback(() => {
    if (indexRef.current === null) return;
    if (!marksRef.current.length) return leave();
    const found = findHeld(indexRef.current);
    goTo(found >= 0 ? found : indexRef.current);
  }, [findHeld, goTo, leave]);

  // Update on marks changes
  useEffect(() => {
    refresh();
  }, [marks, refresh]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const len = marksRef.current.length;
      if (!len) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      switch (event.key) {
        case 'ArrowRight':
          if (along && indexRef.current !== null) along(1, indexRef.current, goTo);
          else step(1);
          break;
        case 'ArrowLeft':
          if (along && indexRef.current !== null) along(-1, indexRef.current, goTo);
          else step(-1);
          break;
        case 'ArrowDown':
          if (cross && indexRef.current !== null) cross(1, indexRef.current, goTo);
          else step(1);
          break;
        case 'ArrowUp':
          if (cross && indexRef.current !== null) cross(-1, indexRef.current, goTo);
          else step(-1);
          break;
        case 'Home':
          goTo(0);
          break;
        case 'End':
          goTo(len - 1);
          break;
        case 'Enter':
        case ' ':
          if (indexRef.current === null) step(1);
          else activate(indexRef.current);
          break;
        case 'Escape':
          if (indexRef.current === null) return;
          leave();
          break;
        default:
          return;
      }
      event.preventDefault();
    },
    [activate, along, cross, goTo, leave, step],
  );

  const attrs = {
    tabIndex: count ? 0 : undefined,
    onKeyDown,
    onPointerDown: () => {
      fromPointerRef.current = true;
    },
    onPointerUp: () => {
      fromPointerRef.current = false;
    },
    onFocus: () => {
      const pointer = fromPointerRef.current;
      fromPointerRef.current = false;
      if (!pointer && indexRef.current === null) step(1);
    },
    onBlur: leave,
  };

  return { index, goTo, refresh, attrs };
}
