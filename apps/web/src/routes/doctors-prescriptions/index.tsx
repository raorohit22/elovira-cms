/**
 * @file index.tsx
 * @description Doctor Portal Prescriptions route matching doctors-prescriptions.html.
 *
 * @module routes/doctors-prescriptions/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorPrescriptionsList } from "@/features/doctor-portal/prescriptions/components/DoctorPrescriptionsList";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorPrescriptions } from "@/lib/hooks/use-doctor-portal";

export default function DoctorPrescriptionsPage() {
  const { data: prescriptions = [] } = useDoctorPrescriptions();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        actions={
          <QuickDatasetExportMenu
            documentType="doctor_portal_report"
            title="Issued Prescriptions"
            filenamePrefix="doctor-prescriptions"
            columns={[
              { key: "id", header: "Prescription ID", type: "text", width: 18 },
              { key: "patientName", header: "Patient", type: "text", width: 22 },
              { key: "patientPhone", header: "Phone", type: "text", width: 16 },
              { key: "date", header: "Issued Date", type: "text", width: 16 },
              { key: "medicines", header: "Medications", type: "text", width: 34 },
              { key: "instructions", header: "Instructions", type: "text", width: 28 },
            ]}
            rows={prescriptions as unknown as Array<Record<string, unknown>>}
          />
        }
      />

      <DoctorPrescriptionsList />
    </div>
  );
}
