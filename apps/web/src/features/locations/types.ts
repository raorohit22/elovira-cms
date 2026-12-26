/**
 * @file types.ts
 * @description Domain types and schema models for clinic location management.
 */

export type LocationType = "In Person" | "Video Consultation" | "Both";

export interface Location {
  id: string;
  name: string;
  image: string;
  isDefault?: boolean;
  locationType: LocationType;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
}

export type LocationFormData = Omit<Location, "id">;

export const LOCATION_TYPES: LocationType[] = [
  "In Person",
  "Video Consultation",
  "Both",
];
