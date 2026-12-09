/**
 * @file CustomFieldsTableView.tsx
 * @description Live Customization Studio backed by PostgreSQL `/metadata/custom-fields`.
 *
 * @module features/settings/components/app/custom-fields/CustomFieldsTableView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import { CustomFieldModal, type StudioCustomFieldItem } from "./CustomFieldModal";

export const CustomFieldsTableView: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: fields = [] } = useQuery<StudioCustomFieldItem[]>({
    queryKey: ["custom-fields-studio"],
    queryFn: () => apiClient.get<StudioCustomFieldItem[]>("/metadata/custom-fields"),
  });

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StudioCustomFieldItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<StudioCustomFieldItem | null>(null);

  const [simEntity, setSimEntity] = useState("Patient");
  const [simPayload, setSimPayload] = useState("{}");
  const [simResult, setSimResult] = useState<{ isValid: boolean; errors: string[]; sanitizedData: Record<string, unknown> } | null>(null);

  const saveMutation = useMutation({
    mutationFn: async ({ data, id }: { data: Record<string, unknown>; id?: string }) => {
      if (id) {
        return apiClient.patch(`/metadata/custom-fields/${id}`, data);
      }
      return apiClient.post("/metadata/custom-fields", data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["custom-fields-studio"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/metadata/custom-fields/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["custom-fields-studio"] });
      setDeletingItem(null);
    },
  });

  const handleValidateTest = async () => {
    try {
      const parsed = JSON.parse(simPayload || "{}") as Record<string, unknown>;
      const res = await apiClient.post<{ isValid: boolean; errors: string[]; sanitizedData: Record<string, unknown> }>(
        "/metadata/custom-fields/validate",
        { entityType: simEntity, data: parsed },
      );
      setSimResult(res);
    } catch (err) {
      setSimResult({
        isValid: false,
        errors: [err instanceof Error ? err.message : "Invalid JSON payload"],
        sanitizedData: {},
      });
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, StudioCustomFieldItem>();
  const columns = useMemo(
    () => [
      columnHelper.accessor("entityType", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Entity" />,
        cell: (info) => <span className="text-xs font-medium">{info.getValue()}</span>,
      }),
      columnHelper.accessor("label", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Label & Key" />,
        cell: ({ row }) => (
          <div>
            <div className="text-xs font-semibold">{row.original.label}</div>
            <div className="text-[11px] font-mono text-muted-foreground">{row.original.fieldName}</div>
          </div>
        ),
      }),
      columnHelper.accessor("fieldType", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Type" />,
        cell: (info) => <Badge variant="secondary" className="text-[11px] font-normal uppercase">{info.getValue()}</Badge>,
      }),
      columnHelper.accessor("defaultValue", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Default" />,
        cell: (info) => (
          <span className="text-xs text-muted-foreground">
            {info.getValue() !== undefined ? String(info.getValue()) : "—"}
          </span>
        ),
      }),
      columnHelper.accessor("isRequired", {
        header: "Required",
        cell: ({ row }) => (
          <Switch
            checked={row.original.isRequired}
            onCheckedChange={(checked) => saveMutation.mutate({ id: row.original.id, data: { isRequired: checked } })}
          />
        ),
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: ({ row }) => {
          const isActive = (row.original.status || "Active") === "Active";
          return (
            <Badge variant={isActive ? "default" : "destructive"} className="text-[11px] rounded-xs">
              {row.original.status || "Active"}
            </Badge>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-xs"><MoreVertical className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 rounded-xs text-xs">
              <DropdownMenuItem onClick={() => { setEditingItem(row.original); setIsModalOpen(true); }} className="gap-2">
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDeletingItem(row.original)} className="gap-2 text-rose-600">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper, saveMutation],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h6 className="text-sm font-semibold">Customization Studio — Entity Schema Fields</h6>
          <p className="text-xs text-muted-foreground">Define persistent JSONB attributes across clinical records</p>
        </div>
        <Button size="sm" onClick={() => { setEditingItem(null); setIsModalOpen(true); }} className="bg-primary text-white text-xs h-8">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Custom Field
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={fields}
        tableName="Custom Attributes"
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />

      <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <FlaskConical className="h-3.5 w-3.5 text-primary" /> Live Schema Validator
          </div>
          <div className="flex items-center gap-2">
            <Input value={simEntity} onChange={(e) => setSimEntity(e.target.value)} className="h-7 w-28 text-xs" placeholder="Patient" />
            <Input value={simPayload} onChange={(e) => setSimPayload(e.target.value)} className="h-7 w-56 text-xs font-mono" placeholder='{"fieldKey": "value"}' />
            <Button type="button" size="sm" variant="outline" onClick={handleValidateTest} className="h-7 text-xs">
              Validate
            </Button>
          </div>
        </div>
        {simResult && (
          <div className={`text-xs p-2 rounded-xs ${simResult.isValid ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            {simResult.isValid
              ? `Valid payload: ${JSON.stringify(simResult.sanitizedData)}`
              : `Errors: ${simResult.errors.join(" | ")}`}
          </div>
        )}
      </div>

      <CustomFieldModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingItem(null); }}
        onSave={(data, id) => saveMutation.mutate({ data, id })}
        item={editingItem}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        title="Delete Custom Field"
        description={`Remove '${deletingItem?.label || ""}' (${deletingItem?.fieldName || ""}) from ${deletingItem?.entityType || ""} schema?`}
      />
    </div>
  );
};
