import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Enterprise utility function for conditional className composition and Tailwind conflict resolution.
 *
 * Combines `clsx` (for conditional and nested class mapping) with `tailwind-merge`
 * (to resolve conflicting utility classes, e.g., `px-2` vs `px-4`, favoring the latter argument).
 *
 * @param inputs - Variadic list of class values, objects, or arrays.
 * @returns Normalized, deduplicated, and conflict-resolved className string.
 *
 * @example
 * cn("bg-blue-500 text-white", isPending && "opacity-50", className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
