/**
 * @file mock-geographic.ts
 * @description Mock datasets, flag asset mappings, and relational lookups for Countries, States, and Cities.
 *
 * Implements:
 * - 10 authentic country records from countries.html
 * - 10 authentic state records from states.html
 * - 10 authentic city records from cities.html
 * - Country options and State mapping for cascade dropdown forms
 *
 * @module features/locations/data/mock-geographic
 */

import usFlag from "@/assets/img/flags/us.svg";
import caFlag from "@/assets/img/flags/ca.svg";
import ukFlag from "@/assets/img/flags/uk.svg";
import deFlag from "@/assets/img/flags/de.svg";
import frFlag from "@/assets/img/flags/fr.svg";
import arFlag from "@/assets/img/flags/ar.svg";
import inFlag from "@/assets/img/flags/in.svg";
import itFlag from "@/assets/img/flags/it.svg";
import nzFlag from "@/assets/img/flags/nz.svg";
import auFlag from "@/assets/img/flags/au.svg";
import type { CountryItem, StateItem, CityItem } from "../types/geographic";

export const COUNTRY_FLAG_MAP: Record<string, string> = {
  US: usFlag,
  CA: caFlag,
  UK: ukFlag,
  DE: deFlag,
  FR: frFlag,
  AR: arFlag,
  IN: inFlag,
  IT: itFlag,
  NZ: nzFlag,
  AU: auFlag,
};

export const INITIAL_COUNTRIES: CountryItem[] = [
  { id: "c-1", code: "US", name: "USA", flag: usFlag, status: "Active" },
  { id: "c-2", code: "CA", name: "Canada", flag: caFlag, status: "Active" },
  { id: "c-3", code: "UK", name: "UK", flag: ukFlag, status: "Active" },
  { id: "c-4", code: "DE", name: "Germany", flag: deFlag, status: "Active" },
  { id: "c-5", code: "FR", name: "France", flag: frFlag, status: "Active" },
  { id: "c-6", code: "AR", name: "Argentina", flag: arFlag, status: "Active" },
  { id: "c-7", code: "IN", name: "India", flag: inFlag, status: "Active" },
  { id: "c-8", code: "IT", name: "Italy", flag: itFlag, status: "Active" },
  { id: "c-9", code: "NZ", name: "New Zealand", flag: nzFlag, status: "Active" },
  { id: "c-10", code: "AU", name: "Australia", flag: auFlag, status: "Inactive" },
];

export const INITIAL_STATES: StateItem[] = [
  {
    id: "s-1",
    countryCode: "US",
    countryName: "USA",
    flag: usFlag,
    name: "California",
    status: "Active",
  },
  {
    id: "s-2",
    countryCode: "CA",
    countryName: "Canada",
    flag: caFlag,
    name: "Ontario",
    status: "Active",
  },
  {
    id: "s-3",
    countryCode: "UK",
    countryName: "UK",
    flag: ukFlag,
    name: "England",
    status: "Active",
  },
  {
    id: "s-4",
    countryCode: "DE",
    countryName: "Germany",
    flag: deFlag,
    name: "Bavaria",
    status: "Active",
  },
  {
    id: "s-5",
    countryCode: "FR",
    countryName: "France",
    flag: frFlag,
    name: "Île-de-France",
    status: "Active",
  },
  {
    id: "s-6",
    countryCode: "AR",
    countryName: "Argentina",
    flag: arFlag,
    name: "Buenos Aires",
    status: "Active",
  },
  {
    id: "s-7",
    countryCode: "IN",
    countryName: "India",
    flag: inFlag,
    name: "Maharashtra",
    status: "Active",
  },
  {
    id: "s-8",
    countryCode: "IT",
    countryName: "Italy",
    flag: itFlag,
    name: "Lombardy",
    status: "Active",
  },
  {
    id: "s-9",
    countryCode: "NZ",
    countryName: "New Zealand",
    flag: nzFlag,
    name: "Auckland",
    status: "Active",
  },
  {
    id: "s-10",
    countryCode: "AU",
    countryName: "Australia",
    flag: auFlag,
    name: "New South Wales",
    status: "Inactive",
  },
];

export const INITIAL_CITIES: CityItem[] = [
  {
    id: "ci-1",
    countryCode: "US",
    countryName: "USA",
    flag: usFlag,
    stateName: "California",
    name: "Los Angeles",
    status: "Active",
  },
  {
    id: "ci-2",
    countryCode: "CA",
    countryName: "Canada",
    flag: caFlag,
    stateName: "Ontario",
    name: "Toronto",
    status: "Active",
  },
  {
    id: "ci-3",
    countryCode: "UK",
    countryName: "UK",
    flag: ukFlag,
    stateName: "England",
    name: "London",
    status: "Active",
  },
  {
    id: "ci-4",
    countryCode: "DE",
    countryName: "Germany",
    flag: deFlag,
    stateName: "Bavaria",
    name: "Munich",
    status: "Active",
  },
  {
    id: "ci-5",
    countryCode: "FR",
    countryName: "France",
    flag: frFlag,
    stateName: "Île-de-France",
    name: "Paris",
    status: "Active",
  },
  {
    id: "ci-6",
    countryCode: "AR",
    countryName: "Argentina",
    flag: arFlag,
    stateName: "Buenos Aires",
    name: "La Plata",
    status: "Active",
  },
  {
    id: "ci-7",
    countryCode: "IN",
    countryName: "India",
    flag: inFlag,
    stateName: "Maharashtra",
    name: "Mumbai",
    status: "Active",
  },
  {
    id: "ci-8",
    countryCode: "IT",
    countryName: "Italy",
    flag: itFlag,
    stateName: "Lombardy",
    name: "Milan",
    status: "Active",
  },
  {
    id: "ci-9",
    countryCode: "NZ",
    countryName: "New Zealand",
    flag: nzFlag,
    stateName: "Auckland",
    name: "Auckland City",
    status: "Active",
  },
  {
    id: "ci-10",
    countryCode: "AU",
    countryName: "Australia",
    flag: auFlag,
    stateName: "New South Wales",
    name: "Sydney",
    status: "Inactive",
  },
];

export const COUNTRY_LOOKUP = [
  { code: "US", name: "USA" },
  { code: "CA", name: "Canada" },
  { code: "UK", name: "UK" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "AR", name: "Argentina" },
  { code: "IN", name: "India" },
  { code: "IT", name: "Italy" },
  { code: "NZ", name: "New Zealand" },
  { code: "AU", name: "Australia" },
];

export const STATES_BY_COUNTRY_LOOKUP: Record<string, string[]> = {
  USA: ["California", "Texas", "Florida", "New York", "Illinois", "Ohio"],
  Canada: ["Ontario", "Quebec", "British Columbia", "Alberta"],
  UK: ["England", "Scotland", "Wales", "Northern Ireland"],
  Germany: ["Bavaria", "Berlin", "Hamburg", "Hesse"],
  France: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes"],
  Argentina: ["Buenos Aires", "Cordoba", "Santa Fe"],
  India: ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu"],
  Italy: ["Lombardy", "Lazio", "Tuscany", "Veneto"],
  "New Zealand": ["Auckland", "Wellington", "Canterbury"],
  Australia: ["New South Wales", "Victoria", "Queensland", "Western Australia"],
};
