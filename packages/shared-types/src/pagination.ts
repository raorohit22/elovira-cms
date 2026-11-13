/**
 * Cursor-free, offset/limit pagination primitives shared by API request
 * contracts and Web table data sources.
 */

export interface PaginationRequest {
  /** 1-based page index. Defaults to 1. */
  page?: number;
  /** Items per page. Defaults to 20, capped per-endpoint. */
  perPage?: number;
  /** Optional ISO 8601 / epoch-ms sort field. */
  sortBy?: string;
  /** Sort direction. */
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationMeta {
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}
