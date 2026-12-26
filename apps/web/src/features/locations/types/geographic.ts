/**
 * @file geographic.ts
 * @description Enterprise TypeScript models for Countries, States, and Cities matching countries.html, states.html, and cities.html.
 *
 * Implements:
 * - GeographicStatus union type ("Active" | "Inactive")
 * - CountryItem, StateItem, CityItem interfaces
 * - Form data models for Create/Update dialogs
 *
 * @module features/locations/types/geographic
 */

export type GeographicStatus = "Active" | "Inactive";

export interface CountryItem {
  id: string;
  code: string;
  name: string;
  isoAlpha3?: string;
  phoneCode?: string;
  flag: string;
  status: GeographicStatus;
}

export interface CountryFormData {
  code: string;
  name: string;
  isoAlpha3?: string;
  phoneCode?: string;
  status: GeographicStatus;
}

export interface StateItem {
  id: string;
  countryCode: string;
  countryName: string;
  stateCode?: string;
  flag: string;
  name: string;
  status: GeographicStatus;
}

export interface StateFormData {
  countryCode: string;
  countryName: string;
  stateCode?: string;
  name: string;
  status: GeographicStatus;
}

export interface CityItem {
  id: string;
  countryCode: string;
  countryName: string;
  flag: string;
  stateName: string;
  districtName?: string;
  postalCode?: string;
  name: string;
  status: GeographicStatus;
}

export interface CityFormData {
  countryCode: string;
  countryName: string;
  stateName: string;
  districtName?: string;
  postalCode?: string;
  name: string;
  status: GeographicStatus;
}
