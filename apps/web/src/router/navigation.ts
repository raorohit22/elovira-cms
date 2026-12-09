/**
 * Builds a React Router path with sanitized search query parameters.
 */
export function withSearch(
  pathname: string,
  search?: Record<string, string | number | boolean | undefined>
): string {
  if (!search) return pathname;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
