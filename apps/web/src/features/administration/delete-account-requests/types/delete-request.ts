/**
 * @file delete-request.ts
 * @description Pure TypeScript definitions for Administration Delete Account Requests matching delete-account-request.html.
 *
 * Implements:
 * - AccountRequestStatus union type ("Available" | "Unavailable")
 * - DeleteAccountRequestItem entity model
 * - DeleteAccountRequestFormData for creating new requests
 *
 * @module features/administration/delete-account-requests/types/delete-request
 */

export type AccountRequestStatus = "Available" | "Unavailable";

export interface DeleteAccountRequestItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  requisitionDate: string;
  deleteRequestDate: string;
  status: AccountRequestStatus;
  reason?: string;
}

export interface DeleteAccountRequestFormData {
  userName: string;
  requisitionDate: string;
  deleteRequestDate: string;
  status: AccountRequestStatus;
  reason?: string;
}
