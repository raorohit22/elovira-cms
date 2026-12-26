import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const INSURER_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'code', label: 'Payer Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. BLUESHIELD', colSpan: 1 },
  { name: 'name', label: 'Provider / TPA Name', kind: 'text', required: true, placeholder: 'e.g. BlueShield Health TPA', colSpan: 1 },
  {
    name: 'payerType',
    label: 'Payer Classification',
    kind: 'select',
    defaultValue: 'PRIVATE_INSURER',
    options: [
      { value: 'PRIVATE_INSURER', label: 'Private Insurer' },
      { value: 'TPA', label: 'Third-Party Administrator (TPA)' },
      { value: 'GOVERNMENT_SCHEME', label: 'Government / Public Scheme' },
      { value: 'CORPORATE', label: 'Corporate Sponsor' },
    ],
    colSpan: 1,
  },
  { name: 'claimTurnaroundDays', label: 'Claim SLA (Days)', kind: 'number', defaultValue: 14, min: 0, colSpan: 1 },
  { name: 'phone', label: 'Helpdesk Phone', kind: 'text', placeholder: '+1-800-555-0199', colSpan: 1 },
  { name: 'email', label: 'Claims Desk Email', kind: 'text', placeholder: 'claims@payer.org', colSpan: 1 },
  { name: 'portalUrl', label: 'Portal URL', kind: 'text', placeholder: 'https://claims.payer.org', colSpan: 1 },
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
  { name: 'coverageNotes', label: 'Coverage & Co-Pay Notes', kind: 'textarea', placeholder: 'Pre-authorization requirements and exclusions...', colSpan: 2 },
];

export default function InsuranceProvidersMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="insurance-providers"
      endpoint="/masters/domain/insurance-providers"
      title="Insurance & TPA Providers"
      singularName="Insurance Provider"
      categoryLabel="Financial Masters"
      description="Accredited insurers, TPAs, and government payers for billing pre-authorization and claims."
      fields={INSURER_FIELDS}
      displayColumns={[
        { key: 'code', title: 'Payer Code', mono: true },
        { key: 'name', title: 'Provider Name' },
        { key: 'payerType', title: 'Type' },
        { key: 'phone', title: 'Phone' },
        { key: 'claimTurnaroundDays', title: 'SLA', formatter: (v) => `${Number(v || 14)}d` },
      ]}
    />
  );
}
