import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const EXPENSE_CAT_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'code', label: 'Category Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. CONSUMABLES', colSpan: 1 },
  { name: 'name', label: 'Category Name', kind: 'text', required: true, placeholder: 'e.g. Medical Consumables', colSpan: 1 },
  { name: 'glAccountCode', label: 'GL Account Code', kind: 'text', uppercase: true, placeholder: 'e.g. 5120-MED', colSpan: 1 },
  {
    name: 'status',
    label: 'Status',
    kind: 'select',
    defaultValue: 'Active',
    options: [
      { value: 'Active', label: 'Active' },
      { value: 'Inactive', label: 'Inactive' },
    ],
    colSpan: 1,
  },
  { name: 'description', label: 'Description', kind: 'textarea', placeholder: 'Expense claim classification guidance...', colSpan: 2 },
];

export default function ExpenseCategoriesMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="expense-categories"
      endpoint="/masters/domain/expense-categories"
      extraInvalidateKeys={[['clinic-expense-categories']]}
      title="Expense Categories"
      singularName="Expense Category"
      categoryLabel="Financial Masters"
      description="Normalized operational expense classifications and chart-of-accounts mapping."
      fields={EXPENSE_CAT_FIELDS}
      displayColumns={[
        { key: 'code', title: 'Code', mono: true },
        { key: 'name', title: 'Category Name' },
        { key: 'glAccountCode', title: 'GL Account', mono: true },
        { key: 'description', title: 'Description' },
      ]}
    />
  );
}
