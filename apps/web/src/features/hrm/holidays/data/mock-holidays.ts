/**
 * @file mock-holidays.ts
 * @description Standardized initial mock dataset for HRM Holidays module matching holidays.html.
 *
 * Contains 10 institutional and statutory public holidays with dates, days of week,
 * operational statuses, and descriptions.
 *
 * @module features/hrm/holidays/data/mock-holidays
 */

import type { Holiday } from "../types/holiday";

export const INITIAL_HOLIDAYS: Holiday[] = [
  {
    id: "hol-01",
    name: "New Year",
    date: "01 Jan 2025",
    day: "Monday",
    description: "Official public holiday celebrating the arrival of the new calendar year.",
    status: "Active",
  },
  {
    id: "hol-02",
    name: "World Braille Day",
    date: "04 Jan 2025",
    day: "Saturday",
    description: "Recognizes the right of visually impaired individuals to access Braille.",
    status: "Active",
  },
  {
    id: "hol-03",
    name: "Republic Day of India",
    date: "26 Jan 2025",
    day: "Sunday",
    description: "National holiday honoring the establishment and adoption of the constitution.",
    status: "Active",
  },
  {
    id: "hol-04",
    name: "World Cancer Day",
    date: "04 Feb 2025",
    day: "Tuesday",
    description: "Raises global awareness and encourages prevention, detection, and treatment of cancer.",
    status: "Active",
  },
  {
    id: "hol-05",
    name: "World Birth Defects Day",
    date: "03 Mar 2025",
    day: "Saturday",
    description: "Promotes awareness about birth defects and clinical family support programs.",
    status: "Active",
  },
  {
    id: "hol-06",
    name: "International Women's Day",
    date: "08 May 2025",
    day: "Saturday",
    description: "Celebrates the social, economic, cultural, and healthcare achievements of women.",
    status: "Active",
  },
  {
    id: "hol-07",
    name: "Good Friday",
    date: "29 Mar 2025",
    day: "Friday",
    description: "Christian holiday commemorating the passion and crucifixion of Jesus.",
    status: "Active",
  },
  {
    id: "hol-08",
    name: "Easter Monday",
    date: "01 Apr 2025",
    day: "Tuesday",
    description: "Official holiday marking the day following Easter Sunday.",
    status: "Active",
  },
  {
    id: "hol-09",
    name: "May Day",
    date: "01 May 2025",
    day: "Thursday",
    description: "International workers day honoring labor movement rights and workplace safety.",
    status: "Active",
  },
  {
    id: "hol-10",
    name: "Memorial Day",
    date: "27 May 2025",
    day: "Tuesday",
    description: "Federal holiday honoring and mourning military personnel who passed in service.",
    status: "Inactive",
  },
];
