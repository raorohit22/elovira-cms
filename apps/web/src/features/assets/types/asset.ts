/**
 * @file asset.ts
 * @description Enterprise TypeScript models and contracts for Clinic Assets matching assets.html.
 *
 * Implements:
 * - Asset entity definition
 * - Asset user model with avatar
 * - Status unions (Approved, Pending, Returned)
 * - Condition and Supplier unions
 * - Form data contract for creation and editing
 *
 * @module features/assets/types
 */

export type AssetStatus = "Approved" | "Pending" | "Returned";

export type AssetCondition = "Good one" | "Old one" | "Recent one";

export interface AssetUser {
  id: string;
  name: string;
  avatar: string;
  email?: string;
}

export interface Asset {
  id: string;
  assetId: string; // e.g. #AST001
  assetName: string; // e.g. VitalScan Monitor
  user: AssetUser;
  purchaseDate: string; // e.g. 30 Mar 2025
  purchaseFrom?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  supplier?: string;
  condition?: AssetCondition;
  warranty: string; // e.g. 3 Years
  warrantyEnd: string; // e.g. 30 Mar 2028
  amount: number; // e.g. 2587
  status: AssetStatus;
  description?: string;
}

export interface AssetFormData {
  assetName: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  purchaseDate: string;
  purchaseFrom?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  supplier?: string;
  condition?: AssetCondition;
  warranty: string;
  warrantyEnd?: string;
  amount: number;
  status: AssetStatus;
  description?: string;
}
