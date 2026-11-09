/**
 * @file use-custom-table.ts
 * @description Central React hook providing a 100% custom headless data table instance.
 *
 * Implements complete column, row, cell, header, sorting, filtering, selection,
 * and pagination models with zero external table library dependencies.
 *
 * Architecture Notes:
 * - Single responsibility table model coordinator (Rule 2).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - 100% compatible with existing application column definitions and views.
 */

import { useState, useMemo, useCallback } from 'react';
import type {
  CustomColumnDef,
  CustomTableInstance,
  CustomTableState,
  CustomColumn,
  CustomRow,
  CustomCell,
  CustomHeaderGroup,
  SortingState,
  ColumnFiltersState,
} from './custom-table-types';
import {
  getColumnId,
  getRecordValue,
  applyGlobalFilter,
  applyColumnFilters,
  applySorting,
  applyPagination,
} from './custom-table-core';
import { toggleColumnSort } from './grid-sorting';

export interface UseCustomTableOptions<TData> {
  data: TData[];
  columns: CustomColumnDef<TData, unknown>[];
  state?: Partial<CustomTableState>;
  onSortingChange?: (updater: any) => void;
  onColumnFiltersChange?: (updater: any) => void;
  onGlobalFilterChange?: (updater: any) => void;
}

export function useCustomTable<TData>(
  options: UseCustomTableOptions<TData>,
): CustomTableInstance<TData> {
  const {
    data,
    columns,
    state: controlledState,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  } = options;

  // Internal reactive states
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalColumnFilters, setInternalColumnFilters] = useState<ColumnFiltersState>([]);
  const [internalGlobalFilter, setInternalGlobalFilter] = useState('');
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({});
  const [columnPinning, setColumnPinning] = useState<Record<string, 'left' | 'right' | false>>({});

  // Resolve controlled vs uncontrolled states
  const sorting = controlledState?.sorting ?? internalSorting;
  const columnFilters = controlledState?.columnFilters ?? internalColumnFilters;
  const globalFilter = controlledState?.globalFilter ?? internalGlobalFilter;

  const setSorting = useCallback(
    (updater: any) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (onSortingChange) onSortingChange(next);
      else setInternalSorting(next);
    },
    [sorting, onSortingChange],
  );

  const setColumnFilters = useCallback(
    (updater: any) => {
      const next = typeof updater === 'function' ? updater(columnFilters) : updater;
      if (onColumnFiltersChange) onColumnFiltersChange(next);
      else setInternalColumnFilters(next);
    },
    [columnFilters, onColumnFiltersChange],
  );

  const setGlobalFilter = useCallback(
    (updater: any) => {
      const next = typeof updater === 'function' ? updater(globalFilter) : updater;
      if (onGlobalFilterChange) onGlobalFilterChange(next);
      else setInternalGlobalFilter(next);
    },
    [globalFilter, onGlobalFilterChange],
  );

  // Pipeline: filter -> sort -> paginate
  const filteredData = useMemo(() => {
    const globallyFiltered = applyGlobalFilter(data, columns, globalFilter);
    return applyColumnFilters(globallyFiltered, columns, columnFilters);
  }, [data, columns, globalFilter, columnFilters]);

  const sortedData = useMemo(() => {
    return applySorting(filteredData, columns, sorting);
  }, [filteredData, columns, sorting]);

  const paginatedData = useMemo(() => {
    return applyPagination(sortedData, pagination.pageIndex, pagination.pageSize);
  }, [sortedData, pagination.pageIndex, pagination.pageSize]);

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pagination.pageSize));

  // Construct column controllers
  const columnControllers = useMemo<CustomColumn<TData, unknown>[]>(() => {
    return columns.map((colDef, colIndex) => {
      const id = getColumnId(colDef, colIndex);
      return {
        id,
        columnDef: colDef,
        accessorFn: colDef.accessorFn,
        getCanSort: () => colDef.enableSorting !== false && id !== 'select' && id !== 'actions',
        getIsSorted: () => {
          const item = sorting.find((s) => s.id === id);
          if (!item) return false;
          return item.desc ? 'desc' : 'asc';
        },
        toggleSorting: (desc, multi = false) => {
          setSorting((prev: SortingState) => {
            if (desc !== undefined) {
              const filtered = prev.filter((s) => s.id !== id);
              return [...filtered, { id, desc }];
            }
            return toggleColumnSort(prev, id, multi);
          });
        },
        getCanHide: () => colDef.enableHiding !== false && id !== 'select' && id !== 'actions',
        getIsVisible: () => columnVisibility[id] !== false,
        toggleVisibility: (visible) => {
          setColumnVisibility((prev) => ({
            ...prev,
            [id]: visible !== undefined ? visible : !(prev[id] !== false),
          }));
        },
        getCanFilter: () => colDef.enableFiltering !== false && id !== 'select' && id !== 'actions',
        getFilterValue: () => columnFilters.find((f) => f.id === id)?.value,
        setFilterValue: (val) => {
          setColumnFilters((prev: ColumnFiltersState) => {
            const filtered = prev.filter((f) => f.id !== id);
            if (val === undefined || val === null || val === '') return filtered;
            return [...filtered, { id, value: val }];
          });
        },
        getIsPinned: () => columnPinning[id] ?? false,
        pin: (pos) => setColumnPinning((prev) => ({ ...prev, [id]: pos })),
      };
    });
  }, [
    columns,
    sorting,
    columnVisibility,
    columnFilters,
    columnPinning,
    setSorting,
    setColumnFilters,
  ]);

  const columnMap = useMemo(() => {
    const map = new Map<string, CustomColumn<TData, unknown>>();
    columnControllers.forEach((c) => map.set(c.id, c));
    return map;
  }, [columnControllers]);

  const tableState: CustomTableState = {
    sorting,
    columnFilters,
    globalFilter,
    pagination,
    rowSelection,
    columnVisibility,
    columnPinning,
  };

  const tableRef = { current: {} as CustomTableInstance<TData> };

  const createRow = useCallback(
    (record: TData, index: number): CustomRow<TData> => {
      const rowId = String(index);
      const isSelected = Boolean(rowSelection[rowId]);

      const rowInstance: CustomRow<TData> = {
        id: rowId,
        index,
        original: record,
        getIsSelected: () => isSelected,
        toggleSelected: (val) => {
          setRowSelection((prev) => ({
            ...prev,
            [rowId]: val !== undefined ? val : !isSelected,
          }));
        },
        getVisibleCells: () => {
          return columnControllers
            .filter((c) => c.getIsVisible())
            .map((col) => {
              const cellId = `${rowId}_${col.id}`;
              const valueGetter = () => getRecordValue(record, col.columnDef);
              const cell: CustomCell<TData, unknown> = {
                id: cellId,
                column: col,
                row: rowInstance,
                table: tableRef.current,
                getValue: valueGetter,
                renderValue: valueGetter,
                getContext: () => ({
                  cell,
                  column: col,
                  row: rowInstance,
                  table: tableRef.current,
                  getValue: valueGetter,
                  renderValue: valueGetter,
                }),
              };
              return cell;
            });
        },
      };
      return rowInstance;
    },
    [columnControllers, rowSelection],
  );

  const rows = useMemo(() => {
    return paginatedData.map((record, idx) =>
      createRow(record, pagination.pageIndex * pagination.pageSize + idx),
    );
  }, [paginatedData, createRow, pagination.pageIndex, pagination.pageSize]);

  const allFilteredRows = useMemo(() => {
    return sortedData.map((record, idx) => createRow(record, idx));
  }, [sortedData, createRow]);

  const selectedRows = useMemo(() => {
    return allFilteredRows.filter((r) => r.getIsSelected());
  }, [allFilteredRows]);

  const headerGroups = useMemo<CustomHeaderGroup<TData>[]>(() => {
    const visibleColumns = columnControllers.filter((c) => c.getIsVisible());
    const headers = visibleColumns.map((col) => {
      const header: any = {
        id: col.id,
        column: col,
        isPlaceholder: false,
        getContext: () => ({
          header,
          column: col,
          table: tableRef.current,
        }),
      };
      return header;
    });
    return [{ id: 'header_group_0', headers }];
  }, [columnControllers]);

  const table: CustomTableInstance<TData> = useMemo(
    () => ({
      state: tableState,
      getState: () => tableState,
      getHeaderGroups: () => headerGroups,
      getAllColumns: () => columnControllers,
      getColumn: (id) => columnMap.get(id),
      getRowModel: () => ({ rows }),
      getFilteredRowModel: () => ({ rows: allFilteredRows }),
      getFilteredSelectedRowModel: () => ({ rows: selectedRows }),
      getIsAllPageRowsSelected: () => rows.length > 0 && rows.every((r) => r.getIsSelected()),
      getIsSomePageRowsSelected: () =>
        rows.some((r) => r.getIsSelected()) && !rows.every((r) => r.getIsSelected()),
      toggleAllPageRowsSelected: (val) => {
        setRowSelection((prev) => {
          const next = { ...prev };
          const target = val !== undefined ? val : !rows.every((r) => r.getIsSelected());
          rows.forEach((r) => {
            next[r.id] = target;
          });
          return next;
        });
      },
      resetColumnFilters: () => setColumnFilters([]),
      setGlobalFilter,
      setPageSize: (size) => setPagination((prev) => ({ ...prev, pageSize: size, pageIndex: 0 })),
      setPageIndex: (index) =>
        setPagination((prev) => ({
          ...prev,
          pageIndex: Math.max(0, Math.min(index, pageCount - 1)),
        })),
      getPageCount: () => pageCount,
      previousPage: () =>
        setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, prev.pageIndex - 1) })),
      nextPage: () =>
        setPagination((prev) => ({
          ...prev,
          pageIndex: Math.min(pageCount - 1, prev.pageIndex + 1),
        })),
      getCanPreviousPage: () => pagination.pageIndex > 0,
      getCanNextPage: () => pagination.pageIndex < pageCount - 1,
    }),
    [
      tableState,
      headerGroups,
      columnControllers,
      columnMap,
      rows,
      allFilteredRows,
      selectedRows,
      pageCount,
      pagination.pageIndex,
      setColumnFilters,
      setGlobalFilter,
    ],
  );

  tableRef.current = table;
  return table;
}
