/**
 * @fileoverview Shared Domain Types for Service Packages & Patient Enrollments
 * @module apps/clinic/modules/30-packages/packages.types
 */

export interface PackageInclusionItem {
  itemType: string;
  itemCode: string;
  itemName: string;
  quantity: number;
}

export interface ServicePackageRecord {
  id: string;
  tenantId: string;
  branchId: string | null;
  code: string;
  name: string;
  description: string | null;
  category: string;
  specialty: string;
  validityDays: number;
  basePrice: number;
  packagePrice: number;
  taxRate: number;
  finalPrice: number;
  inclusions: PackageInclusionItem[];
  status: string;
  createdAt: Date;
}

export interface PackageEnrollmentRecord {
  id: string;
  tenantId: string;
  packageId: string;
  packageCode: string;
  packageName: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  totalAmount: number;
  paidAmount: number;
  status: string;
  expiresAt: Date;
  utilization: Array<{
    itemCode: string;
    itemName: string;
    allocated: number;
    consumed: number;
  }>;
  utilizationCount: number;
  createdAt: Date;
}
