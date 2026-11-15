/**
 * @file index.tsx
 * @description Enterprise Patient Dashboard route orchestrator matching patient-dashboard.html.
 *
 * Implements:
 * - PageHeader with "+ New Appointment" action.
 * - Row 1: 4 Stat Cards (Total Appointments, Online Consultations, Blood Pressure with sparkline, Heart Rate with sparkline).
 * - Row 2: 3-column Grid (My Doctors, Prescriptions, Recent Activity).
 * - Row 3: 6-tile Vitals Overview Card (Weight, Height, BMI, Pulse, SPO2, Temperature).
 * - Row 4: 2-column Analytical Grid (Consultation by Department horizontal bar chart & Recent Transactions).
 * - Row 5: Recent Appointments Table with status badges and deletion modal.
 * - Booking modal for new patient appointments.
 *
 * @module routes/patient-dashboard/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  PatientDashboardProvider,
  usePatientDashboardData,
} from "@/features/patient-dashboard/context/PatientDashboardContext";
import { PatientStatCards } from "@/features/patient-dashboard/components/PatientStatCards";
import { MyDoctorsWidget } from "@/features/patient-dashboard/components/MyDoctorsWidget";
import { PatientPrescriptionsWidget } from "@/features/patient-dashboard/components/PatientPrescriptionsWidget";
import { PatientRecentActivityWidget } from "@/features/patient-dashboard/components/PatientRecentActivityWidget";
import { PatientVitalsRow } from "@/features/patient-dashboard/components/PatientVitalsRow";
import { DepartmentConsultationChart } from "@/features/patient-dashboard/components/DepartmentConsultationChart";
import { PatientRecentTransactionsTable } from "@/features/patient-dashboard/components/PatientRecentTransactionsTable";
import { PatientRecentAppointmentsTable } from "@/features/patient-dashboard/components/PatientRecentAppointmentsTable";
import { PatientNewAppointmentModal } from "@/features/patient-dashboard/components/PatientNewAppointmentModal";

export const Route = createFileRoute("/patient-dashboard/")({
  component: PatientDashboardPage,
});

function PatientDashboardContent() {
  const [newAppointmentOpen, setNewAppointmentOpen] = useState(false);
  const { refetch } = usePatientDashboardData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Patient Dashboard"
        actions={
          <Button
            onClick={() => setNewAppointmentOpen(true)}
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95 shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Appointment
          </Button>
        }
      />

      {/* Row 1: Top 4 Stat/Vital Cards */}
      <PatientStatCards />

      {/* Row 2: 3-column Grid: My Doctors, Prescriptions, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <MyDoctorsWidget />
        <PatientPrescriptionsWidget />
        <PatientRecentActivityWidget />
      </div>

      {/* Row 3: 6-metric Vitals Row */}
      <PatientVitalsRow />

      {/* Row 4: 2-column Grid: Department Consultation Chart & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DepartmentConsultationChart />
        <PatientRecentTransactionsTable />
      </div>

      {/* Row 5: Recent Appointments Table */}
      <PatientRecentAppointmentsTable />

      {/* New Appointment Modal */}
      <PatientNewAppointmentModal
        open={newAppointmentOpen}
        onOpenChange={setNewAppointmentOpen}
        onSuccess={refetch}
      />
    </div>
  );
}

function PatientDashboardPage() {
  return (
    <PatientDashboardProvider>
      <PatientDashboardContent />
    </PatientDashboardProvider>
  );
}
