/**
 * @file index.tsx
 * @description Nurse Dashboard route matching nurse-dashboard.html.
 *
 * @module routes/nurse-dashboard/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ListOrdered } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { NurseDashboard } from "@/features/nurse-dashboard/components/NurseDashboard";

export const Route = createFileRoute("/nurse-dashboard/")({
  component: NurseDashboardPage,
});

function NurseDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Nurse Dashboard"
        actions={
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95 shadow-xs"
            >
              <Link to="/nurse-clinical-notes">
                <Plus className="h-3.5 w-3.5 mr-1" />
                New Clinical Note
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-auto px-2.5 py-1.5 text-xs font-medium rounded-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Link to="/nurse-queue-live">
                <ListOrdered className="h-3.5 w-3.5 mr-1" />
                View Live Queue
              </Link>
            </Button>
          </div>
        }
      />

      {/* Main Dashboard Presentation */}
      <NurseDashboard />
    </div>
  );
}
