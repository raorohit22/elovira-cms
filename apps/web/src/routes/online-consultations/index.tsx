/**
 * @file index.tsx
 * @description Online Consultations telehealth route matching online-consultations.html.
 *
 * @module routes/online-consultations/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { OnlineConsultationsView } from "@/features/doctor-portal/consultations/components/OnlineConsultationsView";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorPortalAppointments } from "@/lib/hooks/use-doctor-portal";

export default function OnlineConsultationsPage() {
  const { data: appointments = [] } = useDoctorPortalAppointments();
  const onlineRows = appointments.filter((a) => a.mode === "Online Consultation");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Online Consultations"
        actions={
          <QuickDatasetExportMenu
            documentType="doctor_portal_report"
            title="Online Consultations Report"
            filenamePrefix="online-consultations"
            columns={[
              { key: "id", header: "Session ID", type: "text", width: 18 },
              { key: "dateTime", header: "Scheduled Time", type: "text", width: 22 },
              { key: "patientName", header: "Patient", type: "text", width: 24 },
              { key: "patientPhone", header: "Phone", type: "text", width: 16 },
              { key: "status", header: "Status", type: "text", width: 14 },
            ]}
            rows={onlineRows as unknown as Array<Record<string, unknown>>}
          />
        }
      />

      <OnlineConsultationsView />
    </div>
  );
}
