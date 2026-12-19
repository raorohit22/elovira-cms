/**
 * @fileoverview Prescription Print & PDF Render Request Builder
 * @module features/doctor-portal/prescriptions/utils/prescription-render
 */

import type { RenderDocumentRequestDto } from '@elovira/contracts';
import type { DoctorPrescriptionRecord } from '@/lib/hooks/use-doctor-portal';

/** Maps a doctor prescription table record to a centralized CLINICAL_RX A5 print/PDF request. */
export function buildDoctorPrescriptionRenderRequest(
  item: DoctorPrescriptionRecord,
): RenderDocumentRequestDto {
  const structuredItems =
    item.items && item.items.length > 0
      ? item.items.map((med) => ({
          medicationName: med.name,
          dosage: med.dosage || '-',
          frequency: med.frequency || item.instructions,
          durationDays: med.duration.replace(/\s*days?/i, '').trim() || '5',
          quantity: 1,
          instructions: item.instructions,
        }))
      : item.medicines
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean)
          .map((medName) => ({
            medicationName: medName,
            dosage: '-',
            frequency: item.instructions,
            durationDays: 5,
            quantity: 1,
          }));

  return {
    documentType: 'clinical_prescription',
    templateCode: 'CLINICAL_RX',
    entityId: item.id,
    paperConfig: { presetCode: 'A5' },
    context: {
      prescriptionNumber: item.id,
      patient: { name: item.patientName, phone: item.patientPhone },
      document: {
        number: item.id,
        date: item.date || new Date().toISOString(),
        notes: item.instructions,
        title: `Prescription ${item.id}`,
      },
      items: structuredItems,
    },
  };
}
