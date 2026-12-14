/**
 * @file index.tsx
 * @description Legacy Pharmacist Dashboard URL redirect into Unified Command Center Pharmacy View.
 * Route authorization (`clinic:pharmacy:read`) remains enforced at ProtectedRoute level.
 *
 * @module routes/pharmacist-dashboard/index
 */

import { Navigate } from "react-router";

export default function PharmacistDashboardPage() {
  return <Navigate to="/?view=pharmacy" replace />;
}
