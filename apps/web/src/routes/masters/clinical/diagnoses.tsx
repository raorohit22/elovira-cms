import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';

const DIAGNOSIS_FIELDS: readonly MasterFieldSchema[] = [
  { name: 'code', label: 'Concept Code', kind: 'text', required: true, uppercase: true, disableOnEdit: true, placeholder: 'e.g. E11.9', colSpan: 1 },
  {
    name: 'systemCode',
    label: 'Code System',
    kind: 'select',
    required: true,
    defaultValue: 'ICD-10',
    options: [
      { value: 'ICD-10', label: 'ICD-10' },
      { value: 'LOINC', label: 'LOINC' },
      { value: 'SNOMED', label: 'SNOMED CT' },
      { value: 'RXNORM', label: 'RxNorm' },
    ],
    colSpan: 1,
  },
  { name: 'displayName', label: 'Clinical Display Name', kind: 'text', required: true, placeholder: 'e.g. Type 2 diabetes mellitus without complications', colSpan: 2 },
  {
    name: 'conceptClass',
    label: 'Concept Class',
    kind: 'select',
    defaultValue: 'DIAGNOSIS',
    options: [
      { value: 'DIAGNOSIS', label: 'Diagnosis' },
      { value: 'SYMPTOM', label: 'Symptom' },
      { value: 'PROCEDURE', label: 'Procedure' },
      { value: 'LAB_OBSERVATION', label: 'Lab Observation' },
      { value: 'MEDICATION', label: 'Medication' },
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
  { name: 'description', label: 'Clinical Notes', kind: 'textarea', placeholder: 'Detailed morbidity classification notes...', colSpan: 2 },
];

export default function DiagnosesMasterPage() {
  return (
    <DomainMasterCrudPage
      masterKey="diagnoses"
      endpoint="/clinic/terminology/concepts"
      title="Diagnoses & Terminology (ICD-10)"
      singularName="Clinical Concept"
      categoryLabel="Clinical Masters"
      description="Standardized ICD-10, SNOMED, and LOINC terminology concepts powering clinical assessments and encounter diagnoses."
      fields={DIAGNOSIS_FIELDS}
      displayColumns={[
        { key: 'code', title: 'Code', mono: true },
        { key: 'systemCode', title: 'System', mono: true },
        { key: 'displayName', title: 'Display Name' },
        { key: 'conceptClass', title: 'Class' },
      ]}
    />
  );
}
