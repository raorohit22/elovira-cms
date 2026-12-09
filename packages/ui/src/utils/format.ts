/**
 * Formats a Date or ISO timestamp into deterministic UTC `YYYY-MM-DD HH:mm:ss` text.
 */
export function formatTimestamp(input: Date | string): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toISOString().replace("T", " ").slice(0, 19);
}
