/**
 * @file use-table-density-metrics.ts
 * @description Reactive DOM observer resolving global UI density, row spacing,
 * default page size, and toolbar density attributes for `@elovira/ui` DataTables
 * without creating circular dependencies with `apps/web`.
 */

import { useEffect, useState } from "react";

export type ResolvedUiDensity = "comfortable" | "compact" | "ultra-compact";
export type ResolvedRowSpacing = "compact" | "standard" | "expanded";
export type ResolvedToolbarMode = "expanded" | "compact";

export interface TableDensityMetrics {
  uiDensity: ResolvedUiDensity;
  rowSpacing: ResolvedRowSpacing;
  rowHeightPx: number;
  defaultPageSize: number;
  toolbarMode: ResolvedToolbarMode;
}

const ROW_HEIGHT_MATRIX: Record<ResolvedUiDensity, Record<ResolvedRowSpacing, number>> = {
  comfortable: { compact: 38, standard: 48, expanded: 54 },
  compact: { compact: 32, standard: 38, expanded: 46 },
  "ultra-compact": { compact: 28, standard: 30, expanded: 36 },
};

/** Reads active density and table workspace metrics synchronously from `<html>` data attributes. */
export function readTableDensityMetrics(): TableDensityMetrics {
  if (typeof document === "undefined") {
    return {
      uiDensity: "compact",
      rowSpacing: "standard",
      rowHeightPx: 38,
      defaultPageSize: 25,
      toolbarMode: "compact",
    };
  }
  const ds = document.documentElement.dataset;
  const uiDensity: ResolvedUiDensity =
    ds.density === "comfortable" || ds.density === "ultra-compact" ? ds.density : "compact";
  const rowSpacing: ResolvedRowSpacing =
    ds.tableRows === "compact" || ds.tableRows === "expanded" ? ds.tableRows : "standard";
  const rawPage = Number(ds.defaultPageSize);
  const defaultPageSize = rawPage === 10 || rawPage === 25 || rawPage === 50 || rawPage === 100 ? rawPage : 25;
  const toolbarMode: ResolvedToolbarMode = ds.toolbarMode === "expanded" ? "expanded" : "compact";

  return {
    uiDensity,
    rowSpacing,
    rowHeightPx: ROW_HEIGHT_MATRIX[uiDensity][rowSpacing],
    defaultPageSize,
    toolbarMode,
  };
}

/** Subscribes to live density, row spacing, page size, and toolbar attribute changes. */
export function useTableDensityMetrics(): TableDensityMetrics {
  const [metrics, setMetrics] = useState<TableDensityMetrics>(() => readTableDensityMetrics());

  useEffect(() => {
    setMetrics(readTableDensityMetrics());
    if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setMetrics(readTableDensityMetrics());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-density", "data-table-rows", "data-default-page-size", "data-toolbar-mode"],
    });
    return () => observer.disconnect();
  }, []);

  return metrics;
}
