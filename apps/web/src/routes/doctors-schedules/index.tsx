/**
 * @file index.tsx
 * @description Doctor Portal My Schedule route matching doctors-schedules.html.
 *
 * @module routes/doctors-schedules/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorSchedulePlanner } from "@/features/doctor-portal/schedule/components/DoctorSchedulePlanner";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorSchedule } from "@/lib/hooks/use-doctor-portal";

export default function DoctorSchedulesPage() {
  const { data } = useDoctorSchedule();
  const days = data?.days || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Schedule"
        actions={
          <QuickDatasetExportMenu
            documentType="doctor_portal_report"
            title="Doctor Weekly Schedule"
            filenamePrefix="doctor-schedule"
            columns={[
              { key: "day", header: "Day", type: "text", width: 16 },
              { key: "enabled", header: "Active", type: "boolean", width: 10 },
              { key: "startTime", header: "Start Time", type: "text", width: 14 },
              { key: "endTime", header: "End Time", type: "text", width: 14 },
              { key: "breakStart", header: "Break Start", type: "text", width: 14 },
              { key: "breakEnd", header: "Break End", type: "text", width: 14 },
            ]}
            rows={days as unknown as Array<Record<string, unknown>>}
          />
        }
      />

      <DoctorSchedulePlanner />
    </div>
  );
}
