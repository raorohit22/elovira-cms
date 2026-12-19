/**
 * @file index.tsx
 * @description Doctor Portal Reviews route matching doctors-reviews.html.
 *
 * @module routes/doctors-reviews/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorReviewsView } from "@/features/doctor-portal/reviews/components/DoctorReviewsView";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorReviews } from "@/lib/hooks/use-doctor-portal";

export default function DoctorReviewsPage() {
  const { data } = useDoctorReviews();
  const reviews = data?.reviews || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews"
        actions={
          <QuickDatasetExportMenu
            documentType="doctor_portal_report"
            title="Patient Feedback & Reviews"
            filenamePrefix="doctor-reviews"
            columns={[
              { key: "patientName", header: "Patient", type: "text", width: 22 },
              { key: "date", header: "Date", type: "text", width: 16 },
              { key: "rating", header: "Rating", type: "number", width: 12, aggregate: "avg" },
              { key: "comment", header: "Feedback", type: "text", width: 40 },
              { key: "reply", header: "Doctor Reply", type: "text", width: 32 },
            ]}
            rows={reviews as unknown as Array<Record<string, unknown>>}
          />
        }
      />

      <DoctorReviewsView />
    </div>
  );
}
