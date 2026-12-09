/**
 * @file LanguagesTableView.tsx
 * @description Live Multilingual Registry & Translation Dictionary Editor wired to `/localization`.
 *
 * @module features/settings/components/website/language/LanguagesTableView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, Trash2, Globe, BookOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import { useEnterpriseContext } from "@/store/enterprise-context";
import { LanguageModal } from "./LanguageModal";

interface ApiLocaleRecord {
  code: string;
  name: string;
  isRtl: boolean;
  currencyCode: string;
  dateFormat: string;
  isDefault: boolean;
}

export const LanguagesTableView: React.FC = () => {
  const queryClient = useQueryClient();
  const { activeLocale, setActiveLocale, refreshDictionary } = useEnterpriseContext();

  const { data: locales = [] } = useQuery<ApiLocaleRecord[]>({
    queryKey: ["localization-locales"],
    queryFn: () => apiClient.get<ApiLocaleRecord[]>("/localization/locales"),
  });

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  const [ns, setNs] = useState("nav");
  const [tKey, setTKey] = useState("welcome_banner");
  const [tEn, setTEn] = useState("Welcome to Elovira CMS");
  const [tEs, setTEs] = useState("Bienvenido a Elovira CMS");
  const [tAr, setTAr] = useState("مرحبا بكم في نظام إلوفيرا");
  const [tMsg, setTMsg] = useState("");

  const registerMutation = useMutation({
    mutationFn: (payload: { name: string; code: string; isRtl: boolean }) =>
      apiClient.post("/localization/locales", {
        code: payload.code,
        name: payload.name,
        isRtl: payload.isRtl,
        currencyCode: payload.isRtl ? "SAR" : payload.code.startsWith("es") ? "EUR" : "USD",
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["localization-locales"] }),
  });

  const setDefaultMutation = useMutation({
    mutationFn: (code: string) => apiClient.patch(`/localization/locales/${encodeURIComponent(code)}/default`, {}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["localization-locales"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (code: string) => apiClient.delete(`/localization/locales/${encodeURIComponent(code)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["localization-locales"] });
      setDeletingCode(null);
    },
  });

  const saveTranslationMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/localization/translations", {
        namespace: ns,
        key: tKey,
        values: { "en-US": tEn, "es-ES": tEs, "ar-SA": tAr },
      }),
    onSuccess: async () => {
      await refreshDictionary();
      setTMsg(`Saved translation '${ns}.${tKey}' across locales.`);
    },
  });

  const columnHelper = createColumnHelper<typeof stockFeatures, ApiLocaleRecord>();
  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Language" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium">{row.original.name}</span>
            {row.original.isDefault && <Badge variant="default" className="text-[10px]">Default</Badge>}
            {activeLocale === row.original.code && <Badge variant="secondary" className="text-[10px]">Active UI</Badge>}
          </div>
        ),
      }),
      columnHelper.accessor("code", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Locale Code" />,
        cell: (info) => <code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{info.getValue()}</code>,
      }),
      columnHelper.accessor("isRtl", {
        header: "RTL Layout",
        cell: ({ row }) => (
          <Switch
            checked={row.original.isRtl}
            onCheckedChange={(checked) =>
              registerMutation.mutate({ code: row.original.code, name: row.original.name, isRtl: checked })
            }
          />
        ),
      }),
      columnHelper.display({
        id: "switchUi",
        header: "Apply UI",
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void setActiveLocale(row.original.code, row.original.isRtl)}
            className="h-7 text-[11px]"
          >
            {activeLocale === row.original.code ? <><Check className="h-3 w-3 mr-1" /> Applied</> : "Use Locale"}
          </Button>
        ),
      }),
      columnHelper.display({
        id: "defaultLocale",
        header: "Default",
        cell: ({ row }) => (
          <Switch checked={row.original.isDefault} onCheckedChange={() => setDefaultMutation.mutate(row.original.code)} />
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setDeletingCode(row.original.code)}
            disabled={row.original.isDefault}
          >
            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
          </Button>
        ),
      }),
    ],
    [activeLocale, columnHelper, registerMutation, setActiveLocale, setDefaultMutation],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h6 className="text-sm font-semibold">Multilingual Languages & RTL Direction</h6>
          <p className="text-xs text-muted-foreground">Manage PostgreSQL locales, RTL layout alignment, and live translations</p>
        </div>
        <Button size="sm" onClick={() => setIsModalOpen(true)} className="bg-primary text-white text-xs h-8">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Language
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={locales}
        tableName="Configured Locales"
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />

      <div className="rounded-xs border border-slate-200 dark:border-slate-800 p-3 space-y-2 bg-slate-50/40 dark:bg-slate-900/40">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <BookOpen className="h-3.5 w-3.5 text-primary" /> Custom UI & Clinical Dictionary Entry
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          <Input value={ns} onChange={(e) => setNs(e.target.value)} placeholder="Namespace" className="h-8 text-xs" />
          <Input value={tKey} onChange={(e) => setTKey(e.target.value)} placeholder="Key" className="h-8 text-xs font-mono" />
          <Input value={tEn} onChange={(e) => setTEn(e.target.value)} placeholder="en-US text" className="h-8 text-xs" />
          <Input value={tEs} onChange={(e) => setTEs(e.target.value)} placeholder="es-ES text" className="h-8 text-xs" />
          <Input value={tAr} onChange={(e) => setTAr(e.target.value)} placeholder="ar-SA text" dir="rtl" className="h-8 text-xs" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-600">{tMsg}</span>
          <Button type="button" size="sm" onClick={() => saveTranslationMutation.mutate()} className="h-7 text-xs bg-primary text-white">
            Save Translation Key
          </Button>
        </div>
      </div>

      <LanguageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={(data) => registerMutation.mutate(data)}
        item={null}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingCode)}
        onClose={() => setDeletingCode(null)}
        onConfirm={() => deletingCode && deleteMutation.mutate(deletingCode)}
        title="Delete Locale"
        description={`Delete locale '${deletingCode || ""}'?`}
      />
    </div>
  );
};
