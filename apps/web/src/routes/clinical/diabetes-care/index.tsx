import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { DiabetesCareView } from "@/features/specialty-clinical/components/DiabetesCareView";

export const Route = createFileRoute("/clinical/diabetes-care/")({
  component: DiabetesCarePage,
});

function DiabetesCarePage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Diabetes Care Program"
        breadcrumb={[{ title: "Clinical System", path: "#" }, { title: "Diabetes Care" }]}
      />
      <DiabetesCareView />
    </div>
  );
}
