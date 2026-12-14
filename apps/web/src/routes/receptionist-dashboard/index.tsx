/**
 * @file index.tsx
 * @description Legacy Receptionist Dashboard URL redirect into Unified Command Center Front Desk View.
 * Route authorization (`clinic:appointments:write` + `clinic:queue:write`) remains enforced.
 *
 * @module routes/receptionist-dashboard/index
 */

import { Navigate } from "react-router";

export default function ReceptionistDashboardPage() {
  return <Navigate to="/?view=front-desk" replace />;
}
