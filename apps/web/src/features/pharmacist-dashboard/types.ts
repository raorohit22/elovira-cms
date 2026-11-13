/**
 * @file types.ts
 * @description Data interfaces and types for Pharmacist Dashboard components matching pharmacist-dashboard.html.
 *
 * @module features/pharmacist-dashboard/types
 */

export interface PharmacistStatCardData {
  title: string;
  value: string | number;
  badge: string;
  badgeType: "success" | "warning" | "danger" | "info";
  subtext: string;
  icon: string;
  color: string;
}

export interface PharmacyPrescriptionItem {
  id: string;
  patientName: string;
  patientId: string;
  patientAvatar: string;
  medicine: string;
  prescribedBy: string;
  status: "Pending" | "Dispensed" | "Out of Stock";
}

export interface ExpiryAlertItem {
  id: string;
  medicineName: string;
  batchNumber: string;
  daysRemaining: number;
  badgeText: string;
  badgeType: "danger" | "warning" | "info";
}

export interface LowStockMedicineItem {
  id: string;
  name: string;
  category: string;
  availableQty: number;
  reorderLevel: number;
  supplier: string;
}

export interface TopSellingMedicineItem {
  id: string;
  name: string;
  unitsSold: number;
  progressPercent: number;
  barColor: string;
}

export interface SupplierOverviewItem {
  id: string;
  name: string;
  ordersCount: number;
  status: "On Time" | "Delayed";
  iconColor: string;
}
