/**
 * @file settings-defaults.ts
 * @description Neutral structural schema defaults for Settings Studio forms while fetching from PostgreSQL.
 * Contains zero sample/dummy people, tenant brands, or mock table rows.
 *
 * @module features/settings/constants/settings-defaults
 */

import type {
  AppointmentSettingsConfig,
  CronjobConfig,
  GdprCookiesConfig,
  InvoiceConfig,
  MaintenanceModeConfig,
  PrefixesConfig,
  QueueTokenPrefixConfig,
  SeoSetupConfig,
  SystemUpdateInfo,
  WorkingHoursConfig,
} from "../types/settings";

export const EMPTY_INVOICE_CONFIG: InvoiceConfig = {
  invoiceImage: "",
  invoicePrefix: "",
  invoiceRoundoff: "None",
  roundoffEnabled: false,
  showCompanyDetails: true,
  invoiceTerms: "",
};

export const EMPTY_APPOINTMENT_SETTINGS: AppointmentSettingsConfig = {
  autoNotifyUpcoming: true,
  weekendRemindersOnFriday: false,
  autoCancelOnNoOrCancel: false,
  automaticReminders: [],
  smsReminderTemplate: "",
  emailReminderTemplate: "",
  sendReminderOnNewBooking: true,
  bookingReminderType: "Email",
  bookingReminderTemplate: "",
};

export const EMPTY_WORKING_HOURS_CONFIG: WorkingHoursConfig = {
  productiveTime: "08:00",
  workingDays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((day) => ({
    day,
    isEnabled: day !== "Sunday",
    startTime: "09:00 AM",
    endTime: "05:00 PM",
  })),
  breakHours: [],
  lunchDuration: "45 Mins",
  lunchTime: "01:00 PM",
};

export const EMPTY_GDPR_COOKIES_CONFIG: GdprCookiesConfig = {
  cookiesPosition: "Bottom",
  agreeButtonText: "",
  declineButtonText: "",
  showDeclineButton: true,
  linksForCookiesPage: "",
  cookiesContentText: "",
};

export const EMPTY_CRONJOB_CONFIG: CronjobConfig = {
  cronLink: "",
  executionInterval: "",
  lastRun: "",
  nextRun: "",
  status: "Active",
};

export const EMPTY_SYSTEM_UPDATE_INFO: SystemUpdateInfo = {
  currentVersion: "",
  latestVersion: "",
  lastChecked: "",
  isUpToDate: true,
  purchaseKey: "",
  userName: "",
  changelog: [],
};

export const EMPTY_MAINTENANCE_CONFIG: MaintenanceModeConfig = {
  image: "",
  description: "",
  isEnabled: false,
};

export const EMPTY_PREFIXES_CONFIG: PrefixesConfig = {
  doctor: "",
  patient: "",
  appointment: "",
  staff: "",
  invoice: "",
  bill: "",
  prescription: "",
  payment: "",
};

export const EMPTY_QUEUE_TOKEN_CONFIG: QueueTokenPrefixConfig = {
  tokenPrefix: "",
  showTokenPrefixOnDisplay: true,
  announceTokenViaVoice: false,
  announcementLanguage: "English",
};

export const EMPTY_SEO_CONFIG: SeoSetupConfig = {
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
};
