/**
 * @file useServerDraft.ts
 * @description Holds an editable client draft layered over server or prop source data
 * without cascading useEffect synchronization. Automatically reflects source updates
 * until local edits begin, and resets whenever `sourceIdentity` changes.
 *
 * @module hooks/useServerDraft
 */

import { useCallback, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Manages editable state derived from `resolvedValue` and keyed by `sourceIdentity`.
 */
export function useServerDraft<T>(
  resolvedValue: T,
  sourceIdentity: unknown,
): [T, Dispatch<SetStateAction<T>>, () => void] {
  const [draft, setDraft] = useState<{ identity: unknown; value: T } | null>(null);
  const hasMatchingDraft = draft !== null && Object.is(draft.identity, sourceIdentity);
  const currentValue = hasMatchingDraft ? draft.value : resolvedValue;

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (updater) => {
      setDraft((prev) => {
        const baseValue =
          prev !== null && Object.is(prev.identity, sourceIdentity)
            ? prev.value
            : resolvedValue;
        const nextValue =
          typeof updater === "function"
            ? (updater as (current: T) => T)(baseValue)
            : updater;
        return { identity: sourceIdentity, value: nextValue };
      });
    },
    [resolvedValue, sourceIdentity],
  );

  const resetDraft = useCallback(() => {
    setDraft(null);
  }, []);

  return [currentValue, setValue, resetDraft];
}
