import { PageHeader } from "@/components/common/PageHeader";
import { AssessmentsView } from "@/features/specialty-clinical/components/AssessmentsView";

export default function ClinicalAssessmentsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Clinical Assessments"
        breadcrumb={[{ title: "Clinical System", path: "#" }, { title: "Assessments" }]}
      />
      <AssessmentsView />
    </div>
  );
}
