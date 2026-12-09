import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { ClinicalInsightsView } from "@/features/specialty-clinical/components/ClinicalInsightsView";

export const Route = createFileRoute("/clinical/insights/")({
  component: ClinicalInsightsPage,
});

function ClinicalInsightsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Clinical Insights (CDS)"
        breadcrumb={[{ title: "Clinical System", path: "#" }, { title: "Insights" }]}
      />
      <ClinicalInsightsView />
    </div>
  );
}
