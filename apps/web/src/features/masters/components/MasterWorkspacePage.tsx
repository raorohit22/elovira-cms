/**
 * @fileoverview Standardized Reusable Workspace Shell for Enterprise Master Catalogs
 * @module features/masters/components/MasterWorkspacePage
 */

import { useMemo, useState, type ReactNode } from 'react';
import {
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  Badge,
  Button,
  DataTable,
} from '@elovira/ui';
import { Archive, CheckCircle2, Download, PauseCircle, Plus, Upload } from 'lucide-react';
import type { MasterLifecycleStatus, MasterRegistryEntry } from '@elovira/contracts';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermissions } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';

export type MasterStatusFilter = 'ALL' | MasterLifecycleStatus;

export interface MasterWorkspacePageProps<TData extends { status?: string }> {
  title: string;
  categoryLabel: string;
  description: string;
  entry?: MasterRegistryEntry;
  data: TData[];
  columns: ColumnDef<typeof stockFeatures, TData>[];
  isLoading?: boolean;
  onAdd?: () => void;
  addLabel?: string;
  onExportCsv?: () => void;
  onOpenImport?: () => void;
  onBulkStatus?: (status: MasterLifecycleStatus) => Promise<void> | void;
  selectedCount?: number;
  onClearSelection?: () => void;
  extraToolbarControls?: ReactNode;
  children?: ReactNode;
}

const STATUS_TABS: readonly { value: MasterStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Archived', label: 'Archived' },
];

export function MasterWorkspacePage<TData extends { status?: string }>({
  title,
  categoryLabel,
  description,
  entry,
  data,
  columns,
  onAdd,
  addLabel = 'New Record',
  onExportCsv,
  onOpenImport,
  onBulkStatus,
  selectedCount = 0,
  onClearSelection,
  extraToolbarControls,
  children,
}: MasterWorkspacePageProps<TData>) {
  const { user, canAny } = usePermissions();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<MasterStatusFilter>('ALL');

  const isSuper = Boolean(user?.isSuperAdmin);
  const canCreate = isSuper || !entry?.permissions.create.length || canAny(entry.permissions.create);
  const canExchange = isSuper || !entry?.permissions.importExport.length || canAny(entry.permissions.importExport);

  const filteredData = useMemo(() => {
    if (statusFilter === 'ALL') return data;
    return data.filter((row) => String(row.status || 'Active').toLowerCase() === statusFilter.toLowerCase());
  }, [data, statusFilter]);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title={title}
        breadcrumb={[{ title: 'Masters', path: '/masters' }, { title: categoryLabel }, { title }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {entry?.tenantScope === 'PLATFORM_SHARED' && (
              <Badge variant="outline" className="text-[11px] font-medium">
                Platform Shared Baseline
              </Badge>
            )}
            {onExportCsv && canExchange && (
              <Button type="button" variant="outline" size="sm" onClick={onExportCsv} className="gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
            )}
            {onOpenImport && canExchange && entry?.operations.includes('import') && (
              <Button type="button" variant="outline" size="sm" onClick={onOpenImport} className="gap-1.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                Import CSV
              </Button>
            )}
            {onAdd && canCreate && (
              <Button type="button" size="sm" onClick={onAdd} className="gap-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                {addLabel}
              </Button>
            )}
          </div>
        }
      />

      <p className="text-xs text-muted-foreground -mt-2">{description}</p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-md border bg-muted/40 p-0.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-medium transition-colors',
                statusFilter === tab.value
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {extraToolbarControls}
          {selectedCount > 0 && onBulkStatus && (
            <div className="flex items-center gap-1.5 rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1">
              <span className="text-xs font-medium text-primary">{selectedCount} selected</span>
              <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1" onClick={() => onBulkStatus('Active')}>
                <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Activate
              </Button>
              <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1" onClick={() => onBulkStatus('Inactive')}>
                <PauseCircle className="h-3 w-3 text-amber-600" /> Deactivate
              </Button>
              <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1" onClick={() => onBulkStatus('Archived')}>
                <Archive className="h-3 w-3 text-muted-foreground" /> Archive
              </Button>
              {onClearSelection && (
                <button type="button" onClick={onClearSelection} className="text-[11px] text-muted-foreground hover:underline ml-1">
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <DataTable
        tableName={<span className="text-xs font-semibold text-foreground">{title} ({filteredData.length})</span>}
        columns={columns}
        data={filteredData}
        sorting={sorting}
        setSorting={setSorting}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        tableClassName="min-w-full"
      />

      {children}
    </div>
  );
}
