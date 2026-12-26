/**
 * @file index.tsx
 * @description Clinical System Lab Tests route component wired strictly to PostgreSQL `/clinic/lab/*`.
 *
 * @module routes/clinical/lab-tests/index
 */

import { useNavigate } from "react-router";
import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, FileText } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button, toast } from "@elovira/ui";
import { LabTestTableView } from "@/features/clinical/components/LabTestTableView";
import { OrderLabTestModal } from "@/features/clinical/components/OrderLabTestModal";
import { ViewLabTestModal } from "@/features/clinical/components/ViewLabTestModal";
import { apiClient } from "@/lib/api-client";
import { useCreateEncounter, type Encounter } from "@/lib/hooks/use-ehr";
import { useLabOrders } from "@/lib/hooks/use-laboratory";
import type {
  LabTest,
  LabTestPriority,
  LabTestStatus,
  OrderLabTestFormData,
} from "@/features/clinical/types/clinical";

function adaptApiLabTest(order: Record<string, unknown>): LabTest {
  const tests = Array.isArray(order.tests) ? order.tests : [];
  const firstTest = tests[0] as Record<string, unknown> | undefined;
  const testName = String(firstTest?.name ?? order.testName ?? "Diagnostic Lab Panel");

  const statusRaw = String(order.status ?? "ordered").toLowerCase();
  const status: LabTestStatus =
    statusRaw.includes("collect") ? "Sample Collected" :
    statusRaw.includes("progress") || statusRaw.includes("process") ? "In Progress" :
    statusRaw.includes("verif") || statusRaw.includes("complete") ? "Completed" : "Pending Collection";

  const priorityRaw = String(order.priority ?? "routine").toLowerCase();
  const priority: LabTestPriority = priorityRaw.includes("urgent") || priorityRaw.includes("stat") ? "Urgent" : "Routine";

  const orderNum = String(order.orderNumber ?? "");
  const testId = orderNum ? `#${orderNum}` : String(order.testId ?? `#${String(order.id ?? "").slice(0, 6)}`);

  const dateRaw = order.createdAt || order.orderedAt;
  const date = dateRaw
    ? new Date(String(dateRaw)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "--";

  return {
    id: String(order.id),
    testId,
    patient: {
      id: String(order.patientId ?? ""),
      name: String(order.patientName ?? "Patient"),
      avatar: "",
    },
    testName,
    referredBy: String(order.doctorName ?? order.referredBy ?? "On-Duty Physician"),
    date,
    priority,
    status,
    clinicalNotes: String(order.notes ?? order.resultNotes ?? ""),
  };
}

function LabTestsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: apiData = [] } = useLabOrders();
  const createEncounter = useCreateEncounter();

  const labTests = useMemo<LabTest[]>(
    () => (Array.isArray(apiData) ? apiData.map((o) => adaptApiLabTest(o as unknown as Record<string, unknown>)) : []),
    [apiData],
  );

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);

  const handleOrderTest = async (formData: OrderLabTestFormData) => {
    try {
      const existingEncounters = await apiClient.get<Encounter[]>(
        `/clinic/encounters?patientId=${encodeURIComponent(formData.patientId)}`,
      );
      let encounterId = existingEncounters[0]?.id;
      if (!encounterId) {
        const created = await createEncounter.mutateAsync({
          patientId: formData.patientId,
          practitionerId: formData.practitionerId || "",
          chiefComplaint: `Laboratory Diagnostic Order: ${formData.testName}`,
        });
        encounterId = created.id;
      }
      await apiClient.post(`/clinic/encounters/${encounterId}/lab-orders`, {
        testId: formData.testId || formData.testName,
        notes: formData.clinicalNotes || `Priority: ${formData.priority}`,
      });
      qc.invalidateQueries({ queryKey: ["lab-orders"] });
      toast.success("Laboratory test ordered");
    } catch {
      toast.error("Failed to create laboratory order");
    }
  };

  const pendingCount = labTests.filter((t) => t.status === "Pending Collection" || t.status === "Sample Collected").length;
  const inProgressCount = labTests.filter((t) => t.status === "In Progress").length;
  const completedCount = labTests.filter((t) => t.status === "Completed").length;
  const urgentCount = labTests.filter((t) => t.priority === "Urgent").length;

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinical System", path: "#" },
          { title: "Lab & Diagnostics", path: "#" },
          { title: "Lab Tests" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/clinical/lab-reports")} className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium">
              <FileText className="w-3.5 h-3.5 mr-1.5" /> View Reports
            </Button>
            <PermissionGate permission="clinic:encounters:write">
              <Button size="sm" onClick={() => setIsOrderModalOpen(true)} className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium">
                <Plus className="w-4 h-4 mr-1.5" /> Order Lab Test
              </Button>
            </PermissionGate>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div><p className="text-xs text-slate-500 font-medium mb-1">Pending Collection</p><h2 className="text-2xl font-bold">{pendingCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center"><AnimatedIcon name="specimens" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div><p className="text-xs text-slate-500 font-medium mb-1">In Progress</p><h2 className="text-2xl font-bold">{inProgressCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center"><AnimatedIcon name="lab" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div><p className="text-xs text-slate-500 font-medium mb-1">Completed</p><h2 className="text-2xl font-bold">{completedCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><AnimatedIcon name="reports" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div><p className="text-xs text-slate-500 font-medium mb-1">Urgent Orders</p><h2 className="text-2xl font-bold">{urgentCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center"><AnimatedIcon name="critical_alerts" size={22} /></div>
        </div>
      </div>

      <LabTestTableView
        labTests={labTests}
        onView={(test) => { setSelectedTest(test); setIsViewModalOpen(true); }}
        onUploadResult={() => navigate("/clinical/upload-reports")}
      />

      <OrderLabTestModal isOpen={isOrderModalOpen} onClose={() => setIsOrderModalOpen(false)} onOrder={handleOrderTest} />
      <ViewLabTestModal
        isOpen={isViewModalOpen}
        labTest={selectedTest}
        onClose={() => { setIsViewModalOpen(false); setSelectedTest(null); }}
        onStatusChange={() => navigate("/clinical/upload-reports")}
      />
    </div>
  );
}

export default LabTestsPage;
