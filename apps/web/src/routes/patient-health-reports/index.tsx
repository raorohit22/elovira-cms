/**
 * @file index.tsx
 * @description Patient health reports route matching patient-health-reports.html.
 *
 * @module routes/patient-health-reports/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PatientHealthReports } from "@/features/patient-portal/health-tracking/components/PatientHealthReports";

export const Route = createFileRoute("/patient-health-reports/")({
  component: PatientHealthReportsPage,
});

function PatientHealthReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Reports"
        actions={
          <Button
            asChild
            variant="outline"
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
          >
            <Link to="/patient-vitals-dashboard">
              <Activity className="w-3.5 h-3.5 mr-1" />
              Vitals Dashboard
            </Link>
          </Button>
        }
      />
      <PatientHealthReports />
    </div>
  );
}
