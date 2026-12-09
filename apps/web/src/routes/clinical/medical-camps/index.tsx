import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { MedicalCampsView } from "@/features/specialty-clinical/components/MedicalCampsView";

export const Route = createFileRoute("/clinical/medical-camps/")({
  component: MedicalCampsPage,
});

function MedicalCampsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Medical Camps & Outreach"
        breadcrumb={[{ title: "Clinical System", path: "#" }, { title: "Medical Camps" }]}
      />
      <MedicalCampsView />
    </div>
  );
}
