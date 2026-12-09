/**
 * @file index.tsx
 * @description Clinical System Lab Tests route component matching lab-tests.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and action buttons ("View Reports", "+ Order Lab Test")
 * - 4 Metric KPI overview cards (Pending Collection, In Progress, Completed Today, Critical Results)
 * - TanStack DataTable view with multi-select checkboxes and interactive actions
 * - OrderLabTestModal dialog (replaces #order_lab_test drawer)
 * - ViewLabTestModal dialog (replaces #view_lab_test drawer)
 *
 * @module routes/clinical/lab-tests/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Plus,
  FileText,
  FlaskConical,
  Microscope,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { LabTestTableView } from "@/features/clinical/components/LabTestTableView";
import { OrderLabTestModal } from "@/features/clinical/components/OrderLabTestModal";
import { ViewLabTestModal } from "@/features/clinical/components/ViewLabTestModal";
import { useLabOrders } from "@/lib/hooks/use-laboratory";
import defaultPatAvatar from "@/assets/img/users/user-08.jpg";
import type {
  LabTest,
  LabTestPriority,
  LabTestStatus,
  OrderLabTestFormData,
} from "@/features/clinical/types/clinical";

export const Route = createFileRoute("/clinical/lab-tests/")({
  component: LabTestsPage,
});

function adaptApiLabTest(order: Record<string, unknown>): LabTest {
  const tests = Array.isArray(order.tests) ? order.tests : [];
  const firstTest = tests[0] as Record<string, unknown> | undefined;
  const testName = String(firstTest?.name ?? order.testName ?? "Comprehensive Metabolic Panel");

  const statusRaw = String(order.status ?? "ordered").toLowerCase();
  const status: LabTestStatus =
    statusRaw.includes("collect") ? "Sample Collected" :
    statusRaw.includes("progress") || statusRaw.includes("process") ? "In Progress" :
    statusRaw.includes("verif") || statusRaw.includes("complete") ? "Completed" : "Pending Collection";

  const priorityRaw = String(order.priority ?? "routine").toLowerCase();
  const priority: LabTestPriority = priorityRaw.includes("urgent") || priorityRaw.includes("stat") ? "Urgent" : "Routine";

  const orderNum = String(order.orderNumber ?? "");
  const testId = orderNum ? `#LT-${orderNum.replace("LAB-ORD-2026-", "")}` : String(order.testId ?? `#LT-${String(order.id ?? '').slice(0, 4)}`);

  const dateRaw = order.createdAt || order.orderedAt;
  const date = dateRaw
    ? new Date(String(dateRaw)).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "27 May 2025";

  return {
    id: String(order.id ?? `lt-${Math.random()}`),
    testId,
    patient: {
      id: String(order.patientId ?? "p-1"),
      name: String(order.patientName ?? "Patient"),
      avatar: defaultPatAvatar,
      gender: "Male",
      age: 38,
    },
    testName,
    referredBy: String(order.doctorName ?? order.referredBy ?? "Dr. Michael Smith"),
    date,
    priority,
    status,
    clinicalNotes: String(order.notes ?? order.resultNotes ?? ""),
  };
}

function LabTestsPage() {
  const navigate = useNavigate();
  const { data: apiData } = useLabOrders();
  const [localOverrides, setLocalOverrides] = useState<LabTest[] | null>(null);

  const labTests = useMemo<LabTest[]>(() => {
    if (localOverrides !== null) return localOverrides;
    if (Array.isArray(apiData) && apiData.length > 0) {
      return apiData.map((o) => adaptApiLabTest(o as unknown as Record<string, unknown>));
    }
    return [];
  }, [apiData, localOverrides]);

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);

  // Handle Order New Lab Test
  const handleOrderTest = (formData: OrderLabTestFormData) => {
    const existingPatient = labTests.find((t) => t.patient.id === formData.patientId)?.patient;
    const patient = existingPatient ?? {
      id: formData.patientId,
      name: "Registered Patient",
      avatar: defaultPatAvatar,
      gender: "Other" as const,
      age: 35,
    };
    const nextNumber = labTests.length + 3201;

    const newTest: LabTest = {
      id: `lt-${Date.now()}`,
      testId: `#LT-${nextNumber}`,
      patient,
      testName: formData.testName,
      referredBy: formData.referredBy,
      date: formData.date,
      priority: formData.priority,
      status: "Pending Collection",
      clinicalNotes: formData.clinicalNotes,
    };

    setLocalOverrides([newTest, ...labTests]);
  };

  // Handle View Test Details
  const handleViewTest = (test: LabTest) => {
    setSelectedTest(test);
    setIsViewModalOpen(true);
  };

  // Handle Test Status Change
  const handleStatusChange = (testId: string, newStatus: LabTestStatus) => {
    setLocalOverrides(
      labTests.map((t) => (t.id === testId ? { ...t, status: newStatus } : t))
    );
    if (selectedTest && selectedTest.id === testId) {
      setSelectedTest((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  // Handle Upload Result Navigation
  const handleUploadResult = (_test: LabTest) => {
    navigate({ to: "/clinical/upload-reports" });
  };

  return (
    <div className="w-full space-y-4">
      {/* Enterprise Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinical System", path: "#" },
          { title: "Lab & Diagnostics", path: "#" },
          { title: "Lab Tests" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate({ to: "/clinical/lab-reports" })}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              View Reports
            </Button>
            <Button
              size="sm"
              onClick={() => setIsOrderModalOpen(true)}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Order Lab Test
            </Button>
          </div>
        }
      />

      {/* KPI Overview Cards matching lab-tests.html */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Collection */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Pending Collection</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">28</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Progress</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">16</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Microscope className="w-5 h-5" />
          </div>
        </div>

        {/* Completed Today */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Completed Today</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">42</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Critical Results */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Critical Results</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">3</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main TanStack Data Table */}
      <LabTestTableView
        labTests={labTests}
        onView={handleViewTest}
        onUploadResult={handleUploadResult}
      />

      {/* Order Lab Test Modal */}
      <OrderLabTestModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        onOrder={handleOrderTest}
      />

      {/* View Lab Test Modal */}
      <ViewLabTestModal
        isOpen={isViewModalOpen}
        labTest={selectedTest}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedTest(null);
        }}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}

export default LabTestsPage;
