/**
 * @file PatientDashboardContext.tsx
 * @description Centralized React Context providing live PostgreSQL patient dashboard state to all dashboard widgets.
 *
 * @module features/patient-dashboard/context/PatientDashboardContext
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiClient } from "@/lib/api-client";

export interface PatientDashboardState {
  stats: {
    totalAppointments: number;
    onlineConsultations: number;
    bloodPressure: { value: string; status: string; trend: string };
    heartRate: { value: string; status: string; trend: string };
  };
  myDoctors: Array<{
    id: string;
    name: string;
    specialty: string;
    consultationFee: number;
    status: string;
  }>;
  prescriptions: Array<{
    id: string;
    medicationName: string;
    dosage: string;
    frequency: string;
    status: string;
    durationDays: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    title: string;
    timestamp: string;
  }>;
  vitals: {
    weightKg: number;
    heightCm: number;
    bmi: number;
    pulseRate: number;
    spo2Percent: number;
    temperatureCelsius: number;
  };
  departmentConsultations: Array<{
    department: string;
    count: number;
  }>;
  recentTransactions: Array<{
    id: string;
    invoiceNumber: string;
    amount: number;
    status: string;
    date: string;
  }>;
  recentAppointments: Array<{
    id: string;
    appointmentNumber: string;
    doctorName: string;
    specialty: string;
    dateTime: string;
    mode: string;
    status: string;
    fee: number;
  }>;
}

interface PatientDashboardContextValue {
  data: PatientDashboardState | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const PatientDashboardContext = createContext<PatientDashboardContextValue | null>(null);

export const PatientDashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PatientDashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get<PatientDashboardState>("/clinic/patient-portal/dashboard");
      setData(res);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Failed to load patient dashboard telemetry");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <PatientDashboardContext.Provider value={{ data, loading, error, refetch: fetchDashboard }}>
      {children}
    </PatientDashboardContext.Provider>
  );
};

export function usePatientDashboardData() {
  const ctx = useContext(PatientDashboardContext);
  if (!ctx) {
    throw new Error("usePatientDashboardData must be used within a PatientDashboardProvider");
  }
  return ctx;
}
