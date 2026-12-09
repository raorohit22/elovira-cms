/**
 * @fileoverview Shared Clinical Telemetry & Workflow Contracts (@elovira/contracts)
 * @module @elovira/contracts/clinic
 */

export type DashboardPeriod = 'Weekly' | 'Monthly' | 'Yearly';

export interface TelemetryTrendMetric {
  value: number;
  trendPercent: number;
  sparkline: number[];
}

export interface DashboardAppointmentSeries {
  categories: string[];
  total: number[];
  completed: number[];
  cancelled: number[];
}

export interface PopularDoctorSummary {
  id: string;
  name: string;
  specialty: string;
  bookings: number;
  online: boolean;
}

export interface DepartmentStatSummary {
  specialty: string;
  count: number;
  percent: number;
}

export interface ScheduledDoctorSummary {
  id: string;
  name: string;
  specialty: string;
  isAvailable: boolean;
}

export interface TreatmentIncomeSummary {
  name: string;
  appointments: number;
  revenue: number;
}

export interface TopPatientSummary {
  id: string;
  name: string;
  totalPaid: number;
  appointmentsCount: number;
}

export interface RecentTransactionSummary {
  id: string;
  title: string;
  reference: string;
  method: string;
  amount: number;
  type: 'income' | 'expense';
  occurredAt: string;
}

export interface RecentAppointmentSummary {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  patientName: string;
  patientPhone: string;
  startTime: string;
  appointmentType: string;
  status: string;
}

export interface AdminDashboardTelemetry {
  todayAppointmentsCount: number;
  waitingPatientsCount: number;
  activeConsultationsCount: number;
  completedConsultationsCount: number;
  todayRevenueAmount: number;
  outstandingInvoicesAmount: number;
  pendingLabOrdersCount: number;
  pendingFollowupsCount: number;
  timestamp: string;
  kpis: {
    doctors: TelemetryTrendMetric;
    patients: TelemetryTrendMetric;
    appointments: TelemetryTrendMetric;
    revenue: TelemetryTrendMetric;
  };
  appointmentSeries: Record<DashboardPeriod, DashboardAppointmentSeries>;
  popularDoctors: PopularDoctorSummary[];
  topDepartments: DepartmentStatSummary[];
  doctorsSchedule: {
    availableCount: number;
    unavailableCount: number;
    leaveCount: number;
    doctors: ScheduledDoctorSummary[];
  };
  incomeByTreatment: TreatmentIncomeSummary[];
  allAppointments: RecentAppointmentSummary[];
  topPatients: TopPatientSummary[];
  recentTransactions: RecentTransactionSummary[];
}

export interface ReceptionistDashboardTelemetry {
  kpis: {
    todayAppointments: number;
    checkedInCount: number;
    waitingQueueCount: number;
    todayCollectedRevenue: number;
  };
  dailyFootfall: Array<{ day: string; appointments: number; walkIns: number }>;
  channels: Array<{ name: string; value: number }>;
  paymentCollection: Array<{ method: string; amount: number }>;
  todayAppointments: Array<{
    id: string;
    patientName: string;
    patientMrn: string;
    doctorName: string;
    startTime: string;
    status: string;
  }>;
  liveQueue: Array<{
    id: string;
    tokenNumber: string;
    patientName: string;
    status: string;
    priority: string;
    roomNumber?: string;
  }>;
  appointmentRequests: Array<{
    id: string;
    patientName: string;
    doctorName: string;
    startTime: string;
    appointmentType: string;
    status: string;
  }>;
}

export interface NurseDashboardTelemetry {
  kpis: {
    activePatients: number;
    criticalAlerts: number;
    pendingPrescriptions: number;
    vitalsRecordedToday: number;
  };
  vitalsTrend: Array<{
    label: string;
    avgPulse: number;
    avgSpo2: number;
    avgSystolic: number;
  }>;
  specialtyMix: Array<{ department: string; patientsCount: number }>;
  weeklyActivity: Array<{ day: string; recordedCount: number }>;
  liveVitals: Array<{
    id: string;
    patientId: string;
    patientName: string;
    bpSystolic: number | null;
    bpDiastolic: number | null;
    pulseRate: number | null;
    spo2Percent: number | null;
    temperatureCelsius: number | null;
    recordedAt: string;
    status: 'Critical' | 'Monitor' | 'Stable';
  }>;
  medicationSchedule: Array<{
    id: string;
    patientName: string;
    prescriptionNumber: string;
    medicationSummary: string;
    status: string;
    createdAt: string;
  }>;
  shiftHandover: Array<{
    id: string;
    patientName: string;
    notes: string;
    recordedAt: string;
  }>;
}

export interface PharmacistDashboardTelemetry {
  kpis: {
    totalMedicines: number;
    pendingPrescriptions: number;
    lowStockCount: number;
    expiringSoonCount: number;
  };
  dispenseTrend: Array<{ label: string; dispensedCount: number; revenue: number }>;
  stockByCategory: Array<{ category: string; totalStock: number }>;
  recentPrescriptions: Array<{
    id: string;
    prescriptionNumber: string;
    patientId: string;
    patientName: string;
    medicationSummary: string;
    prescribedBy: string;
    status: string;
    createdAt: string;
  }>;
  expiryAlerts: Array<{
    id: string;
    medicineName: string;
    batchNumber: string;
    expiryDate: string;
    daysRemaining: number;
  }>;
  lowStockItems: Array<{
    id: string;
    itemCode: string;
    name: string;
    category: string;
    currentStock: number;
    reorderLevel: number;
    unitPrice: number;
  }>;
  topDispensed: Array<{
    id: string;
    name: string;
    unitsDispensed: number;
  }>;
  suppliers: Array<{
    id: string;
    companyName: string;
    category: string;
    tier: string;
    orderCount: number;
  }>;
}

export interface AllergyDto {
  id: string;
  patientId: string;
  allergen: string;
  allergenType: 'DRUG' | 'FOOD' | 'ENVIRONMENT' | 'OTHER';
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  reaction: string;
  diagnosedDate?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'RESOLVED';
  createdAt: string;
}

export interface MedicalHistoryProfileDto {
  id?: string;
  patientId: string;
  pastMedical?: string;
  pastSurgical?: string;
  familyHistory?: string;
  socialHistory?: string;
  smokingStatus?: string;
  alcoholUse?: string;
  chronicConditions?: string;
  updatedAt?: string;
}

export interface PatientMedicalHistoryResponse {
  patientId: string;
  history: MedicalHistoryProfileDto | null;
  allergies: AllergyDto[];
}
