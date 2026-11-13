/**
 * @file profile.ts
 * @description Enterprise TypeScript models for User Profile matching profile.html.
 *
 * Implements:
 * - UserProfile interface for user details and address
 * - PasswordChangeData interface for password updating
 *
 * @module features/profile/types/profile
 */

export interface UserProfile {
  avatar: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
