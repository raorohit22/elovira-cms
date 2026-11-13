/**
 * @file holiday.ts
 * @description Enterprise TypeScript domain definitions for HRM Holidays module matching holidays.html.
 *
 * @module features/hrm/holidays/types/holiday
 */

export type HolidayStatus = "Active" | "Inactive";

export interface Holiday {
  id: string;
  name: string;
  date: string;
  day: string;
  description?: string;
  status: HolidayStatus;
}

export interface HolidayFormData {
  name: string;
  date: Date;
  description?: string;
  status: HolidayStatus;
}
