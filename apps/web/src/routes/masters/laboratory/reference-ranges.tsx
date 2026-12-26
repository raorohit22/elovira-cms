import { useMemo } from 'react';
import type { UomMasterItem } from '@elovira/contracts';
import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';
import { useLabTestsMaster, useMasterDomainList } from '@/lib/hooks/use-masters';

export default function LabReferenceRangesMasterPage() {
  const { data: tests = [] } = useLabTestsMaster();
  const { data: uoms = [] } = useMasterDomainList<UomMasterItem>('uoms', '/masters/domain/uoms');

  const fields = useMemo<MasterFieldSchema[]>(() => {
    const testOpts = tests.map((t) => ({ value: t.id, label: `${t.testName} (${t.testCode})` }));
    const unitOpts = uoms.filter((u) => u.isActive).map((u) => ({ value: u.uomCode, label: `${u.uomName} (${u.uomCode})` }));
    return [
      { name: 'labTestId', label: 'Laboratory Test', kind: 'select', required: true, options: testOpts, colSpan: 2 },
      { name: 'ageGroup', label: 'Age Group', kind: 'text', required: true, uppercase: true, defaultValue: 'ADULT', placeholder: 'ADULT / PEDIATRIC / NEONATE', colSpan: 1 },
      {
        name: 'sex',
        label: 'Biological Sex',
        kind: 'select',
        required: true,
        defaultValue: 'ANY',
        options: [
          { value: 'ANY', label: 'Any' },
          { value: 'MALE', label: 'Male' },
          { value: 'FEMALE', label: 'Female' },
        ],
        colSpan: 1,
      },
      { name: 'minAgeYears', label: 'Min Age (Yrs)', kind: 'number', min: 0, colSpan: 1 },
      { name: 'maxAgeYears', label: 'Max Age (Yrs)', kind: 'number', min: 0, colSpan: 1 },
      { name: 'minValue', label: 'Normal Low', kind: 'number', step: '0.01', colSpan: 1 },
      { name: 'maxValue', label: 'Normal High', kind: 'number', step: '0.01', colSpan: 1 },
      { name: 'criticalLow', label: 'Critical Panic Low', kind: 'number', step: '0.01', colSpan: 1 },
      { name: 'criticalHigh', label: 'Critical Panic High', kind: 'number', step: '0.01', colSpan: 1 },
      {
        name: 'unit',
        label: 'Unit',
        kind: unitOpts.length ? 'select' : 'text',
        options: unitOpts,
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
      { name: 'referenceText', label: 'Qualitative / Interpretive Text', kind: 'text', placeholder: 'Optional narrative range', colSpan: 2 },
    ];
  }, [tests, uoms]);

  return (
    <DomainMasterCrudPage
      masterKey="reference-ranges"
      endpoint="/masters/domain/reference-ranges"
      title="Lab Reference & Normal Ranges"
      singularName="Reference Range"
      categoryLabel="Laboratory Masters"
      description="Age- and sex-stratified normal thresholds and critical panic alert limits linked to lab tests."
      fields={fields}
      displayColumns={[
        { key: 'testName', title: 'Lab Test', formatter: (v, r) => `${String(v || 'Test')} (${String(r.testCode || '')})` },
        { key: 'ageGroup', title: 'Age Group', mono: true },
        { key: 'sex', title: 'Sex', mono: true },
        { key: 'minValue', title: 'Normal Range', formatter: (_v, r) => (r.minValue != null || r.maxValue != null ? `${r.minValue ?? '—'} – ${r.maxValue ?? '—'} ${r.unit ?? ''}` : String(r.referenceText || '—')) },
        { key: 'criticalLow', title: 'Critical Thresholds', formatter: (_v, r) => (r.criticalLow != null || r.criticalHigh != null ? `<${r.criticalLow ?? '—'} / >${r.criticalHigh ?? '—'}` : '—') },
      ]}
    />
  );
}
