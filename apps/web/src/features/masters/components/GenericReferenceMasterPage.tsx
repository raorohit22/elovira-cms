/**
 * @fileoverview Reusable Generic CRUD Workbench for Reference-Table Backed Masters
 * @module features/masters/components/GenericReferenceMasterPage
 */

import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  Badge,
  Button,
  Checkbox,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from '@elovira/ui';
import { Edit2, Eye, MoreVertical, PauseCircle, CheckCircle2, Trash2 } from 'lucide-react';
import type { MasterLifecycleStatus, MasterLookupOption } from '@elovira/contracts';
import { DeleteConfirmModal } from '@/components/common/DeleteConfirmModal';
import {
  exportMasterCsv,
  useBulkMasterStatusMutation,
  useLookupCrudMutations,
  useMasterLookup,
  useMasterRegistry,
} from '@/lib/hooks/use-masters';
import { MasterCsvImportModal } from './MasterCsvImportModal';
import { MasterRecordFormModal, type MasterFieldSchema } from './MasterRecordFormModal';
import { MasterWorkspacePage } from './MasterWorkspacePage';

export interface GenericReferenceMasterPageProps {
  masterKey: string;
  tableCode: string;
  title: string;
  singularName: string;
  categoryLabel: string;
  description: string;
  parentTableCode?: string;
  parentLabel?: string;
}

const colHelper = createColumnHelper<typeof stockFeatures, MasterLookupOption>();

export function GenericReferenceMasterPage({
  masterKey,
  tableCode,
  title,
  singularName,
  categoryLabel,
  description,
  parentTableCode,
  parentLabel = 'Parent Group',
}: GenericReferenceMasterPageProps) {
  const { data: registry } = useMasterRegistry();
  const entry = useMemo(
    () => registry?.categories.flatMap((g) => g.items).find((i) => i.key === masterKey),
    [registry, masterKey],
  );

  const { data: items = [] } = useMasterLookup(tableCode, { activeOnly: false });
  const { data: parentOptions = [] } = useMasterLookup(parentTableCode || '', {
    activeOnly: true,
    enabled: Boolean(parentTableCode),
  });
  const { upsert, setStatus, remove } = useLookupCrudMutations(tableCode);
  const bulkStatus = useBulkMasterStatusMutation(masterKey);

  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [activeRow, setActiveRow] = useState<MasterLookupOption | null>(null);
  const [deletingRow, setDeletingRow] = useState<MasterLookupOption | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const fields = useMemo<MasterFieldSchema[]>(() => {
    const base: MasterFieldSchema[] = [
      { name: 'code', label: 'Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. CAP_ORAL', colSpan: 1 },
      { name: 'label', label: 'Name / Label', kind: 'text', required: true, placeholder: `Enter ${singularName} name`, colSpan: 1 },
      { name: 'sortOrder', label: 'Display Order', kind: 'number', defaultValue: 0, min: 0, colSpan: 1 },
      {
        name: 'status',
        label: 'Status',
        kind: 'select',
        defaultValue: 'Active',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Inactive', label: 'Inactive' },
          { value: 'Archived', label: 'Archived' },
        ],
        colSpan: 1,
      },
    ];
    if (parentTableCode) {
      base.push({
        name: 'parentCode',
        label: parentLabel,
        kind: 'select',
        options: parentOptions.map((p) => ({ value: p.code, label: `${p.label} (${p.code})` })),
        colSpan: 2,
      });
    } else {
      base.push({ name: 'parentCode', label: 'Parent / Group Code (Optional)', kind: 'text', uppercase: true, placeholder: 'Optional grouping code', colSpan: 2 });
    }
    base.push({ name: 'description', label: 'Description', kind: 'textarea', placeholder: 'Clinical or operational notes...', colSpan: 2 });
    return base;
  }, [parentOptions, parentTableCode, parentLabel, singularName]);

  const toggleSelect = (code: string) => {
    setSelectedCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  const handleBulkStatus = async (status: MasterLifecycleStatus) => {
    try {
      const res = await bulkStatus.mutateAsync({ idsOrCodes: selectedCodes, status });
      toast.success(`Updated ${res.updatedCount} record(s) to ${status}`);
      setSelectedCodes([]);
    } catch (err) {
      toast.error((err as { message?: string })?.message || 'Bulk update failed');
    }
  };

  const handleSave = async (values: Record<string, unknown>) => {
    try {
      await upsert.mutateAsync({
        id: modalMode === 'edit' ? activeRow?.id : undefined,
        code: String(values.code || activeRow?.code || ''),
        label: String(values.label || ''),
        description: String(values.description || ''),
        parentCode: String(values.parentCode || ''),
        sortOrder: Number(values.sortOrder || 0),
        status: (values.status as MasterLifecycleStatus) || 'Active',
      });
      toast.success(modalMode === 'edit' ? `${singularName} updated` : `${singularName} created`);
      setModalMode(null);
      setActiveRow(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || `Failed to save ${singularName.toLowerCase()}`);
    }
  };

  const handleDelete = async () => {
    if (!deletingRow) return;
    try {
      await remove.mutateAsync(deletingRow.id || deletingRow.code);
      toast.success(`${singularName} deleted`);
      setDeletingRow(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || `Cannot delete ${singularName.toLowerCase()}`);
    }
  };

  const columns = useMemo(
    () =>
      [
        colHelper.display({
          id: 'select',
          header: () => <span className="sr-only">Select</span>,
          cell: ({ row }) => (
            <Checkbox
              checked={selectedCodes.includes(row.original.code)}
              onCheckedChange={() => toggleSelect(row.original.code)}
              aria-label={`Select ${row.original.label}`}
            />
          ),
          meta: { className: 'w-[40px]' },
        }),
        colHelper.accessor('code', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Code" />,
          cell: ({ row }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">{row.original.code}</code>,
        }),
        colHelper.accessor('label', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
          cell: ({ row }) => (
            <div>
              <div className="font-medium text-xs text-foreground">{row.original.label}</div>
              {row.original.description && (
                <div className="text-[11px] text-muted-foreground truncate max-w-xs">{row.original.description}</div>
              )}
            </div>
          ),
        }),
        colHelper.accessor('parentCode', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Group" />,
          cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.parentCode || '—'}</span>,
        }),
        colHelper.accessor('sortOrder', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Order" />,
          cell: ({ row }) => <span className="text-xs tabular-nums">{row.original.sortOrder ?? 0}</span>,
        }),
        colHelper.accessor('status', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
          cell: ({ row }) => {
            const st = row.original.status || (row.original.isActive ? 'Active' : 'Inactive');
            return (
              <Badge variant={st === 'Active' ? 'default' : st === 'Inactive' ? 'secondary' : 'outline'} className="text-[11px]">
                {st}
              </Badge>
            );
          },
        }),
        colHelper.display({
          id: 'actions',
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const item = row.original;
            return (
              <div className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.label}`}>
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 text-xs">
                    <DropdownMenuItem onClick={() => { setActiveRow(item); setModalMode('view'); }} className="gap-2">
                      <Eye className="h-3.5 w-3.5" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => { setActiveRow(item); setModalMode('edit'); }} className="gap-2">
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setStatus.mutate({ idOrCode: item.id || item.code, status: item.status === 'Active' ? 'Inactive' : 'Active' })}
                      className="gap-2"
                    >
                      {item.status === 'Active' ? <PauseCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      {item.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDeletingRow(item)} className="gap-2 text-destructive focus:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, MasterLookupOption>[],
    [selectedCodes, setStatus],
  );

  return (
    <MasterWorkspacePage
      title={title}
      categoryLabel={categoryLabel}
      description={description}
      entry={entry}
      data={items}
      columns={columns}
      addLabel={`Add ${singularName}`}
      onAdd={() => { setActiveRow(null); setModalMode('create'); }}
      onExportCsv={() => exportMasterCsv(masterKey)}
      onOpenImport={() => setIsImportOpen(true)}
      onBulkStatus={handleBulkStatus}
      selectedCount={selectedCodes.length}
      onClearSelection={() => setSelectedCodes([])}
    >
      <MasterRecordFormModal
        open={modalMode !== null}
        onOpenChange={(open) => { if (!open) { setModalMode(null); setActiveRow(null); } }}
        mode={modalMode || 'view'}
        title={modalMode === 'create' ? `Add ${singularName}` : modalMode === 'edit' ? `Edit ${singularName}` : `${singularName} Details`}
        fields={fields}
        initialValues={(activeRow as unknown as Record<string, unknown>) || null}
        isSubmitting={upsert.isPending}
        onSubmit={handleSave}
      />
      <MasterCsvImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        masterKey={masterKey}
        masterName={title}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingRow)}
        onClose={() => setDeletingRow(null)}
        onConfirm={handleDelete}
        title={`Delete ${singularName}`}
        description={`Delete "${deletingRow?.label}" (${deletingRow?.code})? Records actively referenced elsewhere will be blocked safely.`}
        isLoading={remove.isPending}
      />
    </MasterWorkspacePage>
  );
}
