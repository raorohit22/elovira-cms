/**
 * @fileoverview Filter Helper for Master Registry Navigation Categories
 * @module features/masters/utils/master-filter
 */

import type { MasterRegistryCategoryGroup } from '@elovira/contracts';

/** Filters category groups and nested master entries by keyword across names, keys, and descriptions. */
export function filterMasterCategories(
  categories: readonly MasterRegistryCategoryGroup[] | undefined,
  rawQuery: string,
): MasterRegistryCategoryGroup[] {
  if (!categories) return [];
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...categories];
  return categories
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.name.toLowerCase().includes(q)
          || item.description.toLowerCase().includes(q)
          || group.label.toLowerCase().includes(q)
          || item.key.toLowerCase().includes(q),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
