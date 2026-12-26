import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const PAYMENT_METHOD_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'code', label: 'Settlement Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. CASH, CREDIT_CARD, UPI', colSpan: 1 },
  { name: 'name', label: 'Display Name', kind: 'text', required: true, placeholder: 'e.g. Credit / Debit Card', colSpan: 1 },
  {
    name: 'methodType',
    label: 'Tender Channel',
    kind: 'select',
    defaultValue: 'GENERAL',
    options: [
      { value: 'CASH', label: 'Cash' },
      { value: 'CARD', label: 'Card Terminal' },
      { value: 'DIGITAL', label: 'UPI / Mobile Money' },
      { value: 'INSURANCE', label: 'Insurance / TPA' },
      { value: 'BANK', label: 'Bank / Wire' },
      { value: 'GENERAL', label: 'General' },
    ],
    colSpan: 1,
  },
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
  { name: 'requiresReference', label: 'Require Transaction / Auth Reference Number', kind: 'switch', defaultValue: false, colSpan: 2 },
  { name: 'description', label: 'Description', kind: 'textarea', placeholder: 'POS settlement instructions...', colSpan: 2 },
];

export default function PaymentMethodsMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="payment-methods"
      endpoint="/masters/domain/payment-methods"
      title="Payment Methods"
      singularName="Payment Method"
      categoryLabel="Financial Masters"
      description="Normalized tender types and billing counter settlement methods."
      fields={PAYMENT_METHOD_FIELDS}
      displayColumns={[
        { key: 'code', title: 'Code', mono: true },
        { key: 'name', title: 'Method Name' },
        { key: 'methodType', title: 'Channel' },
        { key: 'requiresReference', title: 'Ref Required', formatter: (v) => (v ? 'Yes' : 'No') },
      ]}
    />
  );
}
