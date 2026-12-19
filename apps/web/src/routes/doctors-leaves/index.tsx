/**
 * @file index.tsx
 * @description Doctor Portal Leaves route matching doctors-leaves.html.
 *
 * @module routes/doctors-leaves/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorLeavesView } from "@/features/doctor-portal/leaves/components/DoctorLeavesView";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorLeaves } from "@/lib/hooks/use-doctor-portal";

export default function DoctorLeavesPage() {
  const { data } = useDoctorLeaves();
  const leaves = data?.leaves || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leaves"
        actions={
          <QuickDatasetExportMenu
            documentType="doctor_portal_report"
            title="Doctor Leave Requests"
            filenamePrefix="doctor-leaves"
            columns={[
              { key: "leaveType", header: "Leave Type", type: "text", width: 20 },
              { key: "from", header: "From", type: "date", width: 14 },
              { key: "to", header: "To", type: "date", width: 14 },
              { key: "days", header: "Days", type: "number", width: 10, aggregate: "sum" },
              { key: "reason", header: "Reason", type: "text", width: 32 },
              { key: "status", header: "Status", type: "text", width: 14 },
            ]}
            rows={leaves as unknown as Array<Record<string, unknown>>}
          />
        }
      />

      <DoctorLeavesView />
    </div>
  );
}
