/**
 * @file TaxRatesTableView.tsx
 * @description Regional GST/VAT tax rules table wired to PostgreSQL `/regional/tax-rules`.
 * @module features/settings/components/finance/tax-rates/TaxRatesTableView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit2, MoreVertical, Percent, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  stockFeatures,
  type ColumnFiltersState,
  type SortingState,
} from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import { useTaxRules, type RegionalTaxRule } from "@/lib/hooks/use-billing";
import { TaxRateModal, type TaxRuleFormItem } from "./TaxRateModal";

interface TaxRowItem {
  id: string;
  ruleName: string;
  countryCode: string;
  taxType: string;
  rateDisplay: string;
  ratePercent: string;
  hsnSacCode: string;
  isInterState: boolean;
  createdOn: string;
}

export const TaxRatesTableView: React.FC = () => {
  const qc = useQueryClient();
  const { data: apiRules = [] } = useTaxRules();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TaxRuleFormItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<TaxRowItem | null>(null);

  const taxRows: TaxRowItem[] = useMemo(
    () =>
      apiRules.map((r: RegionalTaxRule) => {
        const pct = r.rate <= 1 ? r.rate * 100 : r.rate;
        const pctStr = Number(pct.toFixed(2)).toString();
        return {
          id: r.id,
          ruleName: r.ruleName,
          countryCode: r.countryCode,
          taxType: r.taxType,
          rateDisplay: `${pctStr}%`,
          ratePercent: pctStr,
          hsnSacCode: r.hsnSacCode || "-",
          isInterState: r.isInterState,
          createdOn: new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(new Date(r.createdAt)),
        };
      }),
    [apiRules],
  );

  const saveMutation = useMutation({
    mutationFn: async ({ data, id }: { data: TaxRuleFormItem; id?: string }) => {
      const rateDecimal = Math.round((parseFloat(data.ratePercent) / 100) * 10000) / 10000;
      const body = {
        ruleName: data.ruleName,
        countryCode: data.countryCode,
        taxType: data.taxType,
        rate: rateDecimal,
        isInterState: data.isInterState,
        hsnSacCode: data.hsnSacCode || undefined,
      };
      return id
        ? apiClient.patch(`/regional/tax-rules/${id}`, body)
        : apiClient.post("/regional/tax-rules", body);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["regional", "tax-rules"] });
      toast.success("Regional tax rule saved");
    },
    onError: () => toast.error("Failed to save regional tax rule"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/regional/tax-rules/${id}`),
    onSuccess: () => {
      setDeletingItem(null);
      qc.invalidateQueries({ queryKey: ["regional", "tax-rules"] });
      toast.success("Regional tax rule deleted");
    },
  });

  const columnHelper = createColumnHelper<typeof stockFeatures, TaxRowItem>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("ruleName", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Tax Rule" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Percent className="w-3.5 h-3.5 text-primary shrink-0" />
            <div>
              <span className="font-medium text-slate-800 dark:text-slate-200 block">
                {row.original.ruleName}
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {row.original.countryCode} &bull; {row.original.taxType} &bull; HSN/SAC {row.original.hsnSacCode}
              </span>
            </div>
          </div>
        ),
        meta: { className: "min-w-[220px]" },
      }),
      columnHelper.accessor("rateDisplay", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Rate" />,
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            {row.original.rateDisplay}
          </span>
        ),
        meta: { className: "w-[110px]" },
      }),
      columnHelper.accessor("createdOn", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created On" />,
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">{row.original.createdOn}</span>
        ),
        meta: { className: "w-[140px]" },
      }),
      columnHelper.accessor("isInterState", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Scope" />,
        cell: ({ row }) => (
          <Badge variant="outline" className="text-xs px-2 py-0.5 rounded-xs">
            {row.original.isInterState ? "Inter-State" : "Standard"}
          </Badge>
        ),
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
                    setEditingItem({
                      id: row.original.id,
                      ruleName: row.original.ruleName,
                      countryCode: row.original.countryCode,
                      taxType: row.original.taxType,
                      ratePercent: row.original.ratePercent,
                      hsnSacCode: row.original.hsnSacCode === "-" ? "" : row.original.hsnSacCode,
                      isInterState: row.original.isInterState,
                    });
                    setIsModalOpen(true);
                  }}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setDeletingItem(row.original)}
                  className="cursor-pointer gap-2 text-xs text-rose-600 focus:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: { className: "w-[80px] text-right" },
      }),
    ],
    [columnHelper],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Configured Regional GST &amp; Tax Rules</span>}
        columns={columns as never}
        data={taxRows}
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
            <Plus className="w-3.5 h-3.5" />
            Add Tax Rate
          </Button>
        }
      />

      <TaxRateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={async (data, id) => {
          await saveMutation.mutateAsync({ data, id });
        }}
        item={editingItem}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        title="Delete Confirmation"
        description="Are you sure you want to delete this regional tax rule?"
      />
    </div>
  );
};
