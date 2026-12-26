import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const UOM_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'uomCode', label: 'UOM Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. MG, ML, TAB', colSpan: 1 },
  { name: 'uomName', label: 'UOM Name', kind: 'text', required: true, placeholder: 'e.g. Milligrams, Tablets', colSpan: 1 },
  { name: 'isInteger', label: 'Discrete / Whole-Unit Only (Non-Fractional)', kind: 'switch', defaultValue: true, colSpan: 2 },
  {
    name: 'status',
    label: 'Status',
    kind: 'select',
    defaultValue: 'Active',
    options: [
      { value: 'Active', label: 'Active' },
      { value: 'Inactive', label: 'Inactive' },
    ],
    colSpan: 2,
  },
  { name: 'description', label: 'Description', kind: 'textarea', placeholder: 'Measurement context for pharmacy & lab tests...', colSpan: 2 },
];

export default function UomsMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="uoms"
      endpoint="/masters/domain/uoms"
      title="Units of Measurement (UOMs)"
      singularName="UOM"
      categoryLabel="Medical Catalogs"
      description="Standardized clinical and dispensary measurement units used across medications and lab tests."
      fields={UOM_FIELDS}
      displayColumns={[
        { key: 'uomCode', title: 'Code', mono: true },
        { key: 'uomName', title: 'Name' },
        { key: 'isInteger', title: 'Type', formatter: (v) => (v ? 'Discrete Whole' : 'Decimal / Volume') },
        { key: 'description', title: 'Notes' },
      ]}
    />
  );
}
