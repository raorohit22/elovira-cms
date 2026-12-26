import { useMemo } from 'react';
import type { UomMasterItem } from '@elovira/contracts';
import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';
import { useMasterDomainList, useMasterLookup } from '@/lib/hooks/use-masters';

export default function LabTestsMasterPage() {
  const { data: categories = [] } = useMasterLookup('LAB_TEST_CATEGORIES', { activeOnly: true });
  const { data: specimens = [] } = useMasterLookup('SPECIMEN_TYPES', { activeOnly: true });
  const { data: uoms = [] } = useMasterDomainList<UomMasterItem>('uoms', '/masters/domain/uoms');

  const fields = useMemo<MasterFieldSchema[]>(() => {
    const catOpts = categories.map((c) => ({ value: c.code, label: c.label }));
    const specOpts = specimens.map((s) => ({ value: s.code, label: s.label }));
    const uomOpts = uoms.filter((u) => u.isActive).map((u) => ({ value: u.uomCode, label: `${u.uomName} (${u.uomCode})` }));

    return [
      { name: 'testCode', label: 'Test Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. CBC-DIFF', colSpan: 1 },
      { name: 'testName', label: 'Test Name', kind: 'text', required: true, placeholder: 'e.g. Complete Blood Count', colSpan: 1 },
      {
        name: 'testCategoryCode',
        label: 'Category',
        kind: catOpts.length ? 'select' : 'text',
        defaultValue: catOpts[0]?.value || 'HEMATOLOGY',
        options: catOpts,
        colSpan: 1,
      },
      {
        name: 'specimenTypeCode',
        label: 'Specimen Type',
        kind: specOpts.length ? 'select' : 'text',
        defaultValue: specOpts[0]?.value || 'BLOOD',
        options: specOpts,
        colSpan: 1,
      },
      {
        name: 'uomCode',
        label: 'Result Unit (UOM)',
        kind: uomOpts.length ? 'select' : 'text',
        options: uomOpts,
        placeholder: 'e.g. g/dL',
        colSpan: 1,
      },
      { name: 'normalRangeText', label: 'Default Reference Text', kind: 'text', placeholder: 'e.g. 12.0 - 16.5 g/dL', colSpan: 1 },
      { name: 'price', label: 'Standard Price', kind: 'number', required: true, defaultValue: 0, min: 0, step: '0.01', colSpan: 1 },
      { name: 'turnaroundHours', label: 'Turnaround (Hours)', kind: 'number', defaultValue: 24, min: 1, colSpan: 1 },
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
      { name: 'description', label: 'Methodology / Notes', kind: 'textarea', placeholder: 'Analyzer or preparation instructions...', colSpan: 2 },
    ];
  }, [categories, specimens, uoms]);

  return (
    <DomainMasterCrudPage
      masterKey="lab-tests"
      endpoint="/clinic/lab/tests"
      extraInvalidateKeys={[['lab-tests']]}
      title="Lab Tests Catalog"
      singularName="Lab Test"
      categoryLabel="Laboratory Masters"
      description="Diagnostic laboratory test definitions, specimen requirements, turnaround SLAs, and tariff pricing."
      fields={fields}
      displayColumns={[
        { key: 'testCode', title: 'Test Code', mono: true },
        { key: 'testName', title: 'Test Name' },
        { key: 'category', title: 'Category' },
        { key: 'specimenType', title: 'Specimen' },
        { key: 'uomCode', title: 'Unit', mono: true },
        { key: 'price', title: 'Price', formatter: (v) => `$${Number(v || 0).toFixed(2)}` },
        { key: 'turnaroundHours', title: 'TAT', formatter: (v) => `${Number(v || 24)}h` },
      ]}
      mapFormToPayload={(vals) => ({
        ...vals,
        category: vals.testCategoryCode,
        specimenType: vals.specimenTypeCode,
        units: vals.uomCode,
      })}
    />
  );
}
