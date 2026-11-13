/**
 * @file index.tsx
 * @description Pages - Under Maintenance route orchestrator matching under-maintenance.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Under Maintenance"
 * - UnderMaintenanceView presentation component with system maintenance notice and actions
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module routes/under-maintenance/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { UnderMaintenanceView } from "@/features/under-maintenance/components/UnderMaintenanceView";

export const Route = createFileRoute("/under-maintenance/")({
  component: UnderMaintenancePage,
});

function UnderMaintenancePage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Under Maintenance"
        breadcrumb={[{ title: "Pages" }, { title: "Under Maintenance" }]}
      />

      {/* Main Under Maintenance Presentation View */}
      <UnderMaintenanceView />
    </div>
  );
}
