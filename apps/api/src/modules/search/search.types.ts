/**
 * @fileoverview Search, Indexing & Query Engine Types (Module 18)
 * @module modules/search/search.types
 * @description
 * Defines data structures and search indices for tokenized full-text search,
 * fuzzy scoring, faceted field aggregations, and multi-tenant isolated cataloging.
 *
 * @enterprise-standard MNC Enterprise Inverted-Index Search Specification
 */

export interface IndexedDocument {
  id: string;
  entityType: string;
  title: string;
  body: string;
  tags?: string[];
  attributes?: Record<string, unknown>;
  tenantId: string;
  updatedAt: Date;
}

export interface SearchMatch {
  field: string;
  snippet: string;
}

export interface SearchResultItem {
  id: string;
  entityType: string;
  title: string;
  score: number;
  matches: SearchMatch[];
  attributes?: Record<string, unknown>;
}

export interface SearchResponse {
  total: number;
  results: SearchResultItem[];
  facets: {
    entityTypes: Record<string, number>;
    tags: Record<string, number>;
  };
}
