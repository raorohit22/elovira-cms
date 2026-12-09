import { PageHeader } from "@/components/common/PageHeader";
import { MedicalCampsView } from "@/features/specialty-clinical/components/MedicalCampsView";

export default function MedicalCampsPage() {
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
