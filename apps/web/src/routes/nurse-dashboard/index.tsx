/**
 * @file index.tsx
 * @description Legacy Nurse Dashboard URL redirect into Unified Command Center Clinical View.
 * Route authorization (`clinic:vitals:read`) remains enforced at ProtectedRoute level.
 *
 * @module routes/nurse-dashboard/index
 */

import { Navigate } from "react-router";

export default function NurseDashboardPage() {
  return <Navigate to="/?view=clinical" replace />;
}
