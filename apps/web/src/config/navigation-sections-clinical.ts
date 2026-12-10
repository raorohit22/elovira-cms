/**
 * @fileoverview Clinical, Diagnostics, Pharmacy, Nursing & Portal Navigation Sections
 * @module config/navigation-sections-clinical
 */

import {
  Activity,
  Calendar,
  CalendarCheck,
  ClipboardCheck,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  LayoutDashboard,
  ListOrdered,
  MapPin,
  MessageSquare,
  Microscope,
  Package,
  Pill,
  Receipt,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserPlus,
  Video,
} from 'lucide-react';
import type { NavSection } from '@/types/navigation';

export const CLINICAL_NAVIGATION_SECTIONS: readonly NavSection[] = [
  {
    id: 'dashboards',
    sectionTitle: 'Main',
    items: [
      {
        id: 'dash_overview',
        title: 'Dashboard Overview',
        path: '/',
        icon: LayoutDashboard,
        accessPolicy: 'authenticated',
        requiredRoles: ['role_superadmin', 'role_org_admin', 'role_member'],
      },
      {
        id: 'dash_doctor',
        title: 'Doctor Dashboard',
        path: '/doctor-dashboard',
        icon: LayoutDashboard,
        requiredPermissions: ['clinic:doctor-portal:read'],
      },
      {
        id: 'dash_nurse',
        title: 'Nurse Dashboard',
        path: '/nurse-dashboard',
        icon: LayoutDashboard,
        requiredPermissions: ['clinic:vitals:read'],
        requiredRoles: ['role_nurse', 'role_org_admin', 'role_superadmin'],
      },
      {
        id: 'dash_receptionist',
        title: 'Receptionist Dashboard',
        path: '/receptionist-dashboard',
        icon: LayoutDashboard,
        requiredPermissions: ['clinic:appointments:write', 'clinic:queue:write'],
        requiredRoles: ['role_receptionist', 'role_org_admin', 'role_superadmin'],
      },
      {
        id: 'dash_pharmacist',
        title: 'Pharmacist Dashboard',
        path: '/pharmacist-dashboard',
        icon: LayoutDashboard,
        requiredPermissions: ['clinic:pharmacy:read'],
      },
      {
        id: 'dash_patient',
        title: 'Patient Dashboard',
        path: '/patient-dashboard',
        icon: LayoutDashboard,
        requiredPermissions: ['clinic:portal:read'],
      },
    ],
  },
  {
    id: 'doctor_portal',
    sectionTitle: 'Doctor Practice',
    requiredPermissions: ['clinic:doctor-portal:read'],
    items: [
      { id: 'doc_appts', title: 'My Appointments', path: '/doctors-appointments', icon: CalendarCheck, requiredPermissions: ['clinic:doctor-portal:read'] },
      { id: 'doc_requests', title: 'Appointment Requests', path: '/doctors-appointment-requests', icon: ClipboardCheck, requiredPermissions: ['clinic:doctor-portal:read'] },
      { id: 'doc_schedule', title: 'My Schedule', path: '/doctors-schedules', icon: Calendar, requiredPermissions: ['clinic:doctor-portal:read'] },
      { id: 'doc_rx', title: 'My Prescriptions', path: '/doctors-prescriptions', icon: Pill, requiredPermissions: ['clinic:doctor-portal:read'] },
      { id: 'doc_leaves', title: 'Leave Requests', path: '/doctors-leaves', icon: UserCheck, requiredPermissions: ['clinic:doctor-portal:read'] },
      { id: 'doc_reviews', title: 'Patient Reviews', path: '/doctors-reviews', icon: MessageSquare, requiredPermissions: ['clinic:doctor-portal:read'] },
    ],
  },
  {
    id: 'nursing_ops',
    sectionTitle: 'Nursing Station',
    requiredRoles: ['role_nurse', 'role_org_admin', 'role_superadmin'],
    items: [
      { id: 'nurse_queue', title: 'Live Triage Queue', path: '/nurse-queue-live', icon: ListOrdered, requiredPermissions: ['clinic:queue:read'] },
      { id: 'nurse_patients', title: 'Assigned Patients', path: '/nurse-patients', icon: HeartHandshake, requiredPermissions: ['clinic:patients:read'] },
      {
        id: 'nurse_vitals',
        title: 'Vitals Monitoring',
        icon: Activity,
        requiredPermissions: ['clinic:vitals:read'],
        children: [
          { id: 'nurse_hr', title: 'Heart Rate', path: '/nurse-heart-rate', requiredPermissions: ['clinic:vitals:read'] },
          { id: 'nurse_bp', title: 'Blood Pressure', path: '/nurse-blood-pressure', requiredPermissions: ['clinic:vitals:read'] },
          { id: 'nurse_spo2', title: 'Oxygen Level', path: '/nurse-oxygen-level', requiredPermissions: ['clinic:vitals:read'] },
        ],
      },
      { id: 'nurse_notes', title: 'Clinical Notes', path: '/nurse-clinical-notes', icon: ClipboardCheck, requiredPermissions: ['clinic:vitals:read'] },
      { id: 'nurse_alerts', title: 'Critical Alerts', path: '/nurse-critical-alerts', icon: HeartPulse, requiredPermissions: ['clinic:vitals:read'] },
    ],
  },
  {
    id: 'clinic_core',
    sectionTitle: 'Clinical & Reception',
    items: [
      {
        id: 'clinic_patients',
        title: 'Patients',
        icon: HeartHandshake,
        children: [
          { id: 'patients_dir', title: 'Patients Directory', path: '/clinic/patients', requiredPermissions: ['clinic:patients:read'] },
          { id: 'patients_det', title: 'Patient Profile', path: '/clinic/patients/patient-details', requiredPermissions: ['clinic:patients:read'] },
          { id: 'patients_new', title: 'Register Patient', path: '/clinic/patients/create-patient', requiredPermissions: ['clinic:patients:write'] },
        ],
      },
      {
        id: 'clinic_practitioners',
        title: 'Doctors Directory',
        icon: Stethoscope,
        children: [
          { id: 'docs_dir', title: 'All Doctors', path: '/clinic/doctors', requiredPermissions: ['clinic:practitioners:read'] },
          { id: 'docs_det', title: 'Doctor Profile', path: '/clinic/doctors/doctor-details', requiredPermissions: ['clinic:practitioners:read'] },
          { id: 'docs_sched', title: 'Doctor Schedules', path: '/clinic/doctors/doctor-schedule', requiredPermissions: ['clinic:practitioners:read'] },
          { id: 'docs_add', title: 'Add Doctor', path: '/clinic/doctors/add-doctor', requiredPermissions: ['clinic:practitioners:write'] },
        ],
      },
      {
        id: 'clinic_appointments',
        title: 'Appointments',
        icon: CalendarCheck,
        children: [
          { id: 'appts_list', title: 'Appointments', path: '/receptionist-appointments', requiredPermissions: ['clinic:appointments:read'] },
          { id: 'appts_new', title: 'New Appointment', path: '/receptionist-new-appointment', requiredPermissions: ['clinic:appointments:write'] },
          { id: 'appts_cal', title: 'Calendar', path: '/receptionist-appointment-calendar', requiredPermissions: ['clinic:appointments:read'] },
          { id: 'appts_req', title: 'Appointment Requests', path: '/receptionist-appointment-requests', requiredPermissions: ['clinic:appointments:read'] },
        ],
      },
      {
        id: 'clinic_queue',
        title: 'Queue Management',
        icon: ListOrdered,
        children: [
          { id: 'queue_live', title: 'Live Queue', path: '/receptionist-queue-live', requiredPermissions: ['clinic:queue:read'] },
          { id: 'queue_token', title: 'Generate Token', path: '/receptionist-queue-generate-token', requiredPermissions: ['clinic:queue:write'] },
          { id: 'queue_wait', title: 'Waiting List', path: '/receptionist-queue-waiting-list', requiredPermissions: ['clinic:queue:read'] },
        ],
      },
      { id: 'clin_assess', title: 'Clinical Assessments', path: '/clinical/assessments', icon: ShieldCheck, requiredPermissions: ['clinic:encounters:read'] },
      { id: 'clin_cds', title: 'Clinical Insights (CDS)', path: '/clinical/insights', icon: Activity, requiredPermissions: ['clinic:encounters:read'] },
      { id: 'clin_diabetes', title: 'Diabetes Care', path: '/clinical/diabetes-care', icon: HeartPulse, requiredPermissions: ['clinic:vitals:read', 'clinic:encounters:read'], permissionMode: 'any' },
      { id: 'clin_camps', title: 'Medical Camps', path: '/clinical/medical-camps', icon: MapPin, requiredPermissions: ['clinic:dashboard:read'] },
      { id: 'clinic_packages', title: 'Service Packages', path: '/clinic/packages', icon: Package, requiredPermissions: ['clinic:packages:read'] },
    ],
  },
  {
    id: 'diagnostics_pharmacy',
    sectionTitle: 'Diagnostics & Pharmacy',
    items: [
      {
        id: 'lab_group',
        title: 'Lab & Diagnostics',
        icon: Microscope,
        children: [
          { id: 'lab_tests', title: 'Lab Tests', path: '/clinical/lab-tests', requiredPermissions: ['clinic:lab:read'] },
          { id: 'lab_reports', title: 'Lab Reports', path: '/clinical/lab-reports', requiredPermissions: ['clinic:lab:read'] },
          { id: 'lab_upload', title: 'Upload Reports', path: '/clinical/upload-reports', requiredPermissions: ['clinic:lab:write', 'clinic:documents:write'], permissionMode: 'any' },
        ],
      },
      { id: 'radiology_ris', title: 'Imaging (RIS / PACS)', path: '/clinical/imaging-radiology', icon: ScanLine, requiredPermissions: ['clinic:radiology:read'] },
      {
        id: 'pharmacy_group',
        title: 'Pharmacy & Inventory',
        icon: Pill,
        children: [
          { id: 'pharm_meds', title: 'Medicines', path: '/pharmacy/medicines', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_orders', title: 'Dispensing & Orders', path: '/pharmacist-orders', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_stock', title: 'Stock Management', path: '/pharmacy/inventory/stock-management', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_expiry', title: 'Expiry Alerts', path: '/pharmacy/inventory/expiry-alerts', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_sup', title: 'Suppliers', path: '/pharmacy/inventory/suppliers', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_po', title: 'Purchase Orders', path: '/pharmacy/inventory/purchase-orders', requiredPermissions: ['clinic:pharmacy:read'] },
          { id: 'pharm_xfer', title: 'Transfers', path: '/pharmacy/inventory/transfers', requiredPermissions: ['clinic:pharmacy:read'] },
        ],
      },
      { id: 'telehealth', title: 'Online Consultations', path: '/online-consultations', icon: Video, requiredPermissions: ['clinic:telehealth:read', 'clinic:doctor-portal:read'], permissionMode: 'any' },
    ],
  },
  {
    id: 'patient_portal',
    sectionTitle: 'Patient Portal',
    items: [
      { id: 'pt_appts', title: 'My Appointments', path: '/patient-appointments', icon: CalendarCheck, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_docs', title: 'My Doctors', path: '/patient-doctors', icon: UserPlus, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_rx', title: 'My Prescriptions', path: '/patient-prescriptions', icon: Pill, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_inv', title: 'My Invoices', path: '/patient-invoices', icon: Receipt, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_vitals', title: 'Vitals Dashboard', path: '/patient-vitals-dashboard', icon: HeartPulse, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_reports', title: 'Health Reports', path: '/patient-health-reports', icon: FlaskConical, requiredPermissions: ['clinic:portal:read'] },
      { id: 'pt_packages', title: 'My Packages', path: '/clinic/packages', icon: Package, requiredPermissions: ['own:packages:read'] },
    ],
  },
];
