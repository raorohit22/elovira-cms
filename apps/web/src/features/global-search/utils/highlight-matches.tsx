/**
 * @fileoverview Safe Text Highlighting Utility for Search Results
 * @module features/global-search/utils/highlight-matches
 */

import type { ReactNode } from 'react';

function escapeRegexLiteral(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits text safely around case-insensitive search terms and highlights matches
 * using semantic JSX nodes (never injecting raw HTML).
 */
export function renderHighlightedText(text: string, terms: readonly string[]): ReactNode {
  if (!text) return null;
  const normalizedTerms = Array.from(
    new Set(
      terms
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
        .slice(0, 6),
    ),
  );

  if (normalizedTerms.length === 0) {
    return text;
  }

  const pattern = new RegExp(`(${normalizedTerms.map(escapeRegexLiteral).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const isMatch = normalizedTerms.some((t) => part.toLowerCase() === t.toLowerCase());
    if (!isMatch) {
      return <span key={index}>{part}</span>;
    }
    return (
      <mark
        key={index}
        className="rounded-[2px] bg-primary/15 px-0.5 font-semibold text-primary"
      >
        {part}
      </mark>
    );
  });
}
