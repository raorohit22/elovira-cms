/**
 * @file BanIpAddressSettingsView.tsx
 * @description IP blocklist CRUD table backed strictly by `/security-ops/ip-rules`.
 *
 * @module features/settings/components/ban-ip/BanIpAddressSettingsView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  Button,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Edit2, MoreVertical, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import type { BanIpItem } from "../../types/settings";
import { BanIpModal } from "./BanIpModal";

interface ApiIpRule {
  id: string;
  ipAddress: string;
  reason?: string;
  action: "block" | "allow";
  createdAt?: string;
}

const columnHelper = createColumnHelper<typeof stockFeatures, BanIpItem>();

export const BanIpAddressSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const { data: apiRules = [] } = useQuery<ApiIpRule[]>({
    queryKey: ["security-ops", "ip-rules"],
    queryFn: () => apiClient.get<ApiIpRule[]>("/security-ops/ip-rules"),
    staleTime: 30_000,
  });

  const bannedIps = useMemo<BanIpItem[]>(
    () =>
      apiRules.map((r) => ({
        id: r.id,
        ipAddress: r.ipAddress,
        reason: r.reason || "Blocked IP",
        createdOn: r.createdAt
          ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(
              new Date(r.createdAt),
            )
          : "—",
      })),
    [apiRules],
  );

  const saveMutation = useMutation({
    mutationFn: ({ data, id }: { data: { ipAddress: string; reason: string }; id?: string }) =>
      id
        ? apiClient.patch(`/security-ops/ip-rules/${id}`, { ...data, action: "block" })
        : apiClient.post("/security-ops/ip-rules", { ...data, action: "block" }),
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: ["security-ops", "ip-rules"] });
      toast.success(vars.id ? "IP rule updated" : "IP rule added");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to save IP rule"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/security-ops/ip-rules/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["security-ops", "ip-rules"] });
      setDeletingItem(null);
      toast.success("IP rule removed");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to remove IP rule"),
  });

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BanIpItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<BanIpItem | null>(null);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("ipAddress", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="IP Address" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                {row.original.ipAddress}
              </span>
            </div>
          ),
          meta: { className: "w-[180px]" },
        }),
        columnHelper.accessor("reason", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Reason" />,
          cell: ({ row }) => (
            <span className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{row.original.reason}</span>
          ),
          meta: { className: "min-w-[280px]" },
        }),
        columnHelper.accessor("createdOn", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Created On" />,
          cell: ({ row }) => (
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{row.original.createdOn}</span>
          ),
          meta: { className: "w-[160px]" },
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
      ] as unknown as ColumnDef<typeof stockFeatures, BanIpItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Blacklisted IP Addresses</span>}
        columns={columns}
        data={bannedIps}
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
            <Plus className="w-3.5 h-3.5" /> New IP Address
          </Button>
        }
      />
      <BanIpModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={(data, id) => saveMutation.mutate({ data, id })}
        item={editingItem}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        title="Delete Confirmation"
        description="Are you sure want to delete this banned IP record?"
      />
    </div>
  );
};
