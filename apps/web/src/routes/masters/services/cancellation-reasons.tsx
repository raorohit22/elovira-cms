import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const CANCELLATION_REASON_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'code', label: 'Reason Code', kind: 'text', uppercase: true, disableOnEdit: true, placeholder: 'e.g. PATIENT_CONFLICT', colSpan: 1 },
  {
    name: 'appliesTo',
    label: 'Applies To',
    kind: 'select',
    defaultValue: 'APPOINTMENT',
    options: [
      { value: 'APPOINTMENT', label: 'Appointment' },
      { value: 'INVOICE', label: 'Invoice / Billing' },
      { value: 'ORDER', label: 'Lab / Radiology Order' },
      { value: 'ALL', label: 'All Workflows' },
    ],
    colSpan: 1,
  },
  { name: 'reason', label: 'Cancellation Reason', kind: 'text', required: true, placeholder: 'e.g. Patient schedule conflict', colSpan: 2 },
  { name: 'isRequired', label: 'Require Mandatory Justification Notes', kind: 'switch', defaultValue: true, colSpan: 2 },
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
];

export default function CancellationReasonsMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="cancellation-reasons"
      endpoint="/masters/domain/cancellation-reasons"
      title="Cancellation Reasons"
      singularName="Cancellation Reason"
      categoryLabel="Service Masters"
      description="Standardized cancellation and no-show reasons tracked across appointments and orders."
      fields={CANCELLATION_REASON_FIELDS}
      displayColumns={[
        { key: 'code', title: 'Code', mono: true },
        { key: 'reason', title: 'Reason' },
        { key: 'appliesTo', title: 'Applies To' },
        { key: 'isRequired', title: 'Notes Required', formatter: (v) => (v ? 'Yes' : 'No') },
      ]}
    />
  );
}
