/**
 * @file index.tsx
 * @description Patient Vitals Dashboard route matching patient-vitals-dashboard.html.
 *
 * @module routes/patient-vitals-dashboard/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PatientVitalsDashboard } from "@/features/patient-portal/health-tracking/components/PatientVitalsDashboard";

export const Route = createFileRoute("/patient-vitals-dashboard/")({
  component: PatientVitalsDashboardPage,
});

function PatientVitalsDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Vitals Dashboard" />
      <PatientVitalsDashboard />
    </div>
  );
}
