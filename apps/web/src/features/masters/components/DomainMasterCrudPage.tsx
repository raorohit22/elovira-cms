/**
 * @fileoverview Reusable Declarative CRUD Workbench for Normalized Domain Master Tables
 * @module features/masters/components/DomainMasterCrudPage
 */

import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  Badge,
  Button,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from '@elovira/ui';
import { Edit2, Eye, MoreVertical, Trash2 } from 'lucide-react';
import { DeleteConfirmModal } from '@/components/common/DeleteConfirmModal';
import {
  exportMasterCsv,
  useDomainMasterMutations,
  useMasterDomainList,
  useMasterRegistry,
} from '@/lib/hooks/use-masters';
import { MasterCsvImportModal } from './MasterCsvImportModal';
import { MasterRecordFormModal, type MasterFieldSchema } from './MasterRecordFormModal';
import { MasterWorkspacePage } from './MasterWorkspacePage';

export interface DomainColumnSpec {
  key: string;
  title: string;
  mono?: boolean;
  formatter?: (val: unknown, row: Record<string, unknown>) => string;
}

export interface DomainMasterCrudPageProps {
  masterKey: string;
  endpoint: string;
  title: string;
  singularName: string;
  categoryLabel: string;
  description: string;
  fields: readonly MasterFieldSchema[];
  displayColumns: readonly DomainColumnSpec[];
  extraInvalidateKeys?: readonly (readonly string[])[];
  mapInitialToForm?: (row: Record<string, unknown>) => Record<string, unknown>;
  mapFormToPayload?: (values: Record<string, unknown>) => Record<string, unknown>;
  csvColumnsHint?: string;
}

export function DomainMasterCrudPage({
  masterKey,
  endpoint,
  title,
  singularName,
  categoryLabel,
  description,
  fields,
  displayColumns,
  extraInvalidateKeys = [],
  mapInitialToForm,
  mapFormToPayload,
  csvColumnsHint,
}: DomainMasterCrudPageProps) {
  const { data: registry } = useMasterRegistry();
  const entry = useMemo(
    () => registry?.categories.flatMap((g) => g.items).find((i) => i.key === masterKey),
    [registry, masterKey],
  );

  type DomainRow = Record<string, unknown> & { status?: string };
  const { data: rows = [] } = useMasterDomainList<DomainRow>(masterKey, endpoint);
  const { create, update, remove } = useDomainMasterMutations<Record<string, unknown>>(
    masterKey,
    endpoint,
    extraInvalidateKeys,
  );

  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [activeRow, setActiveRow] = useState<Record<string, unknown> | null>(null);
  const [deletingRow, setDeletingRow] = useState<Record<string, unknown> | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const handleSubmit = async (values: Record<string, unknown>) => {
    const payload = mapFormToPayload ? mapFormToPayload(values) : values;
    try {
      if (modalMode === 'edit' && activeRow?.id) {
        await update.mutateAsync({ id: String(activeRow.id), payload });
        toast.success(`${singularName} updated`);
      } else {
        await create.mutateAsync(payload);
        toast.success(`${singularName} created`);
      }
      setModalMode(null);
      setActiveRow(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || `Failed to save ${singularName.toLowerCase()}`);
    }
  };

  const handleDelete = async () => {
    if (!deletingRow?.id) return;
    try {
      await remove.mutateAsync(String(deletingRow.id));
      toast.success(`${singularName} deleted`);
      setDeletingRow(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || `Cannot delete ${singularName.toLowerCase()}`);
    }
  };

  const columns = useMemo(() => {
    const colHelper = createColumnHelper<typeof stockFeatures, DomainRow>();
    const defs: ColumnDef<typeof stockFeatures, DomainRow>[] = displayColumns.map((col) =>
      colHelper.accessor((row) => String(row[col.key] ?? ''), {
        id: col.key,
        header: ({ column }) => <DataTableColumnHeader column={column} title={col.title} />,
        cell: ({ row }) => {
          const val = row.original[col.key];
          const text = col.formatter ? col.formatter(val, row.original) : String(val ?? '—');
          return col.mono ? (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">{text}</code>
          ) : (
            <span className="text-xs text-foreground">{text}</span>
          );
        },
      }) as unknown as ColumnDef<typeof stockFeatures, DomainRow>,
    );

    defs.push(
      colHelper.accessor((row) => String(row.status || (row.isActive === false ? 'Inactive' : 'Active')), {
        id: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
          const st = String(row.original.status || (row.original.isActive === false ? 'Inactive' : 'Active'));
          return (
            <Badge variant={st === 'Active' ? 'default' : st === 'Inactive' ? 'secondary' : 'outline'} className="text-[11px]">
              {st}
            </Badge>
          );
        },
      }) as unknown as ColumnDef<typeof stockFeatures, DomainRow>,
    );

    defs.push(
      colHelper.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Row actions">
                  <MoreVertical className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36 text-xs">
                <DropdownMenuItem onClick={() => { setActiveRow(row.original); setModalMode('view'); }} className="gap-2">
                  <Eye className="h-3.5 w-3.5" /> View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setActiveRow(row.original); setModalMode('edit'); }} className="gap-2">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeletingRow(row.original)} className="gap-2 text-destructive focus:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      }) as unknown as ColumnDef<typeof stockFeatures, DomainRow>,
    );
    return defs;
  }, [displayColumns]);

  const formInitial = useMemo(
    () => (activeRow ? (mapInitialToForm ? mapInitialToForm(activeRow) : activeRow) : null),
    [activeRow, mapInitialToForm],
  );

  return (
    <MasterWorkspacePage
      title={title}
      categoryLabel={categoryLabel}
      description={description}
      entry={entry}
      data={rows}
      columns={columns}
      addLabel={`Add ${singularName}`}
      onAdd={() => { setActiveRow(null); setModalMode('create'); }}
      onExportCsv={entry?.operations.includes('export') ? () => exportMasterCsv(masterKey) : undefined}
      onOpenImport={entry?.operations.includes('import') ? () => setIsImportOpen(true) : undefined}
    >
      <MasterRecordFormModal
        open={modalMode !== null}
        onOpenChange={(open) => { if (!open) { setModalMode(null); setActiveRow(null); } }}
        mode={modalMode || 'view'}
        title={modalMode === 'create' ? `Add ${singularName}` : modalMode === 'edit' ? `Edit ${singularName}` : `${singularName} Details`}
        fields={fields}
        initialValues={formInitial}
        isSubmitting={create.isPending || update.isPending}
        onSubmit={handleSubmit}
      />
      <MasterCsvImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        masterKey={masterKey}
        masterName={title}
        expectedColumnsHint={csvColumnsHint}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingRow)}
        onClose={() => setDeletingRow(null)}
        onConfirm={handleDelete}
        title={`Delete ${singularName}`}
        description="Remove this master record? Referenced or system baseline items cannot be deleted."
        isLoading={remove.isPending}
      />
    </MasterWorkspacePage>
  );
}
