/**
 * @fileoverview Shared URL Query Parameter Synchronized Table Search Hook
 * @module hooks/useUrlSearchFilter
 */

import { useCallback, useState, type SetStateAction } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Synchronizes local search/table `globalFilter` state with an optional URL `?q=` parameter
 * without effect-triggered cascading renders.
 */
export function useUrlSearchFilter(
  paramKey = 'q',
): [string, (action: SetStateAction<string>) => void] {
  const [searchParams] = useSearchParams();
  const paramValue = searchParams.get(paramKey) || '';
  const [state, setState] = useState({ syncedParam: paramValue, localValue: paramValue });

  const currentValue = state.syncedParam === paramValue ? state.localValue : paramValue;

  const setValue = useCallback(
    (action: SetStateAction<string>) => {
      setState((prev) => {
        const base = prev.syncedParam === paramValue ? prev.localValue : paramValue;
        const nextVal = typeof action === 'function' ? action(base) : action;
        return { syncedParam: paramValue, localValue: nextVal };
      });
    },
    [paramValue],
  );

  return [currentValue, setValue];
}
