/**
 * @file index.tsx
 * @description Receptionist Dashboard route matching receptionist-dashboard.html.
 *
 * @module routes/receptionist-dashboard/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { ReceptionistDashboard } from "@/features/receptionist-dashboard/components/ReceptionistDashboard";

export const Route = createFileRoute("/receptionist-dashboard/")({
  component: ReceptionistDashboardPage,
});

function ReceptionistDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Receptionist Dashboard"
        actions={
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95 shadow-xs"
            >
              <Link to="/receptionist-new-appointment">
                <Plus className="h-3.5 w-3.5 mr-1" />
                New Appointment
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-auto px-2.5 py-1.5 text-xs font-medium rounded-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Link to="/receptionist-create-patient">
                <UserPlus className="h-3.5 w-3.5 mr-1" />
                Register Patient
              </Link>
            </Button>
          </div>
        }
      />

      {/* Main Dashboard Presentation */}
      <ReceptionistDashboard />
    </div>
  );
}
