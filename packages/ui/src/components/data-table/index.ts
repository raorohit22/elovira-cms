/**
 * @file index.ts
 * @description Centralized export barrel for Elovira Custom Data Table & Grid Engine.
 *
 * Exposes our standalone custom table instance, pure virtual scroller, custom flexRender,
 * pagination controls, column headers with multi-sorting/pinning/hiding, view options,
 * filter modals, toolbars, CSV export, and the complete suite of gp-grid spreadsheet
 * primitives: cell selection, drag-to-fill, inline editing, column resizing, and filtering.
 *
 * Completely independent from @tanstack/react-table and @tanstack/react-virtual.
 */

// Custom Headless Table Core & Hooks
export * from "./custom-table-types"
export * from "./custom-table-core"
export * from "./use-custom-table"
export * from "./use-custom-virtualizer"
export * from "./use-table-density-metrics"
export * from "./custom-flex-render"
export * from "./grid-export"

// Core Data Table & UI Primitives
export * from "./data-table"
export * from "./data-table-bulk-bar"
export * from "./data-table-column-header"
export * from "./data-table-pagination"
export * from "./data-table-toolbar"
export * from "./data-table-view-options"
export * from "./data-table-views-bar"
export * from "./data-table-filter-modal"

// Grid Engine Extensions & UI Components
export * from "./grid-types"
export * from "./grid-selection"
export * from "./grid-fill"
export * from "./grid-editing"
export * from "./grid-clipboard"
export * from "./grid-keyboard"
export * from "./grid-filters"
export * from "./grid-sorting"
export * from "./grid-history"
export * from "./grid-aggregations"
export * from "./grid-context"
export * from "./data-table-cell"
export * from "./data-table-row"
export * from "./data-table-header-cell"
export * from "./data-table-filter-popover"
export * from "./data-table-resize-handle"
export * from "./data-table-fill-handle"
export * from "./data-table-virtual-body"
