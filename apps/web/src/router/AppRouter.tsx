import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../features/auth/store/useAuthStore';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

import { LoginPage } from '../features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { DashboardOverviewPage } from '../features/dashboard/pages/DashboardOverviewPage';
import { PatientsPage } from '../features/patients/pages/PatientsPage';
import { AppointmentsPage } from '../features/appointments/pages/AppointmentsPage';
import { OpdQueuePage } from '../features/opd/pages/OpdQueuePage';
import { ClinicalDeskPage } from '../features/clinical/pages/ClinicalDeskPage';
import { PharmacyPage } from '../features/pharmacy/pages/PharmacyPage';
import { LaboratoryPage } from '../features/laboratory/pages/LaboratoryPage';
import { BillingPage } from '../features/billing/pages/BillingPage';
import { BranchesPage } from '../features/admin/pages/BranchesPage';
import { StaffPage } from '../features/admin/pages/StaffPage';

interface RequireAuthProps {
  children: React.ReactNode;
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Protected Clinic Operations Routes */}
      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardOverviewPage />} />
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/opd/queue" element={<OpdQueuePage />} />
        <Route path="/clinical" element={<ClinicalDeskPage />} />
        <Route path="/pharmacy" element={<PharmacyPage />} />
        <Route path="/laboratory" element={<LaboratoryPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/admin/branches" element={<BranchesPage />} />
        <Route path="/admin/staff" element={<StaffPage />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
