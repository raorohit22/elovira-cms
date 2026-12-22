/**
 * @file CurrenciesTableView.tsx
 * @description Multi-currency table backed live by `/localization/currencies` PostgreSQL repository.
 *
 * @module features/settings/components/finance/currencies/CurrenciesTableView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from "@elovira/ui";
import { Coins, Edit2, MoreVertical, Plus, Trash2 } from "lucide-react";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import type { CurrencyItem } from "../../../types/settings";
import { CurrencyModal } from "./CurrencyModal";
import { formatStatusText } from "@/lib/display-labels";

interface ApiCurrencyRecord {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  rateToBase: number;
  isDefault?: boolean;
  isActive?: boolean;
}

const columnHelper = createColumnHelper<typeof stockFeatures, CurrencyItem>();

export const CurrenciesTableView: React.FC = () => {
  const qc = useQueryClient();
  const { data: apiCurrencies = [] } = useQuery<ApiCurrencyRecord[]>({
    queryKey: ["localization-currencies"],
    queryFn: () => apiClient.get<ApiCurrencyRecord[]>("/localization/currencies"),
  });

  const currencies = useMemo<CurrencyItem[]>(
    () =>
      apiCurrencies.map((c) => ({
        id: c.code,
        name: c.name,
        code: c.code,
        symbol: c.symbol,
        exchangeRate: String(c.rateToBase),
        isDefault: Boolean(c.isDefault || c.code === "USD"),
        status: c.isActive === false ? "Inactive" : "Active",
      })),
    [apiCurrencies],
  );

  const upsertMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      code: string;
      symbol: string;
      exchangeRate: string;
      isDefault: boolean;
      status: "Active" | "Inactive";
    }) =>
      apiClient.post("/localization/currencies", {
        code: payload.code.toUpperCase(),
        name: payload.name,
        symbol: payload.symbol,
        decimalPlaces: payload.code.toUpperCase() === "JPY" ? 0 : 2,
        rateToBase: Number.parseFloat(payload.exchangeRate) || 1,
        isDefault: payload.isDefault,
        isActive: payload.status === "Active",
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["localization-currencies"] });
      toast.success("Currency saved to PostgreSQL");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to save currency"),
  });

  const deleteMutation = useMutation({
    mutationFn: (code: string) => apiClient.delete(`/localization/currencies/${encodeURIComponent(code)}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["localization-currencies"] });
      setDeletingItem(null);
      toast.success("Currency deleted");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to delete currency"),
  });

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CurrencyItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CurrencyItem | null>(null);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("name", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Currency" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Coins className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">{row.original.name}</span>
              {row.original.isDefault && (
                <Badge variant="outline" className="border-primary/30 text-primary bg-primary/10 text-[10px] px-1.5 py-0 rounded-xs">
                  Default
                </Badge>
              )}
            </div>
          ),
          meta: { className: "min-w-[180px]" },
        }),
        columnHelper.accessor("code", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Code" />,
          cell: ({ row }) => <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">{row.original.code}</span>,
          meta: { className: "w-[120px]" },
        }),
        columnHelper.accessor("symbol", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Symbol" />,
          cell: ({ row }) => <span className="font-semibold text-xs text-slate-900 dark:text-white">{row.original.symbol}</span>,
          meta: { className: "w-[120px]" },
        }),
        columnHelper.accessor("exchangeRate", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Exchange Rate" />,
          cell: ({ row }) => <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{row.original.exchangeRate}</span>,
          meta: { className: "w-[140px]" },
        }),
        columnHelper.accessor("status", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
          cell: ({ row }) => {
            const isActive = String(row.original.status || "").toLowerCase() === "active";
            return (
              <Badge
                variant="outline"
                className={
                  isActive
                    ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs px-2 py-0.5 rounded-xs"
                    : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs px-2 py-0.5 rounded-xs"
                }
              >
                {formatStatusText(row.original.status)}
              </Badge>
            );
          },
          meta: { className: "w-[120px]" },
        }),
        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => (
            <div className="flex justify-end pr-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 p-0 rounded-xs border border-slate-200 dark:border-slate-700" aria-label="Actions">
                    <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 rounded-xs">
                  <DropdownMenuItem
                    onClick={() => {
                      setEditingItem(row.original);
                      setIsModalOpen(true);
                    }}
                    className="cursor-pointer gap-2 text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeletingItem(row.original)}
                    className="cursor-pointer gap-2 text-xs text-rose-600 focus:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ),
          meta: { className: "w-[80px] text-right" },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, CurrencyItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Currencies</span>}
        columns={columns}
        data={currencies}
        sorting={sorting}
        setSorting={setSorting}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        tableClassName="min-w-full"
        extraActions={
          <Button
            size="sm"
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> New Currency
          </Button>
        }
      />
      <CurrencyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={(data) => upsertMutation.mutate(data)}
        item={editingItem}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.code)}
        title="Delete Confirmation"
        description={`Are you sure want to delete currency ${deletingItem?.code}?`}
      />
    </div>
  );
};
