/**
 * @file index.tsx
 * @description Legacy Doctor Dashboard URL redirect into Unified Command Center Clinical View.
 * Route authorization (`clinic:doctor-portal:read`) remains enforced at ProtectedRoute level.
 *
 * @module routes/doctor-dashboard/index
 */

import { Navigate } from "react-router";

export default function DoctorDashboardPage() {
  return <Navigate to="/?view=clinical" replace />;
}
