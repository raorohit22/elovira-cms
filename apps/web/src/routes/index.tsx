/**
 * @file index.tsx
 * @description Root Application Unified Enterprise Dashboard entrypoint (`/`).
 * Dynamically adapts across all authorized operational modules, roles, and personal workspaces.
 *
 * @module routes/index
 */

import { UnifiedDashboardCommandCenter } from "@/features/dashboard-command/components/UnifiedDashboardCommandCenter";

export default function Dashboard() {
  return <UnifiedDashboardCommandCenter />;
}
