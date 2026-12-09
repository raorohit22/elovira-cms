/**
 * @file country-flags.ts
 * @description Pure SVG icon resolver for ISO-2 country codes bundled in `@/assets/img/flags`.
 * @module features/locations/utils/country-flags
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

export const COUNTRY_FLAG_MAP: Record<string, string> = {
  US: usFlag,
  CA: caFlag,
  UK: ukFlag,
  GB: ukFlag,
  DE: deFlag,
  FR: frFlag,
  AR: arFlag,
  IN: inFlag,
  IT: itFlag,
  NZ: nzFlag,
  AU: auFlag,
};

export function getCountryFlagUrl(code?: string): string {
  if (!code) return "";
  return COUNTRY_FLAG_MAP[code.trim().toUpperCase()] || "";
}
