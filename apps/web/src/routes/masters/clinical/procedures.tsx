import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';

export default function ProceduresMasterPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: specs = [] } = useQuery<Array<{ name?: string }>>({
    queryKey: ['clinic-specializations'],
    queryFn: () => apiClient.get<Array<{ name?: string }>>('/clinic/specializations'),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const fields = useMemo<MasterFieldSchema[]>(() => {
    const specOpts = specs
      .filter((s) => Boolean(s.name))
      .map((s) => ({ value: String(s.name), label: String(s.name) }));

    return [
      { name: 'code', label: 'Procedure Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. PROC-ECG-12', colSpan: 1 },
      { name: 'name', label: 'Procedure Name', kind: 'text', required: true, placeholder: 'e.g. 12-Lead Electrocardiogram', colSpan: 1 },
      {
        name: 'category',
        label: 'Category',
        kind: 'select',
        defaultValue: 'OUTPATIENT',
        options: [
          { value: 'OUTPATIENT', label: 'Outpatient' },
          { value: 'DIAGNOSTIC', label: 'Diagnostic' },
          { value: 'SURGICAL', label: 'Surgical / OT' },
          { value: 'CARDIOLOGY', label: 'Cardiology' },
          { value: 'DENTAL', label: 'Dental' },
        ],
        colSpan: 1,
      },
      { name: 'snomedCptCode', label: 'CPT / SNOMED Code', kind: 'text', placeholder: 'e.g. 93000', colSpan: 1 },
      {
        name: 'specialtyName',
        label: 'Specialty',
        kind: specOpts.length ? 'select' : 'text',
        options: specOpts,
        placeholder: 'e.g. Cardiology',
        colSpan: 1,
      },
      { name: 'defaultDurationMinutes', label: 'Duration (mins)', kind: 'number', defaultValue: 30, min: 1, colSpan: 1 },
      { name: 'basePrice', label: 'Base Price', kind: 'number', defaultValue: 0, min: 0, step: '0.01', colSpan: 1 },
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
      { name: 'description', label: 'Clinical Description', kind: 'textarea', placeholder: 'Protocol summary and equipment notes...', colSpan: 2 },
    ];
  }, [specs]);

  return (
    <DomainMasterCrudPage
      masterKey="procedures"
      endpoint="/masters/domain/procedures"
      title="Clinical Procedures Catalog"
      singularName="Procedure"
      categoryLabel="Clinical Masters"
      description="Reusable clinical and minor surgical procedures with CPT/SNOMED codes, durations, and standard fees."
      fields={fields}
      displayColumns={[
        { key: 'code', title: 'Code', mono: true },
        { key: 'name', title: 'Procedure Name' },
        { key: 'category', title: 'Category' },
        { key: 'snomedCptCode', title: 'CPT / SNOMED', mono: true },
        { key: 'defaultDurationMinutes', title: 'Duration', formatter: (v) => `${Number(v || 30)}m` },
        { key: 'basePrice', title: 'Base Price', formatter: (v) => `$${Number(v || 0).toFixed(2)}` },
      ]}
    />
  );
}
