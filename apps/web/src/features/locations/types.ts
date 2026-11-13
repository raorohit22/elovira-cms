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

export const COUNTRIES = [
  "United States",
  "Canada",
  "UK",
  "Germany",
  "France",
];

export const STATES_BY_COUNTRY: Record<string, string[]> = {
  "United States": ["California", "Texas", "Florida", "New York", "Illinois", "Ohio", "Washington"],
  Canada: ["Ontario", "Quebec", "British Columbia", "Alberta"],
  UK: ["England", "Scotland", "Wales", "Northern Ireland"],
  Germany: ["Bavaria", "Berlin", "Hamburg", "Hesse"],
  France: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes"],
};

export const CITIES_BY_STATE: Record<string, string[]> = {
  California: ["Los Angeles", "San Francisco", "San Diego", "San Jose"],
  Texas: ["Houston", "Dallas", "Austin", "San Antonio"],
  Florida: ["Miami", "Orlando", "Tampa", "Jacksonville"],
  "New York": ["New York", "Buffalo", "Rochester", "Albany"],
  Illinois: ["Chicago", "Aurora", "Naperville", "Rockford"],
  Ohio: ["Columbus", "Cleveland", "Cincinnati", "Toledo"],
  Washington: ["Seattle", "Spokane", "Tacoma", "Vancouver"],
  Ontario: ["Toronto", "Ottawa", "Mississauga", "Brampton"],
  Bavaria: ["Munich", "Nuremberg", "Augsburg"],
  "Île-de-France": ["Paris", "Boulogne-Billancourt", "Saint-Denis"],
};
